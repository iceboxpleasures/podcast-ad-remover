import * as Crypto from 'expo-crypto';
import { Episode, Podcast, PodcastIndexEpisodesResponse, PodcastIndexFeed, PodcastIndexItem, PodcastIndexSearchResponse } from '../types';

const BASE_URL = 'https://api.podcastindex.org/api/1.0';

function getApiCredentials() {
  const apiKey = process.env.EXPO_PUBLIC_PODCAST_INDEX_API_KEY ?? '';
  const apiSecret = process.env.EXPO_PUBLIC_PODCAST_INDEX_API_SECRET ?? '';
  if (!apiKey || !apiSecret) throw new Error('Missing Podcast Index API credentials.');
  return { apiKey, apiSecret };
}

async function buildHeaders(): Promise<Record<string, string>> {
  const { apiKey, apiSecret } = getApiCredentials();
  const unixTime = Math.floor(Date.now() / 1000).toString();
  const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA1, apiKey + apiSecret + unixTime);
  return { 'X-Auth-Key': apiKey, 'X-Auth-Date': unixTime, Authorization: digest, 'User-Agent': 'PodcastAdRemover/1.0', 'Content-Type': 'application/json' };
}

async function apiFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const headers = await buildHeaders();
  const query = new URLSearchParams({ ...params, max: params.max ?? '20' }).toString();
  const res = await fetch(`${BASE_URL}${path}?${query}`, { headers });
  if (!res.ok) throw new Error(`Podcast Index API error: ${res.status}`);
  return res.json() as Promise<T>;
}

function mapFeed(feed: PodcastIndexFeed): Podcast { return { id: feed.id, title: feed.title, url: feed.url, description: feed.description, author: feed.author, image: feed.image, link: feed.link, episodeCount: feed.episodeCount, categories: feed.categories }; }

function mapItem(item: PodcastIndexItem): Episode {
  const transcript = item.transcripts?.find(t => t.type === 'application/json' || t.type === 'text/vtt' || t.type === 'text/srt');
  return { id: item.id, podcastId: item.feedId, title: item.title, description: item.description, datePublished: item.datePublished, duration: item.duration, enclosureUrl: item.enclosureUrl, enclosureType: item.enclosureType, image: item.image || item.feedImage, feedImage: item.feedImage, transcriptUrl: transcript?.url, chaptersUrl: item.chaptersUrl, link: item.link };
}

export async function searchPodcasts(query: string, max = 20): Promise<Podcast[]> { const data = await apiFetch<PodcastIndexSearchResponse>('/search/byterm', { q: query, max: String(max) }); return (data.feeds ?? []).map(mapFeed); }
export async function getEpisodes(feedId: number, max = 30): Promise<Episode[]> { const data = await apiFetch<PodcastIndexEpisodesResponse>('/episodes/byfeedid', { id: String(feedId), max: String(max) }); return (data.items ?? []).map(mapItem); }
export async function getTrendingPodcasts(max = 20): Promise<Podcast[]> { const data = await apiFetch<{ status: string; feeds: PodcastIndexFeed[] }>('/podcasts/trending', { max: String(max), lang: 'en' }); return (data.feeds ?? []).map(mapFeed); }
