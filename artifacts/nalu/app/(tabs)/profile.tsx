import React from 'react';
import {
  Platform,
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

interface SettingsRowProps {
  icon: string;
  label: string;
  onPress?: () => void;
  danger?: boolean;
}

function SettingsRow({ icon, label, onPress, danger }: SettingsRowProps) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <Ionicons name={icon as any} size={20} color={danger ? colors.critical : colors.foreground} />
      <Text style={[styles.rowLabel, { color: danger ? colors.critical : colors.foreground }]}>{label}</Text>
      {!danger && <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, clearAuth } = useAuth();

  const handleLogout = async () => {
    await clearAuth();
    router.replace('/');
  };

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Profile</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 80 }]}
      >
        {/* User card */}
        <View style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
            <Ionicons name="person" size={32} color={colors.primary} />
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.userName, { color: colors.foreground }]}>{user?.name ?? 'User'}</Text>
            <Text style={[styles.userRole, { color: colors.mutedForeground }]}>
              {user?.role?.charAt(0).toUpperCase() + (user?.role?.slice(1) ?? '')}
              {user?.siteName ? ` · ${user.siteName}` : ''}
            </Text>
            <Text style={[styles.userEmail, { color: colors.mutedForeground }]}>{user?.email}</Text>
          </View>
        </View>

        {/* Settings */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <SettingsRow icon="person-circle-outline" label="Account Settings" onPress={() => router.push('/settings/account' as any)} />
          <SettingsRow icon="notifications-outline" label="Notification Settings" onPress={() => router.push('/settings/notifications' as any)} />
          <SettingsRow icon="lock-closed-outline" label="Change Password" onPress={() => router.push('/settings/change-password' as any)} />
          <SettingsRow icon="help-circle-outline" label="Help & Support" onPress={() => router.push('/settings/help' as any)} />
          <SettingsRow icon="information-circle-outline" label="About Nalu" onPress={() => router.push('/settings/about' as any)} />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <SettingsRow icon="log-out-outline" label="Log Out" onPress={handleLogout} danger />
        </View>

        <Text style={[styles.version, { color: colors.mutedForeground }]}>Nalu v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  content: { padding: 16, gap: 16 },
  userCard: {
    borderWidth: 1,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: { flex: 1, gap: 3 },
  userName: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  userRole: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  userEmail: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  section: { borderWidth: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  rowLabel: { flex: 1, fontSize: 14, fontFamily: 'Inter_500Medium' },
  version: { textAlign: 'center', fontSize: 12, fontFamily: 'Inter_400Regular' },
});
