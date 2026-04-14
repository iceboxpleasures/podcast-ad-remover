export interface Podcast { id: number; title: string; url: string; description: string; author: string; image: string; link: string; episodeCount: number; categories?: Record<string, string>; }
export interface Episode { id: number; podcastId: number; title: string; description: string; datePublished: number; duration: number; enclosureUrl: string; enclosureType: string; image: string; feedImage: string; transcriptUrl?: string; chaptersUrl?: string; link: string; }
export interface TranscriptSegment { startTime: number; endTime: number; text: string; speaker?: string; }
export interface Transcript { episodeId: number; segments: TranscriptSegment[]; fullText: string; }
export type DetectionMethod = 'keyword' | 'ai' | 'both';
export interface AdSegment { startTime: number; endTime: number; confidence: number; method: DetectionMethod; reason: string; }
export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'buffering' | 'error';
export type RootStackParamList = { Home: undefined; Podcast: { podcast: Podcast }; Player: { episode: Episode; podcast: Podcast }; };
export interface PodcastIndexSearchResponse { status: string; feeds: PodcastIndexFeed[]; count: number; }
export interface PodcastIndexFeed { id: number; title: string; url: string; description: string; author: string; image: string; link: string; episodeCount: number; categories?: Record<string, string>; }
export interface PodcastIndexEpisodesResponse { status: string; items: PodcastIndexItem[]; count: number; description: string; }
export interface PodcastIndexItem { id: number; feedId: number; title: string; description: string; datePublished: number; duration: number; enclosureUrl: string; enclosureType: string; image: string; feedImage: string; transcripts?: Array<{ url: string; type: string }>; chaptersUrl?: string; link: string; }
