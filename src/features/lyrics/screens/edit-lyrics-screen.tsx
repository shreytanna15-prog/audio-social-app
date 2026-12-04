import {
  setAudioModeAsync,
  setIsAudioActiveAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { useLocalSearchParams } from 'expo-router';
import Slider from '@react-native-community/slider';
import { Pause, Play, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/core/api';
import { getTrack } from '@/features/tracks';
import type { TrackDetail } from '@/features/tracks/types';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Button } from '@/shared/components/ui/button';
import { useFeedbackDialog } from '@/shared/components/ui/feedback-dialog';
import { Text } from '@/shared/components/ui/text';

import { usePutTrackLyrics, useTrackLyrics } from '../api/hooks';
import type { TrackLyricsLineDto } from '../api/types';

function formatMs(ms: number | null): string {
  if (ms == null) return '--:--';
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function linesFromPaste(
  text: string,
  previous: TrackLyricsLineDto[],
): TrackLyricsLineDto[] {
  const parts = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return parts.map((lineText, index) => ({
    text: lineText,
    timeMs:
      previous[index]?.text === lineText ? previous[index].timeMs : null,
  }));
}

function sameLines(
  a: TrackLyricsLineDto[],
  b: TrackLyricsLineDto[],
): boolean {
  if (a.length !== b.length) return false;
  return a.every(
    (line, i) =>
      line.text === b[i]?.text && line.timeMs === b[i]?.timeMs,
  );
}

export function EditLyricsScreen() {
  const insets = useSafeAreaInsets();
  const { show, showError, dialog } = useFeedbackDialog();
  const params = useLocalSearchParams<{ trackId?: string | string[] }>();
  const trackId = Array.isArray(params.trackId)
    ? params.trackId[0]
    : params.trackId;

  const [track, setTrack] = useState<TrackDetail | null>(null);
  const [loadingTrack, setLoadingTrack] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [draftText, setDraftText] = useState('');
  const [lines, setLines] = useState<TrackLyricsLineDto[]>([]);
  const [savedLines, setSavedLines] = useState<TrackLyricsLineDto[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const lyricsQuery = useTrackLyrics(trackId, !loadError);
  const putLyrics = usePutTrackLyrics(trackId);

  const published = track?.status === 'PUBLISHED';
  const readOnly = published;
  const mixUrl = track?.mixUrl ?? null;

  const player = useAudioPlayer(mixUrl ? { uri: mixUrl } : null, {
    updateInterval: 100,
    downloadFirst: true,
  });
  const status = useAudioPlayerStatus(player);
  const audioLoaded = Boolean(status.isLoaded);
  const audioLoading = Boolean(mixUrl) && !audioLoaded;
  const durationSec = Math.max(
    0,
    status.duration ??
      (track?.durationMs != null ? track.durationMs / 1000 : 0),
  );
  const currentTimeSec = Math.max(0, status.currentTime ?? 0);
  const currentTimeMs = Math.floor(currentTimeSec * 1000);
  const progress =
    durationSec > 0 ? Math.min(1, currentTimeSec / durationSec) : 0;
  const playing = Boolean(status.playing);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubProgress, setScrubProgress] = useState(0);
  const displayProgress = isScrubbing ? scrubProgress : progress;
  const displayTimeMs = Math.floor(
    (isScrubbing ? scrubProgress * durationSec : currentTimeSec) * 1000,
  );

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
        // Ignore audio mode failures on this screen.
      }
    })();
  }, []);

  useEffect(() => {
    if (!trackId) {
      setLoadingTrack(false);
      setLoadError('Missing track.');
      return;
    }

    let cancelled = false;
    void (async () => {
      try {
        setLoadingTrack(true);
        setLoadError(null);
        const detail = await getTrack(trackId);
        if (!cancelled) {
          setTrack(detail);
        }
      } catch (error) {
        if (!cancelled) {
          setTrack(null);
          setLoadError(
            getErrorMessage(
              error,
              'Could not load this track. Check your connection and retry.',
            ),
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingTrack(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [trackId, loadAttempt]);

  useEffect(() => {
    if (hydrated || lyricsQuery.isLoading) {
      return;
    }
    const existing = lyricsQuery.data?.lines ?? [];
    setLines(existing);
    setSavedLines(existing);
    setDraftText(existing.map((line) => line.text).join('\n'));
    setHydrated(true);
  }, [hydrated, lyricsQuery.data, lyricsQuery.isLoading]);

  const pendingLines = useMemo(() => {
    const fromDraft = linesFromPaste(draftText, lines);
    const draftJoined = fromDraft.map((line) => line.text).join('\n');
    const linesJoined = lines.map((line) => line.text).join('\n');
    return draftJoined === linesJoined ? lines : fromDraft;
  }, [draftText, lines]);

  const isDirty = useMemo(
    () => !sameLines(pendingLines, savedLines),
    [pendingLines, savedLines],
  );

  const canSave =
    !readOnly &&
    !putLyrics.isPending &&
    !loadingTrack &&
    hydrated &&
    !loadError &&
    !!track &&
    isDirty &&
    pendingLines.length > 0;

  const applyPaste = () => {
    if (readOnly) return;
    setLines((prev) => linesFromPaste(draftText, prev));
  };

  const stampLine = (index: number) => {
    if (readOnly || !audioLoaded) return;
    const stampMs = isScrubbing
      ? Math.floor(scrubProgress * durationSec * 1000)
      : currentTimeMs;
    setLines((prev) =>
      prev.map((line, i) =>
        i === index ? { ...line, timeMs: stampMs } : line,
      ),
    );
  };

  const clearTimes = () => {
    if (readOnly) return;
    setLines((prev) => prev.map((line) => ({ ...line, timeMs: null })));
  };

  const clearLineTime = (index: number) => {
    if (readOnly) return;
    setLines((prev) =>
      prev.map((line, i) =>
        i === index ? { ...line, timeMs: null } : line,
      ),
    );
  };

  const togglePlay = () => {
    if (!mixUrl || !audioLoaded) return;
    try {
      if (playing) {
        player.pause();
      } else {
        player.play();
      }
    } catch {
      // Ignore play/pause races while source loads.
    }
  };

  const seekToProgress = (ratio: number) => {
    if (!audioLoaded || durationSec <= 0) return;
    const next = Math.min(1, Math.max(0, ratio)) * durationSec;
    void player.seekTo(next).catch(() => undefined);
  };

  const onSave = async () => {
    if (!trackId || readOnly || !canSave) return;
    const nextLines = pendingLines;
    if (nextLines.length === 0) {
      showError('Nothing to save', 'Add at least one lyric line.');
      return;
    }
    try {
      await putLyrics.mutateAsync({ lines: nextLines });
      setLines(nextLines);
      setSavedLines(nextLines);
      setDraftText(nextLines.map((line) => line.text).join('\n'));
      show({ title: 'Saved', message: 'Lyrics saved.' });
    } catch (error) {
      showError(
        'Could not save lyrics',
        getErrorMessage(error, 'Try again.'),
      );
    }
  };

  if (!trackId) {
    return (
      <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
        <ScreenHeader title="Lyrics" />
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-on-surface-variant">Missing track.</Text>
        </View>
        {dialog}
      </View>
    );
  }

  const loading =
    loadingTrack ||
    (!loadError && (lyricsQuery.isLoading || !hydrated));

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      <ScreenHeader
        title="Lyrics"
        right={
          <Pressable
            accessibilityRole="button"
            disabled={!canSave}
            onPress={() => {
              void onSave();
            }}
            className="px-2 py-1"
          >
            <Text
              className={
                canSave
                  ? 'text-primary font-semibold'
                  : 'text-on-surface-variant'
              }
            >
              {putLyrics.isPending ? 'Saving…' : 'Save'}
            </Text>
          </Pressable>
        }
      />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#D0BCFF" />
        </View>
      ) : loadError ? (
        <View className="flex-1 items-center justify-center gap-4 px-6">
          <Text className="text-center text-sm text-on-surface-variant">
            {loadError}
          </Text>
          <Button
            variant="outline"
            size="sm"
            onPress={() => {
              setHydrated(false);
              setLoadAttempt((n) => n + 1);
            }}
          >
            <Text>Retry</Text>
          </Button>
        </View>
      ) : (
        <FlatList
          className="flex-1"
          data={lines}
          keyExtractor={(item, index) => `${index}-${item.text}`}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: insets.bottom + 32,
            gap: 10,
          }}
          ListHeaderComponent={
            <View className="mb-2 gap-6">
              {published ? (
                <View className="rounded-xl border border-border bg-card px-4 py-3">
                  <Text className="text-sm text-on-surface">
                    Unpublish to edit lyrics.
                  </Text>
                </View>
              ) : null}

              <View className="gap-2">
                <Text className="text-sm font-medium tracking-wide text-on-surface-variant">
                  Track
                </Text>
                <Text
                  className="text-lg font-bold text-on-surface"
                  numberOfLines={2}
                >
                  {track?.title ?? 'Track'}
                </Text>
              </View>

              {!readOnly ? (
                <View className="gap-3">
                  <Text className="text-sm font-medium tracking-wide text-on-surface-variant">
                    Lyrics text
                  </Text>
                  <TextInput
                    value={draftText}
                    onChangeText={setDraftText}
                    onBlur={applyPaste}
                    multiline
                    placeholder="Paste lyrics, one line per row"
                    placeholderTextColor="#8A8A8A"
                    className="min-h-30 rounded-xl border border-border bg-card py-3 text-sm text-on-surface"
                    style={{ paddingHorizontal: 14 }}
                    textAlignVertical="top"
                  />
                  <View className="flex-row gap-3 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={applyPaste}
                      className="flex-1"
                    >
                      <Text>Apply lines</Text>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onPress={clearTimes}
                      className="flex-1"
                      disabled={lines.length === 0}
                    >
                      <Text>Clear times</Text>
                    </Button>
                  </View>
                </View>
              ) : null}

              <View className="gap-3">
                <Text className="text-sm font-medium tracking-wide text-on-surface-variant">
                  Preview
                </Text>
                <View className="gap-2 rounded-xl border border-border bg-card px-4 py-4">
                  <View className="flex-row items-center gap-3">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        audioLoading
                          ? 'Loading audio'
                          : playing
                            ? 'Pause'
                            : 'Play'
                      }
                      onPress={togglePlay}
                      disabled={!mixUrl || !audioLoaded || audioLoading}
                      className="h-11 w-11 items-center justify-center rounded-full"
                      style={{
                        opacity:
                          !mixUrl || !audioLoaded || audioLoading ? 0.45 : 1,
                        experimental_backgroundImage:
                          'linear-gradient(to right, #A078FF 0%, #D0BCFF 50%, #D0BCFF 100%)',
                      }}
                    >
                      {audioLoading ? (
                        <ActivityIndicator color="#131319" />
                      ) : playing ? (
                        <Pause
                          size={20}
                          color="#131319"
                          strokeWidth={0}
                          fill="#131319"
                        />
                      ) : (
                        <Play
                          size={20}
                          color="#131319"
                          strokeWidth={0}
                          fill="#131319"
                          style={{ marginLeft: 2 }}
                        />
                      )}
                    </Pressable>
                    <Text className="flex-1 text-sm text-on-surface">
                      {!mixUrl
                        ? 'No mix audio'
                        : audioLoading
                          ? 'Loading mix…'
                          : playing
                            ? 'Playing'
                            : 'Paused'}
                    </Text>
                  </View>

                  <Slider
                    style={{ width: '100%', height: 36 }}
                    minimumValue={0}
                    maximumValue={1}
                    value={displayProgress}
                    disabled={!audioLoaded || durationSec <= 0}
                    minimumTrackTintColor="#D0BCFF"
                    maximumTrackTintColor="#34343B"
                    thumbTintColor="#FFFFFF"
                    onSlidingStart={(value) => {
                      setIsScrubbing(true);
                      setScrubProgress(value);
                    }}
                    onValueChange={(value) => {
                      if (isScrubbing) setScrubProgress(value);
                    }}
                    onSlidingComplete={(value) => {
                      setIsScrubbing(false);
                      setScrubProgress(value);
                      seekToProgress(value);
                    }}
                  />
                  <View className="flex-row items-center justify-between">
                    <Text className="font-mono text-xs text-on-surface-variant">
                      {formatMs(displayTimeMs)}
                    </Text>
                    <Text className="font-mono text-xs text-on-surface-variant">
                      {formatMs(
                        durationSec > 0
                          ? Math.floor(durationSec * 1000)
                          : null,
                      )}
                    </Text>
                  </View>
                </View>
              </View>

              <Text className="pt-1 text-sm font-medium tracking-wide text-on-surface-variant">
                Lines
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text className="text-sm text-on-surface-variant">
              {readOnly
                ? 'No lyrics yet.'
                : 'Paste lyrics above, then tap Apply lines.'}
            </Text>
          }
          renderItem={({ item, index }) => (
            <Pressable
              disabled={readOnly || !audioLoaded}
              onPress={() => stampLine(index)}
              className="flex-row items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5"
            >
              <Text className="w-12 font-mono text-xs text-on-surface-variant">
                {formatMs(item.timeMs)}
              </Text>
              <Text className="flex-1 text-sm text-on-surface">{item.text}</Text>
              {!readOnly && item.timeMs != null ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear line time"
                  hitSlop={8}
                  onPress={(event) => {
                    event.stopPropagation?.();
                    clearLineTime(index);
                  }}
                  className="h-8 w-8 items-center justify-center rounded-full"
                >
                  <X size={16} color="#8A8A8A" strokeWidth={2} />
                </Pressable>
              ) : null}
            </Pressable>
          )}
        />
      )}

      {dialog}
    </View>
  );
}
