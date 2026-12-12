import { makeDemo, renderMix, wavFile } from './mixup-audio.js';

const find = (selector) => document.querySelector(selector);
const form = find('#mix-form');
const audio = find('#mix-audio');
const turntable = find('#mix-turntable');
const status = find('#mix-status');
const download = find('#mix-download');
const exportMP3 = find('#mix-export-mp3');
const saveMP3 = find('#mix-save-mp3');
const api = '/.netlify/functions/mixup-ai';
const fields = form.elements;
let outputUrl;
let mp3Url;
let currentBuffer;
let encoder;
let coverUrls = [];
let busy = false;

function localFiles() {
  return [fields.trackA.files[0], fields.trackB.files[0]];
}

function getTitle() {
  return fields.title.value.trim() || 'Two tracks, one record';
}

function basename(name) {
  return name.replace(/\.[^.]+$/, '');
}

function setStatus(message) {
  status.textContent = message;
}

function setBusy(value) {
  busy = value;
  form.setAttribute('aria-busy', String(value));
  form.querySelectorAll('button').forEach((button) => { button.disabled = value; });
}

async function updateCover() {
  const covers = [fields.artA.files[0], fields.artB.files[0]];
  const choices = await Promise.all(covers.map(async (file) => {
    if (!file || file.size > 12 * 1024 * 1024 || !/image\/(jpeg|png|webp|avif)/.test(file.type)) return null;
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 32;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(bitmap, 0, 0, 32, 32);
      bitmap.close();
      const { data } = context.getImageData(0, 0, 32, 32);
      const bins = new Map();
      for (let i = 0; i < data.length; i += 4) {
        const [r, g, b, opacity] = data.subarray(i, i + 4);
        if (opacity < 150) continue;
        const key = [r, g, b].map((value) => Math.round(value / 40) * 40).join(' ');
        const saturation = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
        bins.set(key, (bins.get(key) ?? 0) + .35 + saturation);
      }
      const color = [...bins.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      return { url: URL.createObjectURL(file), color };
    } catch {
      return null;
    }
  }));

  coverUrls.forEach((url) => URL.revokeObjectURL(url));
  coverUrls = choices.flatMap((choice) => choice ? [choice.url] : []);
  choices.forEach((choice, index) => {
    const side = index === 0 ? 'a' : 'b';
    turntable.style.setProperty('--art-' + side, choice ? 'url("' + choice.url + '")' : 'none');
    if (choice?.color) turntable.style.setProperty('--side-' + side, 'rgb(' + choice.color + ')');
    else turntable.style.removeProperty('--side-' + side);
  });
}

function showRecord(source, title, tracks, extension) {
  audio.pause();
  encoder?.terminate();
  encoder = undefined;
  if (mp3Url) URL.revokeObjectURL(mp3Url);
  mp3Url = undefined;
  saveMP3.hidden = true;
  saveMP3.removeAttribute('href');
  exportMP3.disabled = false;
  currentBuffer = undefined;
  exportMP3.hidden = true;
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputUrl = source instanceof Blob ? URL.createObjectURL(source) : undefined;
  const url = outputUrl || source;
  audio.src = url;
  audio.hidden = false;
  find('#record-title').textContent = title;
  find('#sleeve-title').textContent = title;
  find('#mix-tracklist').textContent = tracks.join('  ×  ');
  download.href = url;
  download.download = (title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'Mixup') + '.' + extension;
  find('#mix-export').hidden = false;
}

async function blendLocal(demo = false) {
  if (busy) return;
  const files = localFiles();
  if (!demo && files.some((file) => !file)) {
    setStatus('Choose two audio files, or try the demo tracks.');
    return;
  }
  if (!demo && files.some((file) => file.size > 40 * 1024 * 1024)) {
    setStatus('Choose files no larger than 40 MB each.');
    return;
  }
  setBusy(true);
  setStatus('Matching the beats and pressing your record…');
  const title = demo && !fields.title.value.trim() ? 'After Hours' : getTitle();
  const tracks = demo ? ['Warm Drums', 'Late Keys'] : files.map((file) => basename(file.name));
  const tempos = demo ? [112, 104] : [Number(fields.bpmA.value), Number(fields.bpmB.value)];
  const balance = Number(fields.balance.value) / 100;
  let context;
  try {
    context = new AudioContext({ sampleRate: 44100 });
    const buffers = demo ? [0, 1].map((side) => makeDemo(context, side)) : await Promise.all(
      files.map(async (file) => context.decodeAudioData(await file.arrayBuffer()))
    );
    if (buffers.some((buffer) => buffer.duration < 0.5)) throw new Error('short');
    const { buffer, tempos: detected } = await renderMix(buffers, tempos, balance);
    await updateCover();
    showRecord(wavFile(buffer), title, tracks, 'wav');
    currentBuffer = buffer;
    exportMP3.hidden = false;
    setStatus('Record ready. Beat-matched at ' + detected[0] + ' BPM. Local previews are up to 90 seconds.');
  } catch (error) {
    setStatus(error.message === 'short' ? 'Try audio clips that are at least half a second long.' : 'I couldn’t read or blend these files. Try MP3 or WAV.');
  } finally {
    if (context) await context.close().catch(() => {});
    setBusy(false);
  }
}

async function requestAI(body, code) {
  const response = await fetch(api, { method: 'POST', body, headers: { 'X-Mixup-Code': code } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || 'The AI service is unavailable right now.');
  return result;
}

async function blendAI() {
  if (busy) return;
  const files = localFiles();
  const code = fields.aiCode.value;
  const title = getTitle();
  const style = fields.aiStyle.value.trim() || 'A cohesive blend with clean transitions and a steady beat';
  if (files.some((file) => !file || file.size > 4 * 1024 * 1024) || !code) {
    setStatus('AI blending needs two audio files under 4 MB each and the studio access code.');
    return;
  }
  setBusy(true);
  setStatus('Uploading the tracks to Kie AI…');
  try {
    const urls = await Promise.all(files.map(async (file) => {
      const payload = new FormData();
      payload.set('action', 'upload');
      payload.set('file', file);
      return (await requestAI(payload, code)).url;
    }));
    const payload = new FormData();
    payload.set('action', 'start');
    payload.set('urls', JSON.stringify(urls));
    payload.set('title', title);
    payload.set('style', style);
    const { taskId } = await requestAI(payload, code);
    setStatus('Kie AI is blending your mix. This can take a few minutes.');
    const poll = new FormData();
    poll.set('action', 'status');
    poll.set('taskId', taskId);
    for (let attempt = 0; attempt < 48; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, Math.min(4000 + attempt * 500, 12000)));
      const result = await requestAI(poll, code);
      if (!result.url) continue;
      await updateCover();
      let source = result.url;
      try {
        const file = await fetch(result.url);
        if (file.ok) source = await file.blob();
      } catch { /* The provider link still supports playback and opening the audio file. */ }
      showRecord(source, title, files.map((file) => basename(file.name)), result.extension);
      setStatus('Your AI blend is ready.');
      return;
    }
    setStatus('The AI blend is taking longer than expected. You can still blend locally.');
  } catch (error) {
    setStatus(error.message || 'The AI service is unavailable right now.');
  } finally {
    setBusy(false);
  }
}

exportMP3.addEventListener('click', () => {
  if (!currentBuffer || encoder) return;
  exportMP3.disabled = true;
  setStatus('Encoding your MP3…');
  const worker = new Worker('./mixup-mp3.js', { type: 'module' });
  encoder = worker;
  const channels = Array.from({ length: currentBuffer.numberOfChannels }, (_, index) =>
    currentBuffer.getChannelData(index).slice()
  );
  function finish(message) {
    worker.terminate();
    encoder = undefined;
    exportMP3.disabled = false;
    setStatus(message);
  }
  worker.onmessage = ({ data }) => {
    if (!data.file) {
      finish(data.error);
      return;
    }
    if (mp3Url) URL.revokeObjectURL(mp3Url);
    mp3Url = URL.createObjectURL(data.file);
    saveMP3.href = mp3Url;
    saveMP3.download = download.download.replace(/\.wav$/, '.mp3');
    saveMP3.hidden = false;
    finish('MP3 ready to download.');
    saveMP3.focus();
  };
  worker.onerror = () => finish('MP3 export failed. The WAV is still available.');
  worker.postMessage({ channels, sampleRate: currentBuffer.sampleRate }, channels.map((channel) => channel.buffer));
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  void blendLocal();
});
find('#mix-demo').addEventListener('click', () => { void blendLocal(true); });
find('#mix-ai').addEventListener('click', () => { void blendAI(); });
['play', 'pause', 'ended', 'error'].forEach((event) => audio.addEventListener(event, () => {
  turntable.classList.toggle('is-playing', !audio.paused && !audio.ended && !audio.error);
}));
fetch(api, { headers: { Accept: 'application/json' } })
  .then((response) => response.ok ? response.json() : null)
  .then((option) => { if (option?.enabled) find('#mix-ai-options').hidden = false; })
  .catch(() => {});
