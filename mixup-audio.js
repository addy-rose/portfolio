const SAMPLE_RATE = 44100;
const MAX_LENGTH = 90;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

export function analyzeTempo(buffer) {
  const data = buffer.getChannelData(0);
  const rate = buffer.sampleRate;
  const window = Math.round(rate / 100);
  const size = Math.floor(Math.min(data.length, rate * 36) / window);
  const onsets = new Float32Array(size);
  let previous = 0;
  let low = 0;
  for (let frame = 0; frame < size; frame++) {
    let energy = 0;
    for (let i = frame * window; i < (frame + 1) * window; i += 4) {
      low += 0.07 * (data[i] - low);
      energy += low * low;
    }
    const level = Math.log1p(36 * Math.sqrt(energy / (window / 4)));
    onsets[frame] = Math.max(0, level - previous);
    previous = level;
  }
  let best = { bpm: 120, lag: 50, score: 0 };
  for (let lag = 32; lag <= 95; lag++) {
    let sum = 0;
    for (let i = lag; i < size; i++) sum += onsets[i] * onsets[i - lag];
    const bpm = 6000 / lag;
    const score = sum / Math.max(1, size - lag) * (bpm >= 80 && bpm <= 150 ? 1.07 : 1);
    if (score > best.score) best = { bpm: Math.round(bpm), lag, score };
  }
  let offset = 0;
  let strongest = 0;
  const horizon = Math.min(size, best.lag * 3);
  for (let i = 0; i < horizon; i++) {
    if (onsets[i] > strongest) {
      strongest = onsets[i];
      offset = i * window / rate;
    }
  }
  return { bpm: best.bpm, offset };
}

function trimmedRate(target, original) {
  const nearest = [original / 2, original, original * 2]
    .sort((a, b) => Math.abs(Math.log(target / a)) - Math.abs(Math.log(target / b)))[0];
  return clamp(target / nearest, 0.65, 1.45);
}

export async function renderMix(buffers, manualTempos, balance) {
  const analyses = buffers.map(analyzeTempo);
  const tempos = analyses.map((entry, i) => manualTempos[i] || entry.bpm);
  const rates = [1, trimmedRate(tempos[0], tempos[1])];
  const durations = buffers.map((buffer, i) => (buffer.duration - analyses[i].offset) / rates[i]);
  const duration = Math.min(MAX_LENGTH, Math.max(...durations));
  const offline = new OfflineAudioContext(2, Math.ceil(duration * SAMPLE_RATE), SAMPLE_RATE);
  const limiter = offline.createDynamicsCompressor();
  limiter.threshold.value = -9;
  limiter.ratio.value = 10;
  limiter.connect(offline.destination);
  const weights = [Math.cos(balance * Math.PI / 2), Math.sin(balance * Math.PI / 2)];

  buffers.forEach((buffer, i) => {
    const gain = offline.createGain();
    const end = Math.min(duration, durations[i]);
    const fade = Math.min(0.8, end / 5);
    gain.gain.setValueAtTime(0, 0);
    gain.gain.linearRampToValueAtTime(weights[i] * 0.76, Math.min(0.045, fade));
    gain.gain.setValueAtTime(weights[i] * 0.76, end - fade);
    gain.gain.linearRampToValueAtTime(0, end);
    gain.connect(limiter);
    const source = offline.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rates[i];
    source.connect(gain);
    source.start(0, analyses[i].offset);
    source.stop(end);
  });
  return { buffer: await offline.startRendering(), tempos };
}

export function makeDemo(context, side) {
  const tempo = side === 0 ? 112 : 104;
  const secondsPerBeat = 60 / tempo;
  const sampleRate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.floor(sampleRate * secondsPerBeat * 32), sampleRate);
  const samples = buffer.getChannelData(0);
  const notes = [130.81, 155.56, 196, 233.08];
  for (let i = 0; i < samples.length; i++) {
    const time = i / sampleRate;
    const beat = time / secondsPerBeat;
    const phase = (beat % 1) * secondsPerBeat;
    const frequency = notes[Math.floor(beat / (side === 0 ? 4 : 0.5)) % notes.length];
    const kick = Math.sin(2 * Math.PI * (46 * phase + 3 * (1 - Math.exp(-phase * 32)))) * Math.exp(-phase * 23);
    if (side === 0) {
      samples[i] = 0.47 * kick + 0.25 * Math.sin(2 * Math.PI * frequency * time / 2) * Math.exp(-phase * 6);
    } else {
      const notePhase = (beat % 0.5) * secondsPerBeat;
      const tune = Math.sin(2 * Math.PI * frequency * time * 2) + .27 * Math.sin(2 * Math.PI * frequency * time * 4);
      samples[i] = .29 * tune * Math.exp(-notePhase * 10) * Math.min(1, notePhase * 160) + .12 * kick;
    }
  }
  return buffer;
}

export function wavFile(buffer) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  const block = channels.length * 2;
  const size = buffer.length * block;
  const bytes = new ArrayBuffer(44 + size);
  const view = new DataView(bytes);
  const word = (offset, value) => [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
  word(0, 'RIFF');
  view.setUint32(4, size + 36, true);
  word(8, 'WAVE');
  word(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels.length, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * block, true);
  view.setUint16(32, block, true);
  view.setUint16(34, 16, true);
  word(36, 'data');
  view.setUint32(40, size, true);
  for (let frame = 0; frame < buffer.length; frame++) {
    channels.forEach((channel, index) => {
      const sample = clamp(channel[frame], -1, 1);
      view.setInt16(44 + frame * block + index * 2, sample < 0 ? sample * 32768 : sample * 32767, true);
    });
  }
  return new Blob([bytes], { type: 'audio/wav' });
}
