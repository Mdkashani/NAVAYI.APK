import { useSyncExternalStore } from "react";
import { audioEngine } from "./audio-engine";
import type { AudioTrack, RepeatMode } from "./audio-engine-core";
export type NowPlaying = { id: string; title: string; subtitle: string };
export type PlayerState = { current: NowPlaying | null; playing: boolean; currentTime: number; duration: number; volume: number; repeat: RepeatMode; status: string; error: string | null; queueCount: number };
export function getPlayerState(): PlayerState {
  const snapshot = audioEngine.getSnapshot();
  const track = snapshot.queue[snapshot.currentIndex];
  return { current: track ? { id: track.id, title: track.title, subtitle: track.artist ?? track.albumTitle ?? "" } : null,
    playing: snapshot.playing, currentTime: snapshot.currentTime, duration: snapshot.duration, volume: snapshot.volume,
    repeat: snapshot.repeat, status: snapshot.status, error: snapshot.error, queueCount: snapshot.queue.length };
}
export function usePlayerState(): PlayerState { return useSyncExternalStore(audioEngine.subscribe, getPlayerState, getPlayerState); }
export function startPlayback(track: AudioTrack): Promise<void> { return audioEngine.setQueue([track], true); }
export function setPlaying(playing: boolean): void { if (playing) void audioEngine.play(); else audioEngine.pause(); }
export function togglePlaying(): void { void audioEngine.toggle(); }
export function skipToNext(): void { audioEngine.next(); }
export function skipToPrevious(): void { audioEngine.previous(); }
export function stopPlayback(): void { audioEngine.clear(); }
export function setPlayerRepeat(mode: RepeatMode): void { audioEngine.setRepeat(mode); }
export function setPlayerVolume(volume: number): void { audioEngine.setVolume(volume); }
export function seekPlayer(seconds: number): Promise<void> { return audioEngine.seekTo(seconds); }
export function resetPlayerForTests(): void { audioEngine.clear(); }
