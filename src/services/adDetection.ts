import { detectAdsWithClaude } from '../api/claudeAI';
import { AdSegment, Transcript } from '../types';
import { chunkTranscript } from './transcriptService';

const AD_PHRASES = [/\bsponsored\s+by\b/i, /\bbrought\s+to\s+you\s+by\b/i, /\bthis\s+(episode|podcast|show)\s+is\s+sponsored\b/i, /\bword\s+from\s+our\s+sponsor\b/i, /\buse\s+(code|promo\s+code)\b/i, /\bpromo\s+code\b/i, /\bdiscount\s+code\b/i, /\blimited\s+time\s+offer\b/i, /\bfree\s+trial\b/i, /\baffiliate\b/i, /\band\s+now\s+back\s+to\b/i, /\bbefore\s+we\s+(continue|get\s+back)\b/i, /\btake\s+a\s+(quick|short)\s+break\b/i];

function merge(segs: AdSegment[]): AdSegment[] {
  if (!segs.length) return [];
  const sorted = [...segs].sort((a,b) => a.startTime-b.startTime);
  const out = [{ ...sorted[0] }];
  for (let i=1; i<sorted.length; i++) {
    const last = out[out.length-1], cur = sorted[i];
    if (cur.startTime <= last.endTime+5) { last.endTime=Math.max(last.endTime,cur.endTime); last.confidence=Math.max(last.confidence,cur.confidence); if (cur.method!==last.method) last.method='both'; }
    else out.push({ ...cur });
  }
  return out;
}

export async function detectAds(transcript: Transcript, title: string, opts: { useKeywords?: boolean; useAI?: boolean; confidenceThreshold?: number } = {}): Promise<AdSegment[]> {
  const { useKeywords=true, useAI=true, confidenceThreshold=0.5 } = opts;
  const results: AdSegment[] = [];
  if (useKeywords) {
    for (const seg of transcript.segments) {
      const m = AD_PHRASES.find(re => re.test(seg.text));
      if (m) results.push({ startTime: Math.max(0,seg.startTime-30), endTime: seg.endTime+30, confidence: 0.7, method: 'keyword', reason: `Matched: "${m.source}"` });
    }
  }
  if (useAI) {
    try { const hits = (await Promise.all(chunkTranscript(transcript.segments).map(c => detectAdsWithClaude(c, title)))).flat(); results.push(...hits); }
    catch (e) { console.warn('[AdDetection] AI scan failed:', e); }
  }
  return merge(results).filter(s => s.confidence >= confidenceThreshold);
}

export function getActiveAdSegment(posSecs: number, segs: AdSegment[]): AdSegment | null { return segs.find(s => posSecs >= s.startTime && posSecs < s.endTime) ?? null; }
