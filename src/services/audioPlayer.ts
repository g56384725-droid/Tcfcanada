import { getCachedAudio, saveCachedAudio } from './offlineStore';

export interface PlaybackCallbacks {
  onStart?: () => void;
  onProgress?: (progressPct: number) => void;
  onEnd?: () => void;
  onEngineChange?: (engine: 'gemini-wav' | 'speech-synthesis') => void;
  onError?: (msg: string) => void;
}

class HybridFrenchAudioPlayer {
  private audioEl: HTMLAudioElement | null = null;
  private speechProgressTimer: number | null = null;
  private isPlaying = false;

  stop(): void {
    this.isPlaying = false;
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.currentTime = 0;
      this.audioEl = null;
    }
    if (this.speechProgressTimer !== null) {
      window.clearInterval(this.speechProgressTimer);
      this.speechProgressTimer = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  async prefetchAudio(
    questionId: string,
    text: string,
    voice?: string,
    style?: string,
  ): Promise<boolean> {
    try {
      const cached = await getCachedAudio(questionId);
      if (cached) return true;
      if (!navigator.onLine) return false;
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice, style }),
      });
      if (!res.ok) return false;
      const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
      if (data.audioBase64) {
        await saveCachedAudio(questionId, data.audioBase64, data.mimeType || 'audio/wav');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  async play(
    questionId: string,
    text: string,
    voice: string = 'Kore',
    style?: string,
    callbacks: PlaybackCallbacks = {},
  ): Promise<void> {
    this.stop();
    this.isPlaying = true;

    try {
      // 1. Check IndexedDB offline cache first
      let cached = await getCachedAudio(questionId);

      // 2. If not cached and online, try Gemini TTS endpoint
      if (!cached && navigator.onLine) {
        try {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, voice, style }),
          });
          if (res.ok) {
            const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
            if (data.audioBase64) {
              await saveCachedAudio(questionId, data.audioBase64, data.mimeType || 'audio/wav');
              cached = {
                key: questionId,
                audioBase64: data.audioBase64,
                mimeType: data.mimeType || 'audio/wav',
                savedAt: new Date().toISOString(),
              };
            }
          }
        } catch {
          // Fall through seamlessly to Web Speech API
        }
      }

      if (!this.isPlaying) return;

      if (cached) {
        callbacks.onEngineChange?.('gemini-wav');
        const audio = new Audio(`data:${cached.mimeType};base64,${cached.audioBase64}`);
        this.audioEl = audio;
        audio.onplay = () => callbacks.onStart?.();
        audio.ontimeupdate = () => {
          if (audio.duration > 0) {
            callbacks.onProgress?.(Math.min(100, (audio.currentTime / audio.duration) * 100));
          }
        };
        audio.onended = () => {
          this.isPlaying = false;
          callbacks.onProgress?.(100);
          callbacks.onEnd?.();
        };
        audio.onerror = () => {
          this.playWithSpeechSynthesis(text, callbacks);
        };
        await audio.play();
        return;
      }

      // 3. Offline / zero-latency fallback: Web Speech API in French
      this.playWithSpeechSynthesis(text, callbacks);
    } catch {
      this.playWithSpeechSynthesis(text, callbacks);
    }
  }

  private playWithSpeechSynthesis(text: string, callbacks: PlaybackCallbacks): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.isPlaying = false;
      callbacks.onError?.('La synthèse vocale n\'est pas supportée sur ce navigateur.');
      callbacks.onEnd?.();
      return;
    }

    callbacks.onEngineChange?.('speech-synthesis');
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const frVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('fr-ca')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
    if (frVoice) {
      utterance.voice = frVoice;
    }

    const estimatedDurationMs = Math.max(2500, text.split(/\s+/).length * 380);
    const startTime = Date.now();

    utterance.onstart = () => {
      callbacks.onStart?.();
      this.speechProgressTimer = window.setInterval(() => {
        const elapsed = Date.now() - startTime;
        callbacks.onProgress?.(Math.min(96, (elapsed / estimatedDurationMs) * 100));
      }, 150);
    };

    utterance.onend = () => {
      if (this.speechProgressTimer !== null) {
        window.clearInterval(this.speechProgressTimer);
        this.speechProgressTimer = null;
      }
      this.isPlaying = false;
      callbacks.onProgress?.(100);
      callbacks.onEnd?.();
    };

    utterance.onerror = () => {
      if (this.speechProgressTimer !== null) {
        window.clearInterval(this.speechProgressTimer);
        this.speechProgressTimer = null;
      }
      this.isPlaying = false;
      callbacks.onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const audioPlayer = new HybridFrenchAudioPlayer();
