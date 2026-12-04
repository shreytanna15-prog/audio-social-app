import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

type PlayerAtmosphereCardProps = {
  coverUrl?: string | null;
  children: ReactNode;
  className?: string;
};

/** Spotify-like card: blurred cover wash behind content. */
export function PlayerAtmosphereCard({
  coverUrl,
  children,
  className,
}: PlayerAtmosphereCardProps) {
  const uri = coverUrl?.trim() || null;

  return (
    <View
      className={
        className ??
        'overflow-hidden rounded-2xl border border-white/10 p-4'
      }
    >
      {uri ? (
        <>
          <Image
            source={{ uri }}
            style={StyleSheet.absoluteFillObject}
            contentFit="cover"
            blurRadius={56}
            recyclingKey={`${uri}-dock-atmosphere`}
          />
          <View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFillObject,
              { backgroundColor: 'rgba(19, 19, 25, 0.55)' },
            ]}
          />
        </>
      ) : (
        <View
          pointerEvents="none"
          className="absolute inset-0 bg-surface-container-high/90"
        />
      )}
      <View className="relative gap-4">{children}</View>
    </View>
  );
}
