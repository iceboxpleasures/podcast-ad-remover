import { Transcript, TranscriptSegment } from '../types';

function parseVTT(vtt: string, episodeId: number): Transcript {
  const segments: TranscriptSegment[] = [];
  for (const block of vtt.split(/\n\n+/).filter(Boolean)) {
    const lines = block.trim().split('\n');
    const timeLine = lines.find(l => l.includes('-->'));
    if (!timeLine) continue;
    const [s, e] = timeLine.split('-->').map(x => x.trim());
    const text = lines.filter(l => !l.includes('-->') && !/^\d+$/.test(l.trim()) && l !== 'WEBVTT').join(' ').replace(/<[^>]+>/g, '').trim();
    if (!text) continue;
    segments.push({ startTime: toSec(s), endTime: toSec(e), text });
  }
  return { episodeId, segments, fullText: segments.map(s => s.text).join(' ') };
}

function parseSRT(srt: string, episodeId: number): Transcript {
  const segments: TranscriptSegment[] = [];
  for (const block of srt.split(/\n\n+/).filter(Boolean)) {
    const lines = block.trim().split('\n');
    const timeLine = lines.find(l => l.includes('-->'));
    if (!timeLine) continue;
    const [s, e] = timeLine.split('-->').map(x => x.trim().replace(',', '.'));
    const text = lines.filter(l => !l.includes('-->') && !/^\d+$/.test(l.trim())).join(' ').trim();
    if (!text) continue;
    segments.push({ startTime: toSec(s), endTime: toSec(e), text });
  }
  return { episodeId, segments, fullText: segments.map(s => s.text).join(' ') };
}

function toSec(t: string): number {
  const p = t.split(':').map(parseFloat);
  return p.length === 3 ? p[0]*3600+p[1]*60+p[2] : p.length === 2 ? p[0]*60+p[1] : p[0];
}

export async function fetchTranscript(url: string, episodeId: number, duration: number): Promise<Transcript | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') ?? '';
    if (ct.includes('application/json') || url.toLowerCase().endsWith('.json')) {
      const json = await res.json();
      const segments = json.segments.filter((s: any) => s.body?.trim()).map((s: any, i: number) => ({ startTime: s.startTime ?? i, endTime: s.endTime ?? (s.startTime ?? i)+5, text: s.body.trim(), speaker: s.speaker }));
      return { episodeId, segments, fullText: segments.map((s: any) => s.text).join(' ') };
    }
    const text = await res.text();
    if (ct.includes('text/vtt') || url.toLowerCase().endsWith('.vtt')) return parseVTT(text, episodeId);
    if (url.toLowerCase().endsWith('.srt')) return parseSRT(text, episodeId);
    if (text.trim()) return { episodeId, segments: [{ startTime: 0, endTime: duration, text: text.trim() }], fullText: text.trim() };
    return null;
  } catch { return null; }
}

export function chunkTranscript(segments: TranscriptSegment[], max = 30000): TranscriptSegment[][] {
  const chunks: TranscriptSegment[][] = []; let cur: TranscriptSegment[] = []; let n = 0;
  for (const s of segments) { if (n+s.text.length > max && cur.length) { chunks.push(cur); cur=[]; n=0; } cur.push(s); n+=s.text.length; }
  if (cur.length) chunks.push(cur);
  return chunks;
}
