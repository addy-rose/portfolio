import { Mp3Encoder } from './assets/vendor/lamejs.mjs';

function pcm16(samples) {
  return Int16Array.from(samples, (sample) => {
    const peak = Math.min(1, Math.max(-1, sample));
    return peak * (peak < 0 ? 32768 : 32767);
  });
}

self.onmessage = ({ data: { channels, sampleRate } }) => {
  try {
    const [left, right] = channels.map(pcm16);
    const encoder = new Mp3Encoder(channels.length, sampleRate, 192);
    const chunks = [];
    for (let start = 0; start < left.length; start += 1152) {
      const chunk = encoder.encodeBuffer(left.subarray(start, start + 1152), right?.subarray(start, start + 1152));
      if (chunk.length) chunks.push(chunk);
    }
    chunks.push(encoder.flush());
    self.postMessage({ file: new Blob(chunks, { type: 'audio/mpeg' }) });
  } catch {
    self.postMessage({ error: 'I couldn’t encode this mix as MP3.' });
  }
};
