import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

const uploadEndpoint = 'https://kieai.redpandaai.co/api/file-stream-upload';
const jobsEndpoint = 'https://api.kie.ai/api/v1/jobs/';
const maxFile = 4 * 1024 * 1024;
const audioExtension = /\.(mp3|wav|m4a|aac|flac|ogg|opus|aiff?)$/i;
const allowed = /^audio\//i;
const respond = (data, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
});
const hash = (text) => createHash('sha256').update(text).digest();
const compare = (a, b) => timingSafeEqual(hash(a), hash(b));

function seal(value, purpose, key) {
  const body = Buffer.from(JSON.stringify({ value, purpose, expires: Date.now() + 3600000 })).toString('base64url');
  return body + '.' + createHmac('sha256', key).update(body).digest('base64url');
}

function unseal(token, purpose, key) {
  const [body, signature] = String(token ?? '').split('.');
  if (!body || !signature || !compare(signature, createHmac('sha256', key).update(body).digest('base64url'))) {
    throw new Error('The AI session expired. Send the tracks again.');
  }
  const data = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (data.purpose !== purpose || data.expires < Date.now()) throw new Error('The AI session expired. Send the tracks again.');
  return data.value;
}

function secureURL(value) {
  try { return new URL(value).protocol === 'https:' ? value : null; } catch { return null; }
}

async function provider(endpoint, key, options = {}) {
  const response = await fetch(endpoint, {
    ...options,
    headers: { ...options.headers, Authorization: 'Bearer ' + key },
    signal: AbortSignal.timeout(18000),
    redirect: 'error'
  });
  const result = await response.json();
  if (!response.ok || result.code !== 200) throw new Error('Kie AI couldn’t process this request. Check available credits or try blending locally.');
  return result.data;
}

export default async function handler(request) {
  const key = process.env.KIE_API_KEY;
  const accessCode = process.env.MIXUP_ACCESS_CODE;
  if (request.method === 'GET') return respond({ enabled: Boolean(key && accessCode) });
  if (request.method !== 'POST') return respond({ message: 'Method unavailable.' }, 405);
  if (!key || !accessCode) return respond({ message: 'AI blending is unavailable on this deployment.' }, 503);
  if (!compare(request.headers.get('X-Mixup-Code') ?? '', accessCode)) return respond({ message: 'The studio access code is incorrect.' }, 403);
  if (Number(request.headers.get('Content-Length')) > maxFile + 16384) return respond({ message: 'Choose audio files under 4 MB each.' }, 413);

  try {
    const fields = await request.formData();
    const action = fields.get('action');
    if (action === 'upload') {
      const file = fields.get('file');
      if (!(file instanceof Blob) || !file.size || file.size > maxFile || !audioExtension.test(file.name || '') ||
          (file.type && file.type !== 'application/octet-stream' && !allowed.test(file.type))) {
        return respond({ message: 'Choose a supported audio file under 4 MB.' }, 400);
      }
      const upload = new FormData();
      const extension = file.name.match(audioExtension)[0].toLowerCase();
      upload.set('file', file, randomUUID() + extension);
      upload.set('uploadPath', 'mixup/audio');
      const data = await provider(uploadEndpoint, key, { method: 'POST', body: upload });
      const url = secureURL(data?.downloadUrl);
      if (!url) throw new Error('Kie AI didn’t return an audio upload link.');
      return respond({ url: seal(url, 'upload', key) });
    }
    if (action === 'start') {
      const tokens = JSON.parse(String(fields.get('urls') ?? '[]'));
      if (!Array.isArray(tokens) || tokens.length !== 2) return respond({ message: 'Upload two tracks to start.' }, 400);
      const title = String(fields.get('title') ?? '').trim().slice(0, 100);
      const style = String(fields.get('style') ?? '').trim().slice(0, 1000);
      if (!title || !style) return respond({ message: 'Provide a record title and style.' }, 400);
      const input = { upload_url_list: tokens.map((token) => unseal(token, 'upload', key)), model: 'V6', title, style, duration: 45 };
      const data = await provider(jobsEndpoint + 'createTask', key, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'ai-music-api/mashup', input })
      });
      if (!data?.taskId) throw new Error('Kie AI didn’t return a blend job.');
      return respond({ taskId: seal(data.taskId, 'task', key) });
    }
    if (action === 'status') {
      const taskId = unseal(fields.get('taskId'), 'task', key);
      const data = await provider(jobsEndpoint + 'recordInfo?taskId=' + encodeURIComponent(taskId), key);
      if (data.state === 'fail') throw new Error('Kie AI couldn’t finish this blend. You can still blend locally.');
      if (data.state !== 'success') return respond({ state: data.state });
      const result = typeof data.resultJson === 'string' ? JSON.parse(data.resultJson) : data.resultJson;
      const audio = result?.resultObject?.data ?? result?.data ?? result?.sunoData;
      const candidate = audio?.[0]?.audio_url ?? audio?.[0]?.audioUrl ?? result?.resultUrls?.[0];
      const url = secureURL(candidate);
      if (!url) throw new Error('The completed blend didn’t include an audio file.');
      const extension = new URL(url).pathname.match(audioExtension)?.[1]?.toLowerCase() || 'mp3';
      return respond({ url, extension });
    }
    return respond({ message: 'Unknown AI action.' }, 400);
  } catch (error) {
    const message = /^(Kie AI|The AI session|The completed blend)/.test(error.message) ?
      error.message : 'The AI service is unavailable right now. Try blending locally.';
    return respond({ message }, 502);
  }
}
