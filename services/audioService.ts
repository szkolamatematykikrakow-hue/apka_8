
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

class AudioService {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private ambientOsc: OscillatorNode | null = null;
  private currentSpeechSource: AudioBufferSourceNode | null = null;
  private freqData: Uint8Array = new Uint8Array(0);

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.connect(this.ctx.destination);
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    }
  }

  private soundsManifest: Record<string, string[]> | null = null;

  private async loadManifest() {
    if (this.soundsManifest !== null) return;
    try {
      const resp = await fetch('/sounds/manifest.json');
      if (!resp.ok) { this.soundsManifest = {}; return; }
      const json = await resp.json();
      this.soundsManifest = json;
    } catch (e) {
      this.soundsManifest = {};
    }
  }

  // Try to play a local static audio file from /sounds by logical name or filename.
  // Looks up `public/sounds/manifest.json` (if present) to map logical keys to real filenames,
  // falls back to common filename guesses (e.g., name.mp3). Returns true if playback started.
  async playLocal(name: string, volume = 1) {
    try {
      await this.loadManifest();

      const candidates: string[] = [];

      // If caller passed a filename (contains an extension), try it first
      if (/\.[a-z0-9]{2,4}$/i.test(name)) {
        candidates.push(name);
      } else {
        // exact key in manifest
        if (this.soundsManifest && this.soundsManifest[name]) {
          candidates.push(...this.soundsManifest[name]);
        }
        // substring matching against all manifest filenames (case-insensitive)
        if (this.soundsManifest) {
          const lower = name.toLowerCase();
          for (const arr of Object.values(this.soundsManifest)) {
            for (const fname of arr) {
              if (fname.toLowerCase().includes(lower) && !candidates.includes(fname)) {
                candidates.push(fname);
              }
            }
          }
        }
        // Common fallback guesses
        candidates.push(`${name}.mp3`, `${name}.wav`, `${name}.ogg`);
      }

      for (const cand of candidates) {
        // encode filename to handle spaces and special characters
        const encoded = encodeURIComponent(cand).replace(/%2F/g, '/');
        const url = `/sounds/${encoded}`;
        try {
          const resp = await fetch(url, { method: 'HEAD' });
          if (!resp.ok) continue;
          const audio = new Audio(url);
          audio.volume = Math.min(Math.max(volume, 0), 1);
          audio.play().catch(() => {});
          return true;
        } catch (e) {
          // try next candidate
          continue;
        }
      }

      return false;
    } catch (e) {
      return false;
    }
  }

  getVolumeIntensity(): number {
    if (!this.analyser) return 0;
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    for (let i = 0; i < this.freqData.length; i++) sum += this.freqData[i];
    return sum / (this.freqData.length * 255);
  }

  async playSuccess() {
    // Try local file first (logical key -> manifest lookup)
    const played = await this.playLocal('success', 0.9);
    if (played) return;

    // Fallback to synth if local file not found
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const bassOsc = this.ctx.createOscillator();
    const bassGain = this.ctx.createGain();
    const bassFilter = this.ctx.createBiquadFilter();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(40, now);
    bassOsc.frequency.linearRampToValueAtTime(60, now + 6.0);
    bassGain.gain.setValueAtTime(0.15, now);
    bassGain.gain.linearRampToValueAtTime(0.3, now + 1.5);
    bassGain.gain.linearRampToValueAtTime(0.05, now + 6.0);
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(200, now);
    bassFilter.Q.setValueAtTime(5, now);
    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(this.analyser!);
    bassOsc.start(now);
    bassOsc.stop(now + 6.0);

    setTimeout(() => {
      for (let i = 0; i < 8; i++) {
        const impulseOsc = this.ctx!.createOscillator();
        const impulseGain = this.ctx!.createGain();
        impulseOsc.type = 'square';
        impulseOsc.frequency.setValueAtTime(150 + Math.random() * 200, this.ctx!.currentTime);
        impulseGain.gain.setValueAtTime(0.06, this.ctx!.currentTime);
        impulseGain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 0.9);
        impulseOsc.connect(impulseGain);
        impulseGain.connect(this.analyser!);
        impulseOsc.start();
        impulseOsc.stop(this.ctx!.currentTime + 0.9);
      }
    }, 900);

    setTimeout(() => {
      const energyOsc = this.ctx!.createOscillator();
      const energyGain = this.ctx!.createGain();
      energyOsc.type = 'triangle';
      energyOsc.frequency.setValueAtTime(1200, this.ctx!.currentTime);
      energyOsc.frequency.linearRampToValueAtTime(800, this.ctx!.currentTime + 2.4);
      energyGain.gain.setValueAtTime(0.08, this.ctx!.currentTime);
      energyGain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 2.4);
      energyOsc.connect(energyGain);
      energyGain.connect(this.analyser!);
      energyOsc.start();
      energyOsc.stop(this.ctx!.currentTime + 2.4);
    }, 3000);

    setTimeout(() => {
      const echoOsc = this.ctx!.createOscillator();
      const echoGain = this.ctx!.createGain();
      echoOsc.type = 'sine';
      echoOsc.frequency.setValueAtTime(100, this.ctx!.currentTime);
      echoGain.gain.setValueAtTime(0.1, this.ctx!.currentTime);
      echoGain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 3.0);
      echoOsc.connect(echoGain);
      echoGain.connect(this.analyser!);
      echoOsc.start();
      echoOsc.stop(this.ctx!.currentTime + 3.0);
    }, 4500);
  }

  async playError() {
    const played = await this.playLocal('error', 0.9);
    if (played) return;

    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, now);
    // 3x longer duration
    osc.frequency.linearRampToValueAtTime(40, now + 1.2);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);
    osc.connect(gain);
    gain.connect(this.analyser!);
    osc.start();
    osc.stop(now + 1.2);
  }

  stopSpeech() {
    if (this.currentSpeechSource) {
      try { this.currentSpeechSource.stop(); this.currentSpeechSource = null; } catch(e) {}
    }
  }

  async playSpeech(base64Audio: string) {
    this.init();
    if (!this.ctx || !this.analyser) return;
    this.stopSpeech();
    const audioBuffer = await decodeAudioData(decode(base64Audio), this.ctx, 24000, 1);
    const source = this.ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.analyser);
    this.currentSpeechSource = source;
    source.start();
  }

  startAmbient() {
    this.init();
    if (!this.ctx || this.ambientOsc || !this.analyser) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(50, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.015, this.ctx.currentTime);
    osc.connect(gain);
    gain.connect(this.analyser);
    osc.start();
    this.ambientOsc = osc;
  }

  playCriticalDamage() {
    this.playError();
  }

  async playDamage() {
    const played = await this.playLocal('damage', 0.9);
    if (played) return;

    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    
    // Symulacja dźwięku zepsutej jarzeniówki: brzęczenie z migotaniem
    const baseFreq = 80 + Math.random() * 40; // Losowa podstawowa częstotliwość
    
    // Główny oscylator dla brzęczenia
    const buzzOsc = this.ctx.createOscillator();
    const buzzGain = this.ctx.createGain();
    buzzOsc.type = 'sawtooth';
    buzzOsc.frequency.setValueAtTime(baseFreq, now);
    
    // Modulacja częstotliwości dla migotania (jak w jarzeniówce)
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(40 + Math.random() * 20, now); // Losowa częstotliwość migotania
    lfoGain.gain.setValueAtTime(15 + Math.random() * 10, now); // Losowa głębokość modulacji
    
    lfo.connect(lfoGain);
    lfoGain.connect(buzzOsc.frequency);
    
    buzzGain.gain.setValueAtTime(0.08 + Math.random() * 0.04, now);
    buzzGain.gain.exponentialRampToValueAtTime(0.01, now + 1.0);
    
    buzzOsc.connect(buzzGain);
    buzzGain.connect(this.analyser!);
    
    buzzOsc.start(now);
    lfo.start(now);
    buzzOsc.stop(now + 3.0);
    lfo.stop(now + 3.0);
    
    // Dodatkowe trzaski jak w zepsutej jarzeniówce - losowa liczba
    const crackleCount = 5 + Math.floor(Math.random() * 6);
    setTimeout(() => {
      for (let i = 0; i < crackleCount; i++) {
        const crackleOsc = this.ctx!.createOscillator();
        const crackleGain = this.ctx!.createGain();
        crackleOsc.type = 'square';
        crackleOsc.frequency.setValueAtTime(600 + Math.random() * 800, this.ctx!.currentTime);
        crackleGain.gain.setValueAtTime(0.02 + Math.random() * 0.02, this.ctx!.currentTime);
        crackleGain.gain.exponentialRampToValueAtTime(0.001, this.ctx!.currentTime + 0.15);
        crackleOsc.connect(crackleGain);
        crackleGain.connect(this.analyser!);
        crackleOsc.start();
        crackleOsc.stop(this.ctx!.currentTime + 0.15);
      }
    }, 200 + Math.random() * 200);
  }
}

export const audioService = new AudioService();
