import React from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  route?: string;
  danger?: boolean;
}

const MAIN_ITEMS: MenuItem[] = [
  { icon: 'home-outline', label: 'Dashboard', route: '/(tabs)/' },
  { icon: 'business-outline', label: 'Sites', route: '/(tabs)/sites' },
  { icon: 'water-outline', label: 'Tanks', route: '/tanks' },
  { icon: 'notifications-outline', label: 'Alerts', route: '/(tabs)/alerts' },
  { icon: 'bar-chart-outline', label: 'Reports', route: '/reports' },
];

const SECONDARY_ITEMS: MenuItem[] = [
  { icon: 'person-outline', label: 'Profile & Settings', route: '/(tabs)/profile' },
  { icon: 'help-circle-outline', label: 'Help & Support', route: '/settings/help' },
];

interface SideMenuProps {
  visible: boolean;
  onClose: () => void;
}

export function SideMenu({ visible, onClose }: SideMenuProps) {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, clearAuth } = useAuth();
  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 24) : insets.top;
  const botPad = Platform.OS === 'web' ? 24 : insets.bottom;

  const go = (route?: string) => {
    onClose();
    if (route) router.push(route as any);
  };

  const handleLogout = async () => {
    onClose();
    await clearAuth();
    router.replace('/');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.card, paddingTop: topPad + 16, paddingBottom: botPad + 16 },
          ]}
        >
          <View style={styles.header}>
            <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
              <Ionicons name="person" size={26} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.userName, { color: colors.foreground }]} numberOfLines={1}>
                {user?.name ?? 'Guest'}
              </Text>
              <Text style={[styles.userEmail, { color: colors.mutedForeground }]} numberOfLines={1}>
                {user?.email ?? ''}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.items}>
            {MAIN_ITEMS.map((item) => (
              <TouchableOpacity key={item.label} style={styles.item} onPress={() => go(item.route)} activeOpacity={0.6}>
                <Ionicons name={item.icon} size={20} color={colors.foreground} />
                <Text style={[styles.itemLabel, { color: colors.foreground }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}

            <View style={[styles.divider, { backgroundColor: colors.border, marginVertical: 8 }]} />

            {SECONDARY_ITEMS.map((item) => (
              <TouchableOpacity key={item.label} style={styles.item} onPress={() => go(item.route)} activeOpacity={0.6}>
                <Ionicons name={item.icon} size={20} color={colors.foreground} />
                <Text style={[styles.itemLabel, { color: colors.foreground }]}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <TouchableOpacity style={styles.item} onPress={handleLogout} activeOpacity={0.6}>
            <Ionicons name="log-out-outline" size={20} color={colors.critical} />
            <Text style={[styles.itemLabel, { color: colors.critical }]}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row', backgroundColor: '#00000055' },
  panel: {
    width: '78%',
    maxWidth: 320,
    height: '100%',
    paddingHorizontal: 20,
    justifyContent: 'flex-start',
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  userName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  userEmail: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  divider: { height: 1 },
  items: { paddingVertical: 8, gap: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13 },
  itemLabel: { fontSize: 14, fontFamily: 'Inter_500Medium' },
});
