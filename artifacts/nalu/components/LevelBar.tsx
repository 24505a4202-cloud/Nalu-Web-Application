import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface LevelBarProps {
  level: number; // 0-100
  status?: string;
  height?: number;
}

function getLevelColor(level: number, status: string, colors: ReturnType<typeof useColors>) {
  const s = status.toLowerCase();
  if (s === 'critical' || s === 'offline') return colors.critical;
  if (s === 'low' || s === 'warning') return colors.warning;
  if (level >= 60) return colors.primary;
  if (level >= 30) return colors.warning;
  return colors.critical;
}

export function LevelBar({ level, status = 'clean', height = 6 }: LevelBarProps) {
  const colors = useColors();
  const barColor = getLevelColor(level, status, colors);
  const pct = Math.min(100, Math.max(0, level));

  return (
    <View style={[styles.track, { height, backgroundColor: colors.border }]}>
      <View
        style={[
          styles.fill,
          { width: `${pct}%` as any, backgroundColor: barColor, borderRadius: height / 2 },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    borderRadius: 3,
    overflow: 'hidden',
    width: '100%',
  },
  fill: {
    height: '100%',
  },
});
