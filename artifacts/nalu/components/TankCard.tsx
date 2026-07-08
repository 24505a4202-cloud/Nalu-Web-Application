import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { LevelBar } from './LevelBar';
import { StatusPill } from './StatusPill';

interface TankCardProps {
  id: number;
  name: string;
  type: string;
  currentLevel: number;
  status: string;
  siteName?: string;
  onPress?: () => void;
}

function TankIcon({ type, color }: { type: string; color: string }) {
  switch (type) {
    case 'overhead':
      return <Ionicons name="water" size={22} color={color} />;
    case 'sump':
      return <MaterialCommunityIcons name="water-pump" size={22} color={color} />;
    case 'ro':
      return <Feather name="filter" size={22} color={color} />;
    case 'booster':
      return <Ionicons name="flash" size={22} color={color} />;
    default:
      return <Ionicons name="water" size={22} color={color} />;
  }
}

function getIconColor(status: string, colors: ReturnType<typeof useColors>) {
  const s = status.toLowerCase();
  if (s === 'critical') return colors.critical;
  if (s === 'low' || s === 'warning') return colors.warning;
  return colors.primary;
}

export function TankCard({ id, name, type, currentLevel, status, siteName, onPress }: TankCardProps) {
  const colors = useColors();
  const iconColor = getIconColor(status, colors);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        <View style={[styles.iconWrap, { backgroundColor: colors.muted }]}>
          <TankIcon type={type} color={iconColor} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground }]}>{name}</Text>
          {siteName ? (
            <Text style={[styles.site, { color: colors.mutedForeground }]}>{siteName}</Text>
          ) : (
            <Text style={[styles.site, { color: colors.mutedForeground }]}>Level {currentLevel.toFixed(0)}%</Text>
          )}
          <View style={styles.barRow}>
            <LevelBar level={currentLevel} status={status} height={6} />
          </View>
        </View>
        <View style={styles.right}>
          <StatusPill status={status} small />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  site: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  barRow: {
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
    gap: 8,
    flexShrink: 0,
  },
});
