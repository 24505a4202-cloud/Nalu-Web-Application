import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subLabel?: string;
}

export function StatCard({ icon, label, value, subLabel }: StatCardProps) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.muted }]}>{icon}</View>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.foreground }]}>{value}</Text>
      {subLabel ? (
        <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>{subLabel}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  value: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  subLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
  },
});
