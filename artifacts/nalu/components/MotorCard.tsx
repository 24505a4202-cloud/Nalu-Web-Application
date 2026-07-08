import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { StatusPill } from './StatusPill';

interface MotorCardProps {
  id: number;
  name: string;
  type: string;
  status: string;
  health: string;
  siteName?: string;
  onPress?: () => void;
}

function MotorIcon({ type, color }: { type: string; color: string }) {
  switch (type) {
    case 'borewell':
      return <MaterialCommunityIcons name="pump" size={22} color={color} />;
    case 'main':
      return <MaterialCommunityIcons name="engine" size={22} color={color} />;
    case 'booster':
      return <Ionicons name="flash" size={22} color={color} />;
    default:
      return <MaterialCommunityIcons name="pump" size={22} color={color} />;
  }
}

function getMotorIconColor(status: string, colors: ReturnType<typeof useColors>) {
  if (status === 'running') return colors.success;
  if (status === 'stopped') return colors.warning;
  return colors.critical;
}

export function MotorCard({ id, name, type, status, health, siteName, onPress }: MotorCardProps) {
  const colors = useColors();
  const iconColor = getMotorIconColor(status, colors);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.row}>
        <View style={[styles.iconWrap, { backgroundColor: colors.muted }]}>
          <MotorIcon type={type} color={iconColor} />
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, { color: colors.foreground }]}>{name}</Text>
          <Text style={[styles.sub, { color: colors.mutedForeground }]}>
            {siteName ?? type.charAt(0).toUpperCase() + type.slice(1)}
          </Text>
        </View>
        <View style={styles.right}>
          <StatusPill status={status} small />
          <StatusPill status={health} small />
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
  sub: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
});
