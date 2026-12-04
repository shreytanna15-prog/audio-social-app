import {
  setAudioModeAsync,
  setIsAudioActiveAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { useEffect } from 'react';

type Options = {
  audioUrl: string | null;
  previewStartMs: number;
  previewDurationMs: number;
  playing: boolean;
};

/**
 * Instagram-style snippet loop for catalog browse. Plays only
 * [previewStartMs, previewStartMs + previewDurationMs).
 */
export function useBeatPreviewPlayback({
  audioUrl,
  previewStartMs,
  previewDurationMs,
  playing,
}: Options) {
  const player = useAudioPlayer(audioUrl ? { uri: audioUrl } : null, {
    updateInterval: 80,
    downloadFirst: true,
  });
  const status = useAudioPlayerStatus(player);

  const startSec = Math.max(0, previewStartMs / 1000);
  const endSec = startSec + Math.max(0.5, previewDurationMs / 1000);
  const isLoaded = Boolean(status.isLoaded);
  const isPlaying = Boolean(playing && status.playing);

  useEffect(() => {
    void (async () => {
      try {
        await setIsAudioActiveAsync(true);
        await setAudioModeAsync({
          playsInSilentMode: true,
          allowsRecording: false,
          interruptionMode: 'duckOthers',
        });
      } catch {
        // Ignore audio mode failures in browse.
      }
    })();
  }, []);

  useEffect(() => {
    if (!audioUrl || !playing) {
      try {
        player.pause();
      } catch {
        // Player may be unmounted.
      }
      return;
    }

    if (!isLoaded) {
      return;
    }

    try {
      player.seekTo(startSec);
      player.play();
    } catch {
      // Ignore seek/play races while source loads.
    }
  }, [audioUrl, playing, player, startSec, isLoaded]);

  useEffect(() => {
    if (!playing || !status.playing) {
      return;
    }
    const current = status.currentTime ?? 0;
    if (current >= endSec - 0.05) {
      try {
        player.seekTo(startSec);
      } catch {
        // Ignore loop seek failures.
      }
    }
  }, [
    endSec,
    playing,
    player,
    startSec,
    status.currentTime,
    status.playing,
  ]);

  return {
    isPlaying,
  };
}
