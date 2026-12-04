import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Platform,
  useWindowDimensions,
  View,
  type ListRenderItem,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  createLayer,
  createEmptyProject,
  nextLayerName,
} from '@/features/audio/domain/project';
import { getCatalogBeat, useCatalogBeats } from '@/features/beats';
import type { BeatCatalogItem } from '@/features/beats';
import { BeatCatalogRow } from '@/features/studio/components/beat-catalog-row';
import { QuickRecordProcessingOverlay } from '@/features/studio/components/quick-record-processing-overlay';
import { useBeatPreviewPlayback } from '@/features/studio/hooks/use-beat-preview-playback';
import { prepareCatalogBeat } from '@/features/studio/services/catalog-beat.service';
import { useCatalogBeatHandoffStore } from '@/features/studio/store/catalog-beat-handoff.store';
import { useMultitrackEntryStore } from '@/features/studio/store/multitrack-entry.store';
import { useStudioProjectContextStore } from '@/features/studio/store/studio-project-context.store';
import { SearchField } from '@/features/explore/components/search-field';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';
import { useFeedbackDialog } from '@/shared/components/ui/feedback-dialog';
import { Text } from '@/shared/components/ui/text';
import { imeOverlapPx } from '@/shared/lib/ime-overlap';
import { useNavigationGuard } from '@/shared/lib/use-navigation-guard';

const DEBOUNCE_MS = 300;
/** Handle + title + description + search + sheet padding above the list. */
const SHEET_CHROME_PX = 220;

type BrowseMode = 'session' | 'entry';

export function BrowseBeatsScreen() {
  const { mode: modeParam } = useLocalSearchParams<{
    mode?: string;
  }>();
  const mode: BrowseMode = modeParam === 'entry' ? 'entry' : 'session';
  const { back, replace } = useRouter();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const { guard } = useNavigationGuard();
  const { showError, dialog } = useFeedbackDialog();
  const setPendingPreparedBeat = useCatalogBeatHandoffStore(
    (s) => s.setPendingPreparedBeat,
  );
  const setPendingProject = useMultitrackEntryStore((s) => s.setPendingProject);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [loadingPreviewId, setLoadingPreviewId] = useState<string | null>(
    null,
  );
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);
  const [previewStartMs, setPreviewStartMs] = useState(0);
  const [previewDurationMs, setPreviewDurationMs] = useState(15000);
  const [busy, setBusy] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const handle = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [query]);

  // Sheet lifts above the IME; shrink the list so search stays on screen.
  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = Keyboard.addListener(showEvent, (event) => {
      const { height, screenY } = event.endCoordinates;
      setKeyboardHeight(imeOverlapPx(height, screenY));
    });
    const onHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  const listMaxHeight = Math.max(
    120,
    Math.min(
      480,
      windowHeight -
        insets.top -
        (keyboardHeight > 0 ? keyboardHeight + 12 : insets.bottom) -
        SHEET_CHROME_PX,
    ),
  );

  const list = useCatalogBeats({
    q: debouncedQuery || undefined,
    pageSize: 50,
  });

  const { isPlaying } = useBeatPreviewPlayback({
    audioUrl: previewAudioUrl,
    previewStartMs,
    previewDurationMs,
    playing: Boolean(previewId && previewAudioUrl),
  });

  useEffect(() => {
    if (previewId && loadingPreviewId === previewId && isPlaying) {
      setLoadingPreviewId(null);
    }
  }, [previewId, loadingPreviewId, isPlaying]);

  const closeSheet = () => {
    if (busy) return;
    setPreviewId(null);
    setLoadingPreviewId(null);
    setPreviewAudioUrl(null);
    back();
  };

  const togglePreview = async (beatId: string) => {
    if (previewId === beatId || loadingPreviewId === beatId) {
      setPreviewId(null);
      setLoadingPreviewId(null);
      setPreviewAudioUrl(null);
      return;
    }

    setLoadingPreviewId(beatId);
    setPreviewId(null);
    setPreviewAudioUrl(null);

    try {
      const detail = await getCatalogBeat(beatId);
      setPreviewId(beatId);
      setPreviewAudioUrl(detail.audioUrl);
      setPreviewStartMs(detail.previewStartMs);
      setPreviewDurationMs(detail.previewDurationMs);
    } catch (error) {
      setLoadingPreviewId(null);
      showError(
        'Could not preview',
        error instanceof Error ? error.message : 'Try another beat.',
      );
    }
  };

  const useBeat = async (beatId: string) => {
    if (busy) return;
    setBusy(true);
    setPreviewId(null);
    setLoadingPreviewId(null);
    setPreviewAudioUrl(null);

    try {
      const prepared = await prepareCatalogBeat(beatId);

      if (mode === 'entry') {
        const project = createEmptyProject();
        const layer = createLayer({
          kind: 'beat',
          name:
            prepared.displayName.trim() ||
            nextLayerName(project.layers, 'beat'),
          stemUri: prepared.uri,
          baselineUri: prepared.uri,
          sourceUri: prepared.uri,
          durationSeconds: prepared.durationSeconds,
          peaks: prepared.peaks,
        });
        setPendingProject({
          ...project,
          layers: [layer],
          selectedLayerId: layer.id,
        });
        const projectId =
          useStudioProjectContextStore.getState().projectId ?? undefined;
        guard(() =>
          replace({
            pathname: '/studio/multitrack',
            params: projectId ? { projectId } : undefined,
          } as Href),
        );
        return;
      }

      setPendingPreparedBeat(prepared);
      guard(() => back());
    } catch (error) {
      showError(
        'Could not add beat',
        error instanceof Error ? error.message : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };

  const renderItem: ListRenderItem<BeatCatalogItem> = ({ item }) => (
    <BeatCatalogRow
      item={item}
      previewing={previewId === item.id && isPlaying}
      loading={loadingPreviewId === item.id}
      disabled={busy}
      onTogglePreview={() => {
        void togglePreview(item.id);
      }}
      onUse={() => {
        void useBeat(item.id);
      }}
    />
  );

  return (
    <View className="flex-1 bg-transparent">
      <Sheet
        open
        onOpenChange={(open) => {
          if (!open) closeSheet();
        }}>
        <SheetContent
          useModal
          bottomOffset={Math.max(insets.bottom, 8)}
          className="max-h-[92%] bg-[#17171D] px-4">
          <SheetClose accessibilityLabel="Close beats" />
          <SheetHeader className="mb-3 pr-12">
            <SheetTitle className="text-[18px] font-semibold">
              Browse beats
            </SheetTitle>
            <SheetDescription className="text-[13px] leading-5">
              Preview a snippet, then use it in your session.
            </SheetDescription>
          </SheetHeader>

          <SearchField
            value={query}
            onChangeText={setQuery}
            placeholder="Search beats"
            className="mb-3"
          />

          {list.isLoading ? (
            <View className="items-center justify-center py-16">
              <ActivityIndicator />
            </View>
          ) : null}

          {list.isError ? (
            <View className="items-center justify-center px-2 py-16">
              <Text className="text-center text-on-surface-variant">
                Could not load beats.
              </Text>
            </View>
          ) : null}

          {list.data ? (
            <FlatList
              data={list.data.items}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              style={{ maxHeight: listMaxHeight }}
              contentContainerStyle={{ paddingBottom: 8 }}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              ListEmptyComponent={
                <Text className="px-1 pt-8 text-center text-on-surface-variant">
                  No beats match this search.
                </Text>
              }
            />
          ) : null}
        </SheetContent>
      </Sheet>

      <QuickRecordProcessingOverlay
        visible={busy}
        title="Adding beat…"
        detail="Downloading and preparing audio."
      />
      {dialog}
    </View>
  );
}
