import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subLabel?: string;
  onPress?: () => void;
}

export function StatCard({ icon, label, value, subLabel, onPress }: StatCardProps) {
  const colors = useColors();
  const Container = onPress ? TouchableOpacity : View;
  return (
    <Container
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderRadius: colors.radius,
        },
      ]}
      {...(onPress ? { onPress, activeOpacity: 0.7 } : {})}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.muted }]}>{icon}</View>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.foreground }]}>{value}</Text>
      {subLabel ? (
        <Text style={[styles.subLabel, { color: colors.mutedForeground }]}>{subLabel}</Text>
      ) : null}
    </Container>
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
