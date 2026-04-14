import { Audio, AVPlaybackStatus } from 'expo-av';
import { create } from 'zustand';
import { getActiveAdSegment } from '../services/adDetection';
import { AdSegment, Episode, PlaybackStatus, Podcast, Transcript } from '../types';

interface PlayerStore {
  episode: Episode | null; podcast: Podcast | null; status: PlaybackStatus; positionMs: number; durationMs: number; adSegments: AdSegment[]; transcript: Transcript | null; adSkipEnabled: boolean; currentAdSegment: AdSegment | null; isAnalyzing: boolean;
  loadEpisode: (e: Episode, p: Podcast) => Promise<void>; play: () => Promise<void>; pause: () => Promise<void>; seekTo: (ms: number) => Promise<void>; skipAd: () => Promise<void>; setAdSegments: (s: AdSegment[]) => void; setTranscript: (t: Transcript | null) => void; setAdSkipEnabled: (v: boolean) => void; setIsAnalyzing: (v: boolean) => void; unload: () => Promise<void>;
}

let _sound: Audio.Sound | null = null;
let _poll: ReturnType<typeof setInterval> | null = null;
const stopPoll = () => { if (_poll) { clearInterval(_poll); _poll = null; } };

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  episode: null, podcast: null, status: 'idle', positionMs: 0, durationMs: 0, adSegments: [], transcript: null, adSkipEnabled: true, currentAdSegment: null, isAnalyzing: false,
  loadEpisode: async (episode, podcast) => {
    await get().unload();
    set({ episode, podcast, status: 'loading', positionMs: 0, durationMs: 0, adSegments: [], transcript: null, currentAdSegment: null });
    await Audio.setAudioModeAsync({ staysActiveInBackground: true, playsInSilentModeIOS: true });
    const { sound } = await Audio.Sound.createAsync({ uri: episode.enclosureUrl }, { shouldPlay: false }, (s: AVPlaybackStatus) => {
      if (!s.isLoaded) { if (s.error) set({ status: 'error' }); return; }
      set({ positionMs: s.positionMillis??0, durationMs: s.durationMillis??0 });
      if (s.isPlaying) set({ status: 'playing' }); else if (s.isBuffering) set({ status: 'buffering' }); else if (s.didJustFinish) { set({ status: 'idle', positionMs: 0 }); stopPoll(); }
    });
    _sound = sound; set({ status: 'paused' });
  },
  play: async () => {
    if (!_sound) return; await _sound.playAsync(); set({ status: 'playing' }); stopPoll();
    _poll = setInterval(() => { const { positionMs, adSegments, adSkipEnabled } = get(); const pos = positionMs/1000; const active = getActiveAdSegment(pos, adSegments); set({ currentAdSegment: active }); if (adSkipEnabled && active) get().skipAd(); }, 500);
  },
  pause: async () => { if (!_sound) return; await _sound.pauseAsync(); stopPoll(); set({ status: 'paused', currentAdSegment: null }); },
  seekTo: async (ms) => { if (!_sound) return; await _sound.setPositionAsync(ms); set({ positionMs: ms }); },
  skipAd: async () => { const { adSegments, positionMs } = get(); const active = getActiveAdSegment(positionMs/1000, adSegments); if (!active || !_sound) return; const ms = (active.endTime+0.5)*1000; await _sound.setPositionAsync(ms); set({ positionMs: ms, currentAdSegment: null }); },
  setAdSegments: s => set({ adSegments: s }), setTranscript: t => set({ transcript: t }), setAdSkipEnabled: v => set({ adSkipEnabled: v }), setIsAnalyzing: v => set({ isAnalyzing: v }),
  unload: async () => { stopPoll(); if (_sound) { await _sound.unloadAsync(); _sound = null; } set({ episode: null, podcast: null, status: 'idle', positionMs: 0, durationMs: 0, adSegments: [], transcript: null, currentAdSegment: null, isAnalyzing: false }); },
}));
