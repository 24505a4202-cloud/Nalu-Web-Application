import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

type Status =
  | 'online' | 'offline' | 'maintenance'
  | 'clean' | 'low' | 'warning' | 'critical'
  | 'running' | 'stopped'
  | 'good' | 'normal'
  | 'live' | 'healthy';

interface StatusPillProps {
  status: Status | string;
  small?: boolean;
}

function getStatusColors(status: string, colors: ReturnType<typeof useColors>) {
  const s = status.toLowerCase();
  if (s === 'online' || s === 'clean' || s === 'running' || s === 'good' || s === 'normal' || s === 'healthy' || s === 'live') {
    return { bg: colors.successBg, text: colors.success, dot: colors.success };
  }
  if (s === 'low' || s === 'warning' || s === 'stopped' || s === 'maintenance') {
    return { bg: colors.warningBg, text: colors.warning, dot: colors.warning };
  }
  if (s === 'critical' || s === 'offline') {
    return { bg: colors.criticalBg, text: colors.critical, dot: colors.critical };
  }
  return { bg: colors.muted, text: colors.mutedForeground, dot: colors.mutedForeground };
}

export function StatusPill({ status, small = false }: StatusPillProps) {
  const colors = useColors();
  const { bg, text } = getStatusColors(status, colors);
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  return (
    <View style={[styles.pill, { backgroundColor: bg }, small && styles.small]}>
      <Text style={[styles.text, { color: text }, small && styles.smallText]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  small: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
  smallText: {
    fontSize: 11,
  },
});
