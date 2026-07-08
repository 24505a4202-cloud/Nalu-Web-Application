import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface AlertCardProps {
  title: string;
  message: string;
  severity: string;
  timestamp: string;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffHours = diffMs / 3600000;
  if (diffHours < 24) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  if (diffHours < 48) return 'Yesterday';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function AlertCard({ title, message, severity, timestamp }: AlertCardProps) {
  const colors = useColors();
  const isWarning = severity === 'warning';
  const isCritical = severity === 'critical';
  const iconColor = isCritical ? colors.critical : isWarning ? colors.warning : colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
      <View style={[styles.iconWrap, { backgroundColor: isCritical ? colors.criticalBg : isWarning ? colors.warningBg : colors.accent }]}>
        <Ionicons
          name={isCritical ? 'warning' : isWarning ? 'alert-circle' : 'information-circle'}
          size={20}
          color={iconColor}
        />
      </View>
      <View style={styles.info}>
        <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.message, { color: colors.mutedForeground }]}>{message}</Text>
      </View>
      <Text style={[styles.time, { color: colors.mutedForeground }]}>{formatTime(timestamp)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  message: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  time: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    flexShrink: 0,
  },
});
