export const MAX_TIME = 359999999;
export function parseTime(value) {
  const m = /^(?:(\d{2}):)?(\d{2}):(\d{2})[,.](\d{3})$/.exec(value.trim());
  if (!m) throw new Error('Invalid timestamp');
  const h = Number(m[1] || 0), min = Number(m[2]), sec = Number(m[3]);
  if (min > 59 || sec > 59) throw new Error('Invalid timestamp component');
  const n = ((h * 60 + min) * 60 + sec) * 1000 + Number(m[4]);
  if (n > MAX_TIME) throw new Error('Timestamp out of range');
  return n;
}
export function formatTime(ms, vtt = false) {
  ms = Math.max(0, Math.min(MAX_TIME, Math.round(ms)));
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}${vtt ? '.' : ','}${String(ms % 1000).padStart(3,'0')}`;
}
export function parseSubtitles(input) {
  let text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const vtt = /^WEBVTT(?:[ \t].*)?(?:\n|$)/.test(text);
  if (vtt) text = text.replace(/^WEBVTT[^\n]*(?:\n|$)/, '').replace(/^\n+/, '');
  const cues = [], errors = [];
  for (const block of text.split(/\n[ \t]*\n/).filter(x => x.trim())) {
    if (vtt && /^(NOTE|STYLE|REGION)(?:\s|$)/.test(block)) { errors.push({block, error:'Unsupported WebVTT metadata block'}); continue; }
    const lines = block.split('\n'); let i = lines.findIndex(line => line.includes('-->'));
    try {
      if (i < 0 || i > 1) throw new Error('Missing timing line');
      const match = /^(\S+)\s+-->\s+(\S+)(?:\s+.*)?$/.exec(lines[i].trim());
      if (!match) throw new Error('Invalid timing line');
      const startMs = parseTime(match[1]), endMs = parseTime(match[2]);
      if (startMs >= endMs) throw new Error('End must be after start');
      const caption = lines.slice(i + 1).join('\n');
      if (!caption.trim()) throw new Error('Empty caption');
      cues.push({id: crypto.randomUUID(), startMs, endMs, text: caption});
    } catch (e) { errors.push({block, error:e.message}); }
  }
  return {cues, errors, vtt};
}
export function exportSubtitles(cues, vtt = false) {
  const sorted = [...cues].sort((a,b) => a.startMs-b.startMs);
  return (vtt ? 'WEBVTT\r\n\r\n' : '') + sorted.map((c,i) => `${vtt ? '' : `${i+1}\r\n`}${formatTime(c.startMs,vtt)} --> ${formatTime(c.endMs,vtt)}\r\n${c.text.replace(/\r?\n/g,'\r\n')}\r\n\r\n`).join('');
}
