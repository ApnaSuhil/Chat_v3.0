/**
 * ApnaSuhil Chat v3.0 — Real-Time Video Beauty Filter & FX Engine (video-fx.js)
 * -----------------------------------------------------------------------------
 * Zero-dependency, offline-safe live video processing using HTML5 Canvas 2D.
 * Feeds `canvas.captureStream(30)` into WebRTC so the OTHER caller actually
 * sees your Beauty Filter, Glow, Color Grading, Portrait Blur, Low-Light Boost,
 * and Studio Frame live during the video call!
 *
 * Preserves the original audio track untouched. Falls back cleanly to raw
 * video if a browser doesn't support `captureStream` (or when all FX are off).
 */
(function (global) {
  "use strict";

  const BEAUTY_PRESETS = {
    off:       { label: "Off",           smooth: 0,    bright: 0,    warm: 0,    sat: 0,    contrast: 0 },
    natural:   { label: "Natural",       smooth: 0.35, bright: 0.05, warm: 0.04, sat: 0.06, contrast: 0.03 },
    glow:      { label: "Glow ✨",       smooth: 0.55, bright: 0.11, warm: 0.06, sat: 0.12, contrast: 0.05 },
    "soft-glam": { label: "Soft Glam",   smooth: 0.72, bright: 0.13, warm: 0.09, sat: 0.16, contrast: 0.08 },
    studio:    { label: "Bright Studio", smooth: 0.45, bright: 0.18, warm: 0.01, sat: 0.08, contrast: 0.10 }
  };

  const COLOR_FILTERS = {
    normal: { label: "Normal",  css: "" },
    warm:   { label: "Golden",  css: "sepia(0.18) saturate(1.16) brightness(1.03)" },
    cool:   { label: "Crisp",   css: "hue-rotate(-8deg) saturate(1.08) contrast(1.06) brightness(1.03)" },
    cinema: { label: "Cinema",  css: "contrast(1.16) saturate(0.92) sepia(0.08)" },
    vivid:  { label: "Vivid",   css: "saturate(1.38) contrast(1.08) brightness(1.04)" },
    bw:     { label: "B&W",     css: "grayscale(1) contrast(1.18) brightness(1.04)" }
  };

  const FRAMES = {
    none:     { label: "None" },
    vignette: { label: "Soft Focus" },
    ring:     { label: "Studio Ring" },
    warmglow: { label: "Sun Glow" },
    bokeh:    { label: "Bokeh Sparkle" }
  };

  class VideoFXEngine {
    constructor() {
      this.settings = {
        beauty: "off",
        intensity: 65, // 0..100
        filter: "normal",
        bgBlur: false,
        lowLight: false,
        mirrorSend: false,
        frame: "none"
      };
      this.rawVideo = null;
      this.canvas = null;
      this.ctx = null;
      this.blurCanvas = null;
      this.blurCtx = null;
      this.outputStream = null;
      this.rafId = null;
      this.running = false;
      this.lastFrameTime = 0;
      this.targetFps = 26;
      this.onChange = () => {};
      this.supportsFilterProp = (() => {
        try {
          const c = document.createElement("canvas").getContext("2d");
          return typeof c.filter === "string";
        } catch (_) { return false; }
      })();
    }

    hasActiveFX() {
      const s = this.settings;
      return s.beauty !== "off" || s.filter !== "normal" || s.bgBlur || s.lowLight || s.mirrorSend || s.frame !== "none";
    }

    updateSettings(partial) {
      this.settings = Object.assign({}, this.settings, partial || {});
      this.onChange(this.settings);
      return this.settings;
    }

    getSettings() {
      return Object.assign({}, this.settings);
    }

    attachRawStream(rawStream) {
      this.stopLoop();
      if (!rawStream) return null;
      const vTrack = rawStream.getVideoTracks()[0];
      if (!vTrack) return rawStream;

      const canCapture = (() => {
        try {
          const test = document.createElement("canvas");
          return typeof test.captureStream === "function";
        } catch (_) { return false; }
      })();

      if (!canCapture) {
        return rawStream;
      }

      if (!this.rawVideo) {
        this.rawVideo = document.createElement("video");
        this.rawVideo.muted = true;
        this.rawVideo.playsInline = true;
        this.rawVideo.autoplay = true;
      }
      this.rawVideo.srcObject = new MediaStream([vTrack]);
      this.rawVideo.play().catch(() => {});

      const trSettings = (vTrack.getSettings && vTrack.getSettings()) || {};
      const w = Math.min(960, trSettings.width || 640);
      const h = Math.min(720, trSettings.height || 480);

      if (!this.canvas) {
        this.canvas = document.createElement("canvas");
        this.ctx = this.canvas.getContext("2d", { alpha: false });
      }
      this.canvas.width = w;
      this.canvas.height = h;

      if (!this.blurCanvas) {
        this.blurCanvas = document.createElement("canvas");
        this.blurCtx = this.blurCanvas.getContext("2d", { alpha: false });
      }
      this.blurCanvas.width = Math.max(160, Math.round(w * 0.4));
      this.blurCanvas.height = Math.max(120, Math.round(h * 0.4));

      // Combine processed video track with untouched raw audio tracks
      const out = this.canvas.captureStream(this.targetFps);
      rawStream.getAudioTracks().forEach((at) => out.addTrack(at));
      this.outputStream = out;

      this.running = true;
      this.lastFrameTime = 0;
      const loop = (ts) => {
        if (!this.running) return;
        this.rafId = requestAnimationFrame(loop);
        const minDelta = 1000 / this.targetFps;
        if (ts - this.lastFrameTime < minDelta - 2) return;
        this.lastFrameTime = ts;
        this.renderFrame();
      };
      this.rafId = requestAnimationFrame(loop);
      return out;
    }

    buildFilterString() {
      const s = this.settings;
      const bp = BEAUTY_PRESETS[s.beauty] || BEAUTY_PRESETS.off;
      const k = Math.max(0, Math.min(1, s.intensity / 100));

      let bright = 1 + (bp.bright * k) + (s.lowLight ? 0.20 : 0);
      let contrast = 1 + (bp.contrast * k) + (s.lowLight ? 0.06 : 0);
      let sat = 1 + (bp.sat * k);
      let sepia = bp.warm * k;

      const parts = [];
      if (Math.abs(bright - 1) > 0.005) parts.push(`brightness(${bright.toFixed(3)})`);
      if (Math.abs(contrast - 1) > 0.005) parts.push(`contrast(${contrast.toFixed(3)})`);
      if (Math.abs(sat - 1) > 0.005) parts.push(`saturate(${sat.toFixed(3)})`);
      if (sepia > 0.005) parts.push(`sepia(${sepia.toFixed(3)})`);

      const cf = COLOR_FILTERS[s.filter];
      if (cf && cf.css) parts.push(cf.css);

      return parts.length ? parts.join(" ") : "none";
    }

    renderFrame() {
      const v = this.rawVideo;
      if (!v || v.readyState < 2 || !this.ctx || !this.canvas) return;
      const w = this.canvas.width;
      const h = this.canvas.height;
      if (v.videoWidth && v.videoHeight) {
        // Keep aspect ratio matched smoothly if camera rotated
        const vw = Math.min(960, v.videoWidth);
        const vh = Math.min(720, v.videoHeight);
        if (Math.abs(vw / vh - w / h) > 0.15) {
          this.canvas.width = vw;
          this.canvas.height = vh;
          this.blurCanvas.width = Math.max(160, Math.round(vw * 0.4));
          this.blurCanvas.height = Math.max(120, Math.round(vh * 0.4));
        }
      }

      const ctx = this.ctx;
      const cw = this.canvas.width;
      const ch = this.canvas.height;
      const s = this.settings;
      const bp = BEAUTY_PRESETS[s.beauty] || BEAUTY_PRESETS.off;
      const k = Math.max(0, Math.min(1, s.intensity / 100));

      ctx.save();
      if (s.mirrorSend) {
        ctx.translate(cw, 0);
        ctx.scale(-1, 1);
      }

      const filterCss = this.buildFilterString();

      // Step 1: Draw Portrait Soft-Focus Background Blur if enabled
      if (s.bgBlur && this.supportsFilterProp) {
        const bw = this.blurCanvas.width;
        const bh = this.blurCanvas.height;
        this.blurCtx.filter = "blur(6px) brightness(0.95)";
        this.blurCtx.drawImage(v, 0, 0, bw, bh);
        this.blurCtx.filter = "none";
        ctx.drawImage(this.blurCanvas, 0, 0, cw, ch);

        // Cut soft oval portrait center of crisp video over blurred edges
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cw * 0.5, ch * 0.48, cw * 0.34, ch * 0.46, 0, 0, Math.PI * 2);
        // Feather using radial mask on blur canvas? Cleanest fast way is radial gradient overlay draw:
        ctx.clip();
        ctx.filter = filterCss;
        ctx.drawImage(v, 0, 0, cw, ch);
        ctx.restore();

        // Extra smooth blending halo along oval edge
        const radGrad = ctx.createRadialGradient(cw * 0.5, ch * 0.48, Math.min(cw, ch) * 0.25, cw * 0.5, ch * 0.48, Math.max(cw, ch) * 0.52);
        radGrad.addColorStop(0, "rgba(0,0,0,0)");
        radGrad.addColorStop(1, "rgba(0,0,0,0.18)");
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, cw, ch);
      } else {
        // Standard full frame with beauty color/brightness tuning
        if (this.supportsFilterProp) ctx.filter = filterCss;
        ctx.drawImage(v, 0, 0, cw, ch);
        if (this.supportsFilterProp) ctx.filter = "none";
      }

      // Step 2: Real Skin-Smoothing Soft-Glow Beauty Pass (fast downscaled blur blend)
      if (s.beauty !== "off" && bp.smooth > 0 && k > 0 && this.supportsFilterProp) {
        const bw = this.blurCanvas.width;
        const bh = this.blurCanvas.height;
        this.blurCtx.filter = `blur(${(2.4 + bp.smooth * 3.8 * k).toFixed(1)}px) brightness(1.06)`;
        this.blurCtx.drawImage(v, 0, 0, bw, bh);
        this.blurCtx.filter = "none";

        ctx.save();
        // Soft screen/lighten smoothing eliminates harsh skin grain without losing eyes/hair sharpness
        ctx.globalCompositeOperation = "soft-light";
        ctx.globalAlpha = Math.min(0.68, bp.smooth * k * 0.85);
        ctx.drawImage(this.blurCanvas, 0, 0, cw, ch);

        if (s.beauty === "glow" || s.beauty === "soft-glam") {
          ctx.globalCompositeOperation = "screen";
          ctx.globalAlpha = Math.min(0.22, bp.smooth * k * 0.28);
          ctx.drawImage(this.blurCanvas, 0, 0, cw, ch);
        }
        ctx.restore();
      }

      ctx.restore();

      // Step 3: Low-light fallback lift if browser lacks ctx.filter
      if (s.lowLight && !this.supportsFilterProp) {
        ctx.save();
        ctx.fillStyle = "rgba(255,250,240,0.14)";
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }

      // Step 4: Optional Studio Frames / Ambient Overlays
      this.drawFrameOverlay(ctx, cw, ch, s.frame);
    }

    drawFrameOverlay(ctx, w, h, frame) {
      if (!frame || frame === "none") return;
      ctx.save();
      if (frame === "vignette") {
        const g = ctx.createRadialGradient(w/2, h/2, Math.min(w,h)*0.30, w/2, h/2, Math.max(w,h)*0.65);
        g.addColorStop(0, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,0.42)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      } else if (frame === "ring") {
        const g = ctx.createRadialGradient(w/2, h/2, Math.min(w,h)*0.32, w/2, h/2, Math.max(w,h)*0.62);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(0.75, "rgba(255,245,230,0.10)");
        g.addColorStop(1, "rgba(255,255,255,0.28)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = "rgba(255,255,255,0.42)";
        ctx.lineWidth = 4;
        ctx.strokeRect(10, 10, w - 20, h - 20);
      } else if (frame === "warmglow") {
        const g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, "rgba(255,180,90,0.22)");
        g.addColorStop(0.5, "rgba(255,255,255,0)");
        g.addColorStop(1, "rgba(244,114,182,0.18)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      } else if (frame === "bokeh") {
        const pts = [[0.10,0.15,38,"rgba(94,234,212,0.18)"],[0.88,0.14,48,"rgba(251,191,36,0.18)"],[0.14,0.85,52,"rgba(244,114,182,0.16)"],[0.86,0.82,42,"rgba(56,189,248,0.18)"]];
        pts.forEach(([px, py, r, col]) => {
          const gr = ctx.createRadialGradient(w*px, h*py, 2, w*px, h*py, r);
          gr.addColorStop(0, col);
          gr.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = gr;
          ctx.beginPath();
          ctx.arc(w*px, h*py, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    }

    snapshot(sourceVideoEl) {
      const target = this.canvas || sourceVideoEl;
      if (!target) return null;
      const w = target.videoWidth || target.width || 640;
      const h = target.videoHeight || target.height || 480;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d").drawImage(target, 0, 0, w, h);
      return c.toDataURL("image/jpeg", 0.9);
    }

    stopLoop() {
      this.running = false;
      if (this.rafId) { cancelAnimationFrame(this.rafId); this.rafId = null; }
      if (this.outputStream) {
        this.outputStream.getVideoTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
        this.outputStream = null;
      }
      if (this.rawVideo) { this.rawVideo.srcObject = null; }
    }
  }

  VideoFXEngine.BEAUTY_PRESETS = BEAUTY_PRESETS;
  VideoFXEngine.COLOR_FILTERS = COLOR_FILTERS;
  VideoFXEngine.FRAMES = FRAMES;
  global.VideoFXEngine = VideoFXEngine;
})(window);
