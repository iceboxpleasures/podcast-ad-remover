import Anthropic from '@anthropic-ai/sdk';
import { AdSegment, TranscriptSegment } from '../types';

const SYSTEM_PROMPT = `You are an expert podcast ad detector. Analyze podcast transcripts and identify advertisement segments. Ads include sponsored messages, "brought to you by", promo codes, discount offers, host-read ads, phrases like "this episode is sponsored by", "use code [X]", "go to [URL]". Return a JSON array of ad segments with: startTime (seconds), endTime (seconds), confidence (0-1), reason (string). Return ONLY the raw JSON array, no markdown.`;

export async function detectAdsWithClaude(segments: TranscriptSegment[], episodeTitle: string): Promise<AdSegment[]> {
  if (segments.length === 0) return [];
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '';
  if (!apiKey) throw new Error('Missing Anthropic API key.');
  const client = new Anthropic({ apiKey });
  const transcriptText = segments.map(s => `[${fmt(s.startTime)}-${fmt(s.endTime)}] ${s.text}`).join('\n');
  const response = await client.messages.create({
    model: 'claude-sonnet-4-6', max_tokens: 1024,
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: `Episode: "${episodeTitle}"\n\nTranscript:\n${transcriptText}\n\nIdentify all advertisement segments.` }],
  });
  const text = response.content.filter(b => b.type === 'text').map(b => (b as any).text).join('');
  try {
    return (JSON.parse(text) as any[]).map(s => ({ startTime: s.startTime, endTime: s.endTime, confidence: Math.min(1, Math.max(0, s.confidence)), method: 'ai' as const, reason: s.reason }));
  } catch { return []; }
}

function fmt(s: number) { return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`; }
