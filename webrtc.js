/**
 * ApnaSuhil Chat v3.0 — Ultra-Fast WebRTC Voice & Video Engine
 * ----------------------------------------------------------------
 * Upgrades over v2.1:
 *  - CacheService-backed fast signaling (700ms setup poll -> rapid connect)
 *  - Real-time Beauty Filter & FX pipeline integration (`VideoFXEngine`)
 *  - Screen Share (`getDisplayMedia`) with auto-restore on stop
 *  - Video Quality Switch (`hd` / `balanced` / `saver`) + bitrate control
 *  - Call Hold / Pause toggle
 *  - Live Floating Emoji Reactions synced between callers
 *  - Minimize to Floating Call Bar (chat while on call!)
 *  - Live Snapshot capture (download or send directly to chat)
 *  - Local Call Recording (WebM download with visual REC badge)
 *  - Live Connection Quality monitor (RTT / Signal Bars via `getStats()`)
 *  - Auto `iceRestart` recovery when switching WiFi <-> 4G/5G
 */
(function (global) {
  "use strict";

  const QUALITY_PROFILES = {
    hd:       { label: "HD 720p",   width: 1280, height: 720, maxBitrate: 1200000 },
    balanced: { label: "480p Auto", width: 640,  height: 480, maxBitrate: 650000 },
    saver:    { label: "360p Saver", width: 480, height: 360, maxBitrate: 320000 }
  };

  class CallEngine {
    constructor(opts) {
      this.api = opts.api;
      this.getIceServers = opts.getIceServers;
      this.onStateChange = opts.onStateChange || (() => {});
      this.onReaction = opts.onReaction || (() => {});
      this.onError = opts.onError || (() => {});
      this.onEnded = opts.onEnded || (() => {});
      this.isDemo = opts.isDemo || (() => false);
      this.videoFx = opts.videoFx || new global.VideoFXEngine();

      this.pc = null;
      this.rawLocalStream = null;
      this.processedStream = null;
      this.screenStream = null;
      this.remoteStream = null;
      this.callId = null;
      this.callType = "audio";
      this.direction = null;
      this.peerUser = null;
      this.status = "idle";
      this.isMuted = false;
      this.isCamOff = false;
      this.isHold = false;
      this.isScreenSharing = false;
      this.isMinimized = false;
      this.isRecording = false;
      this.quality = "balanced";
      this.signalQuality = "good"; // good | fair | poor
      this.rttMs = 0;
      this.facingMode = "user";
      this.pollTimer = null;
      this.durationTimer = null;
      this.statsTimer = null;
      this.ringTimeout = null;
      this.connectedAt = 0;
      this.audioCtx = null;
      this.toneTimer = null;
      this.demoTimer = null;
      this.lastReactTs = 0;
      this.recorder = null;
      this.recChunks = [];
      this.localVideoEl = null;
      this.remoteVideoEl = null;
      this.remoteAudioEl = null;
      this.restartedIce = false;
    }

    attachMediaElements({ localVideo, remoteVideo, remoteAudio }) {
      this.localVideoEl = localVideo;
      this.remoteVideoEl = remoteVideo;
      this.remoteAudioEl = remoteAudio;
    }

    ensureAudioCtx() {
      try {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        if (!this.audioCtx) this.audioCtx = new AC();
        if (this.audioCtx.state === "suspended") this.audioCtx.resume().catch(() => {});
        return this.audioCtx;
      } catch (_) { return null; }
    }

    playTonePattern(type) {
      this.stopTone();
      const ctx = this.ensureAudioCtx();
      if (!ctx) return;
      const beep = (freq, dur, vol = 0.08) => {
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = freq;
          gain.gain.setValueAtTime(0.001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(); osc.stop(ctx.currentTime + dur + 0.02);
        } catch (_) {}
      };
      const cycle = () => {
        if (type === "incoming") {
          beep(523.25, 0.2, 0.11);
          setTimeout(() => beep(659.25, 0.2, 0.11), 220);
          setTimeout(() => beep(783.99, 0.3, 0.10), 440);
        } else {
          beep(440, 0.55, 0.055);
          setTimeout(() => beep(480, 0.55, 0.04), 0);
        }
      };
      cycle();
      this.toneTimer = setInterval(cycle, type === "incoming" ? 1850 : 2700);
    }

    stopTone() {
      if (this.toneTimer) { clearInterval(this.toneTimer); this.toneTimer = null; }
    }

    async getMedia(callType) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera/Mic ke liye HTTPS zaroori hai (GitHub Pages HTTPS deta hai).");
      }
      const qp = QUALITY_PROFILES[this.quality] || QUALITY_PROFILES.balanced;
      const constraints = callType === "video"
        ? {
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: { facingMode: this.facingMode, width: { ideal: qp.width }, height: { ideal: qp.height }, frameRate: { ideal: 26, max: 30 } }
          }
        : {
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
            video: false
          };
      return navigator.mediaDevices.getUserMedia(constraints);
    }

    prepareOutgoingStream(rawStream) {
      this.rawLocalStream = rawStream;
      if (this.callType === "video") {
        const processed = this.videoFx.attachRawStream(rawStream);
        this.processedStream = processed || rawStream;
      } else {
        this.processedStream = rawStream;
      }
      this.bindLocalStream();
      return this.processedStream;
    }

    bindLocalStream() {
      if (this.localVideoEl) {
        const stream = this.isScreenSharing ? this.screenStream : (this.processedStream || this.rawLocalStream);
        this.localVideoEl.srcObject = stream || null;
        if (stream && this.callType === "video") {
          this.localVideoEl.play().catch(() => {});
        }
      }
    }

    bindRemoteStream() {
      if (this.remoteVideoEl && this.callType === "video") {
        this.remoteVideoEl.srcObject = this.remoteStream;
        this.remoteVideoEl.play().catch(() => {});
      }
      if (this.remoteAudioEl) {
        this.remoteAudioEl.srcObject = this.remoteStream;
        this.remoteAudioEl.play().catch(() => {});
      }
    }

    createPeerConnection() {
      const pc = new RTCPeerConnection({ iceServers: this.getIceServers(), iceCandidatePoolSize: 4 });
      this.remoteStream = new MediaStream();

      pc.ontrack = (ev) => {
        if (ev.streams && ev.streams[0]) this.remoteStream = ev.streams[0];
        else this.remoteStream.addTrack(ev.track);
        this.bindRemoteStream();
      };

      pc.onconnectionstatechange = () => {
        const st = pc.connectionState;
        if (st === "connected") {
          this.restartedIce = false;
          this.markConnected();
        } else if (st === "disconnected" && !this.restartedIce && this.status === "connected") {
          // Try seamless network switch recovery once
          this.restartedIce = true;
          try { if (pc.restartIce) pc.restartIce(); } catch (_) {}
        } else if (st === "failed" || st === "closed") {
          if (this.status !== "idle" && this.status !== "ending") {
            this.onError("Call connection toot gaya.");
            this.endCall(false);
          }
        }
      };

      pc.oniceconnectionstatechange = () => {
        if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
          this.markConnected();
        }
      };

      this.pc = pc;
      return pc;
    }

    async applyBitrateCap() {
      if (!this.pc || this.callType !== "video") return;
      const qp = QUALITY_PROFILES[this.quality] || QUALITY_PROFILES.balanced;
      try {
        const sender = this.pc.getSenders().find((s) => s.track && s.track.kind === "video");
        if (sender && sender.getParameters) {
          const params = sender.getParameters();
          if (!params.encodings || !params.encodings.length) params.encodings = [{}];
          params.encodings[0].maxBitrate = qp.maxBitrate;
          await sender.setParameters(params);
        }
      } catch (_) {}
    }

    waitForIceComplete(pc, timeoutMs = 1350) {
      return new Promise((resolve) => {
        if (pc.iceGatheringState === "complete") { resolve(); return; }
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          pc.removeEventListener("icegatheringstatechange", onChange);
          resolve();
        };
        const onChange = () => { if (pc.iceGatheringState === "complete") finish(); };
        const timer = setTimeout(finish, timeoutMs);
        pc.addEventListener("icegatheringstatechange", onChange);
      });
    }

    startStatsMonitor() {
      if (this.statsTimer) clearInterval(this.statsTimer);
      this.statsTimer = setInterval(async () => {
        if (!this.pc || this.status !== "connected") return;
        try {
          const stats = await this.pc.getStats();
          let rtt = 0;
          stats.forEach((rep) => {
            if (rep.type === "candidate-pair" && rep.state === "succeeded" && rep.currentRoundTripTime) {
              rtt = Math.round(rep.currentRoundTripTime * 1000);
            }
          });
          this.rttMs = rtt;
          this.signalQuality = rtt === 0 ? "good" : (rtt < 160 ? "good" : (rtt < 380 ? "fair" : "poor"));
          this.emitState();
        } catch (_) {}
      }, 2800);
    }

    emitState() {
      const elapsed = this.connectedAt ? Math.floor((Date.now() - this.connectedAt) / 1000) : 0;
      this.onStateChange({
        status: this.status,
        direction: this.direction,
        callType: this.callType,
        callId: this.callId,
        peerUser: this.peerUser,
        isMuted: this.isMuted,
        isCamOff: this.isCamOff,
        isHold: this.isHold,
        isScreenSharing: this.isScreenSharing,
        isMinimized: this.isMinimized,
        isRecording: this.isRecording,
        quality: this.quality,
        signalQuality: this.signalQuality,
        rttMs: this.rttMs,
        durationSec: elapsed
      });
    }

    markConnected() {
      if (this.status === "connected") return;
      this.stopTone();
      if (this.ringTimeout) { clearTimeout(this.ringTimeout); this.ringTimeout = null; }
      this.status = "connected";
      this.connectedAt = Date.now();
      this.applyBitrateCap();
      this.startStatsMonitor();
      this.emitState();
      if (this.durationTimer) clearInterval(this.durationTimer);
      this.durationTimer = setInterval(() => this.emitState(), 1000);
    }

    async startOutgoing(peerUser, callType) {
      if (this.status !== "idle") return;
      this.peerUser = peerUser;
      this.callType = callType === "video" ? "video" : "audio";
      this.direction = "outgoing";
      this.isMuted = false; this.isCamOff = false; this.isHold = false;
      this.isScreenSharing = false; this.isMinimized = false;
      this.connectedAt = 0; this.lastReactTs = 0;
      this.status = "connecting";
      this.emitState();

      if (this.isDemo()) {
        this.callId = "demo_" + Date.now();
        try {
          const raw = await this.getMedia(this.callType);
          this.prepareOutgoingStream(raw);
        } catch (_) {}
        this.status = "ringing";
        this.playTonePattern("outgoing");
        this.emitState();
        this.demoTimer = setTimeout(() => { if (this.status === "ringing") this.markConnected(); }, 1800);
        return;
      }

      try {
        const raw = await this.getMedia(this.callType);
        this.prepareOutgoingStream(raw);
      } catch (err) {
        this.onError(this.humanMediaError(err));
        this.cleanup();
        return;
      }

      try {
        const pc = this.createPeerConnection();
        const stream = this.processedStream || this.rawLocalStream;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
        const offer = await pc.createOffer({ offerToReceiveAudio: true, offerToReceiveVideo: this.callType === "video" });
        await pc.setLocalDescription(offer);
        await this.waitForIceComplete(pc, 1350);

        const res = await this.api({
          action: "call_offer",
          receiverId: peerUser.userId,
          callType: this.callType,
          offerSDP: JSON.stringify(pc.localDescription)
        });
        if (!res || !res.ok) throw new Error((res && res.error) || "Call start nahi hui");
        this.callId = res.callId;
        this.status = "ringing";
        this.playTonePattern("outgoing");
        this.emitState();

        this.ringTimeout = setTimeout(() => {
          if (this.status === "ringing") { this.onError("No answer."); this.endCall(true); }
        }, 55000);

        this.startPoll();
      } catch (err) {
        this.onError(err.message || "Call fail ho gayi.");
        this.cleanup();
      }
    }

    presentIncoming(callDoc, peerUser) {
      if (this.status !== "idle") return false;
      this.callId = callDoc.callId;
      this.incomingOfferSDP = callDoc.offerSDP;
      this.callType = callDoc.callType === "video" ? "video" : "audio";
      this.direction = "incoming";
      this.peerUser = peerUser || { userId: callDoc.callerId, name: callDoc.callerName || "Caller", avatarColor: "#0d9488" };
      this.isMuted = false; this.isCamOff = false; this.isHold = false;
      this.isScreenSharing = false; this.isMinimized = false;
      this.connectedAt = 0; this.lastReactTs = 0;
      this.status = "ringing";
      this.playTonePattern("incoming");
      this.emitState();
      this.startPoll();
      return true;
    }

    async acceptIncoming() {
      if (this.status !== "ringing" || this.direction !== "incoming") return;
      this.stopTone();
      this.status = "connecting";
      this.emitState();

      try {
        const raw = await this.getMedia(this.callType);
        this.prepareOutgoingStream(raw);
      } catch (err) {
        this.onError(this.humanMediaError(err));
        await this.rejectIncoming();
        return;
      }

      try {
        const pc = this.createPeerConnection();
        const stream = this.processedStream || this.rawLocalStream;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
        await pc.setRemoteDescription(new RTCSessionDescription(JSON.parse(this.incomingOfferSDP)));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await this.waitForIceComplete(pc, 1350);

        const res = await this.api({
          action: "call_answer",
          callId: this.callId,
          answerSDP: JSON.stringify(pc.localDescription)
        });
        if (!res || !res.ok) throw new Error((res && res.error) || "Call accept nahi hui");
        this.emitState();
      } catch (err) {
        this.onError(err.message || "Call accept failed.");
        this.endCall(true);
      }
    }

    async rejectIncoming() {
      const id = this.callId;
      this.stopTone();
      this.cleanup();
      if (id && !this.isDemo()) {
        try { await this.api({ action: "call_reject", callId: id }); } catch (_) {}
      }
    }

    async endCall(notifyServer = true) {
      if (this.status === "idle" || this.status === "ending") return;
      if (this.isRecording) this.stopRecording();
      const id = this.callId;
      const dur = this.connectedAt ? Math.floor((Date.now() - this.connectedAt) / 1000) : 0;
      const peer = this.peerUser;
      const type = this.callType;
      this.status = "ending";
      this.stopTone();
      this.cleanup();
      if (notifyServer && id && !this.isDemo()) {
        try { await this.api({ action: "call_end", callId: id, durationSec: dur }); } catch (_) {}
      }
      this.onEnded({ callId: id, peerUser: peer, callType: type, durationSec: dur });
    }

    startPoll() {
      if (this.pollTimer) clearInterval(this.pollTimer);
      const tick = async () => {
        if (!this.callId || this.status === "idle" || this.isDemo()) return;
        try {
          const res = await this.api({ action: "call_poll", callId: this.callId, lastReactTs: this.lastReactTs });
          if (res && res.ok && res.call) {
            const c = res.call;
            if (c.reaction && c.reaction.ts > this.lastReactTs) {
              this.lastReactTs = c.reaction.ts;
              this.onReaction(c.reaction.emoji);
            }
            if (c.status === "rejected") { this.onError("Call declined."); this.endCall(false); return; }
            if (c.status === "ended" || c.status === "missed") { this.endCall(false); return; }
            if (this.direction === "outgoing" && c.status === "accepted" && c.answerSDP && this.pc && !this.pc.remoteDescription) {
              await this.pc.setRemoteDescription(new RTCSessionDescription(JSON.parse(c.answerSDP)));
              this.status = "connecting";
              this.stopTone();
              this.emitState();
            }
          }
        } catch (_) {}
        if (this.status !== "idle") {
          // Fast 700ms poll during call connect, lighter 2400ms during active call
          const delay = this.status === "connected" ? 2400 : 700;
          this.pollTimer = setTimeout(tick, delay);
        }
      };
      this.pollTimer = setTimeout(tick, 650);
    }

    async sendReaction(emoji) {
      this.onReaction(emoji);
      if (this.callId && !this.isDemo()) {
        apiSafe(this.api, { action: "call_react", callId: this.callId, emoji });
      }
    }

    toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.rawLocalStream) this.rawLocalStream.getAudioTracks().forEach((t) => { t.enabled = !this.isMuted && !this.isHold; });
      this.emitState();
      return this.isMuted;
    }

    toggleCamera() {
      this.isCamOff = !this.isCamOff;
      if (this.rawLocalStream) this.rawLocalStream.getVideoTracks().forEach((t) => { t.enabled = !this.isCamOff && !this.isHold; });
      if (this.processedStream) this.processedStream.getVideoTracks().forEach((t) => { t.enabled = !this.isCamOff && !this.isHold; });
      this.emitState();
      return this.isCamOff;
    }

    toggleHold() {
      this.isHold = !this.isHold;
      if (this.rawLocalStream) {
        this.rawLocalStream.getAudioTracks().forEach((t) => { t.enabled = !this.isHold && !this.isMuted; });
        this.rawLocalStream.getVideoTracks().forEach((t) => { t.enabled = !this.isHold && !this.isCamOff; });
      }
      if (this.processedStream) {
        this.processedStream.getVideoTracks().forEach((t) => { t.enabled = !this.isHold && !this.isCamOff; });
      }
      this.emitState();
      return this.isHold;
    }

    setMinimized(val) {
      this.isMinimized = !!val;
      this.emitState();
    }

    async setQuality(q) {
      if (!QUALITY_PROFILES[q]) return;
      this.quality = q;
      await this.applyBitrateCap();
      if (this.callType === "video" && this.rawLocalStream && !this.isScreenSharing) {
        const qp = QUALITY_PROFILES[q];
        const vt = this.rawLocalStream.getVideoTracks()[0];
        if (vt && vt.applyConstraints) {
          try { await vt.applyConstraints({ width: { ideal: qp.width }, height: { ideal: qp.height } }); } catch (_) {}
        }
      }
      this.emitState();
    }

    async switchCamera() {
      if (this.callType !== "video" || !this.rawLocalStream || this.isScreenSharing) return;
      this.facingMode = this.facingMode === "user" ? "environment" : "user";
      try {
        const qp = QUALITY_PROFILES[this.quality] || QUALITY_PROFILES.balanced;
        const ns = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: this.facingMode, width: { ideal: qp.width }, height: { ideal: qp.height } },
          audio: false
        });
        const newTrack = ns.getVideoTracks()[0];
        if (!newTrack) return;
        const oldRaw = this.rawLocalStream.getVideoTracks()[0];
        if (oldRaw) { this.rawLocalStream.removeTrack(oldRaw); oldRaw.stop(); }
        this.rawLocalStream.addTrack(newTrack);
        const processed = this.videoFx.attachRawStream(this.rawLocalStream);
        this.processedStream = processed || this.rawLocalStream;
        const sendTrack = this.processedStream.getVideoTracks()[0];
        if (this.pc && sendTrack) {
          const sender = this.pc.getSenders().find((s) => s.track && s.track.kind === "video");
          if (sender) await sender.replaceTrack(sendTrack);
        }
        this.bindLocalStream();
      } catch (_) {
        this.onError("Camera switch failed.");
      }
    }

    async toggleScreenShare() {
      if (this.callType !== "video") {
        this.onError("Screen share sirf Video Call mein available hai.");
        return;
      }
      if (this.isScreenSharing) {
        await this.stopScreenShare();
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
        this.onError("Is browser/mobile mein Screen Share supported nahi hai.");
        return;
      }
      try {
        const ss = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
        const st = ss.getVideoTracks()[0];
        if (!st) return;
        this.screenStream = ss;
        this.isScreenSharing = true;
        st.onended = () => { this.stopScreenShare(); };
        if (this.pc) {
          const sender = this.pc.getSenders().find((s) => s.track && s.track.kind === "video");
          if (sender) await sender.replaceTrack(st);
        }
        this.bindLocalStream();
        this.emitState();
      } catch (_) {}
    }

    async stopScreenShare() {
      if (!this.isScreenSharing) return;
      this.isScreenSharing = false;
      if (this.screenStream) {
        this.screenStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} });
        this.screenStream = null;
      }
      const restoreTrack = (this.processedStream || this.rawLocalStream) && (this.processedStream || this.rawLocalStream).getVideoTracks()[0];
      if (this.pc && restoreTrack) {
        const sender = this.pc.getSenders().find((s) => s.track && s.track.kind === "video");
        if (sender) await sender.replaceTrack(restoreTrack);
      }
      this.bindLocalStream();
      this.emitState();
    }

    captureSnapshot(which = "remote") {
      if (which === "local") return this.videoFx.snapshot(this.localVideoEl);
      const v = this.remoteVideoEl;
      if (!v || !v.videoWidth) return this.videoFx.snapshot(this.localVideoEl);
      const c = document.createElement("canvas");
      c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.9);
    }

    toggleRecording() {
      if (this.isRecording) { this.stopRecording(); return false; }
      if (typeof MediaRecorder === "undefined") { this.onError("Recording is browser mein supported nahi hai."); return false; }
      const targetStream = (this.remoteStream && this.remoteStream.getTracks().length > 0) ? this.remoteStream : (this.processedStream || this.rawLocalStream);
      if (!targetStream) { this.onError("No active stream to record."); return false; }
      try {
        this.recChunks = [];
        const mr = new MediaRecorder(targetStream);
        mr.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) this.recChunks.push(ev.data); };
        mr.onstop = () => {
          this.isRecording = false;
          this.emitState();
          if (!this.recChunks.length) return;
          const blob = new Blob(this.recChunks, { type: mr.mimeType || "video/webm" });
          const a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = `ApnaSuhil_Call_${new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")}.webm`;
          a.click();
        };
        mr.start();
        this.recorder = mr;
        this.isRecording = true;
        this.emitState();
        return true;
      } catch (_) {
        this.onError("Call recording start nahi ho payi.");
        return false;
      }
    }

    stopRecording() {
      if (this.recorder && this.recorder.state !== "inactive") {
        try { this.recorder.stop(); } catch (_) {}
      }
      this.recorder = null;
      this.isRecording = false;
    }

    humanMediaError(err) {
      const name = err && err.name ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") return "Camera/Mic permission blocked hai — browser settings mein Allow karein.";
      if (name === "NotFoundError" || name === "DevicesNotFoundError") return "Is device par camera ya mic nahi mila.";
      return (err && err.message) || "Camera/Mic access error.";
    }

    cleanup() {
      this.stopTone();
      this.stopRecording();
      this.videoFx.stopLoop();
      if (this.pollTimer) { clearTimeout(this.pollTimer); this.pollTimer = null; }
      if (this.durationTimer) { clearInterval(this.durationTimer); this.durationTimer = null; }
      if (this.statsTimer) { clearInterval(this.statsTimer); this.statsTimer = null; }
      if (this.ringTimeout) { clearTimeout(this.ringTimeout); this.ringTimeout = null; }
      if (this.demoTimer) { clearTimeout(this.demoTimer); this.demoTimer = null; }
      if (this.screenStream) { this.screenStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} }); this.screenStream = null; }
      if (this.rawLocalStream) { this.rawLocalStream.getTracks().forEach((t) => { try { t.stop(); } catch (_) {} }); this.rawLocalStream = null; }
      this.processedStream = null;
      if (this.pc) { try { this.pc.close(); } catch (_) {} this.pc = null; }
      if (this.localVideoEl) this.localVideoEl.srcObject = null;
      if (this.remoteVideoEl) this.remoteVideoEl.srcObject = null;
      if (this.remoteAudioEl) this.remoteAudioEl.srcObject = null;
      this.remoteStream = null;
      this.callId = null; this.incomingOfferSDP = null;
      this.direction = null; this.peerUser = null;
      this.connectedAt = 0; this.isScreenSharing = false;
      this.isHold = false; this.isMinimized = false;
      this.status = "idle";
      this.emitState();
    }
  }

  function apiSafe(fn, payload) {
    try { fn(payload).catch(() => {}); } catch (_) {}
  }

  CallEngine.QUALITY_PROFILES = QUALITY_PROFILES;
  global.CallEngine = CallEngine;
})(window);
