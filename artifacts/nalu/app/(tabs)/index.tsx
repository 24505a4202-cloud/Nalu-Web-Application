import React from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  getGetDashboardSummaryQueryKey,
  useGetDashboardSummary,
} from '@workspace/api-client-react';
import { StatCard } from '@/components/StatCard';
import { AlertCard } from '@/components/AlertCard';
import { SideMenu } from '@/components/SideMenu';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

function formatNumber(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(0) + 'K';
  return n.toString();
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token } = useAuth();

  const [refreshing, setRefreshing] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const { data: summary, isLoading, refetch } = useGetDashboardSummary({
    query: { enabled: !!token, queryKey: getGetDashboardSummaryQueryKey() },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => setMenuOpen(true)} hitSlop={10}>
          <Ionicons name="menu" size={24} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Dashboard</Text>
        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={24} color={colors.foreground} />
          {summary && summary.activeAlerts > 0 ? (
            <View style={[styles.badge, { backgroundColor: colors.critical }]}>
              <Text style={styles.badgeText}>{summary.activeAlerts}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      {isLoading && !summary ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: botPad + 80 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
          {/* Blue summary banner */}
          <View style={[styles.banner, { backgroundColor: colors.primary, borderRadius: colors.radius }]}>
            {[
              { label: 'Total Sites', value: String(summary?.totalSites ?? 0) },
              { label: 'Online', value: String(summary?.onlineSites ?? 0) },
              { label: 'Alerts', value: String(summary?.activeAlerts ?? 0), highlight: true },
            ].map((item) => (
              <View key={item.label} style={styles.bannerItem}>
                {item.highlight && summary?.activeAlerts ? (
                  <View style={[styles.alertBadge, { backgroundColor: colors.criticalBg }]}>
                    <Text style={[styles.bannerValue, { color: colors.critical }]}>{item.value}</Text>
                  </View>
                ) : (
                  <Text style={[styles.bannerValue, { color: colors.primaryForeground }]}>{item.value}</Text>
                )}
                <Text style={[styles.bannerLabel, { color: colors.primaryForeground, opacity: 0.7 }]}>{item.label}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Overview</Text>
          <View style={styles.cardGrid}>
            <StatCard
              icon={<Ionicons name="water" size={18} color={colors.primary} />}
              label="Tanks" value={String(summary?.totalTanks ?? 0)} subLabel="Total"
              onPress={() => router.push('/tanks' as any)}
            />
            <StatCard
              icon={<Ionicons name="settings" size={18} color={colors.warning} />}
              label="Motors" value={String(summary?.totalMotors ?? 0)} subLabel="Total"
            />
          </View>
          <View style={styles.cardGrid}>
            <StatCard
              icon={<Ionicons name="water-outline" size={18} color={colors.primary} />}
              label="Water Saved"
              value={`${formatNumber(summary?.waterSavedThisMonth ?? 0)} L`}
              subLabel="This Month"
            />
            <StatCard
              icon={<Ionicons name="flash-outline" size={18} color={colors.warning} />}
              label="Energy Saved"
              value={`${formatNumber(summary?.energySavedThisMonth ?? 0)} kWh`}
              subLabel="This Month"
            />
          </View>

          <View style={styles.sectionRow}>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 0 }]}>Recent Alerts</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/alerts' as any)}>
              <Text style={[styles.viewAll, { color: colors.primary }]}>View All</Text>
            </TouchableOpacity>
          </View>

          {summary?.recentAlerts?.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
              <Ionicons name="checkmark-circle-outline" size={32} color={colors.success} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No active alerts</Text>
            </View>
          ) : (
            summary?.recentAlerts?.map((a) => (
              <AlertCard key={a.id} title={a.title} message={a.message} severity={a.severity} timestamp={a.timestamp} />
            ))
          )}
        </ScrollView>
      )}

      <SideMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1,
  },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  badge: { position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontSize: 9, fontFamily: 'Inter_700Bold' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingTop: 16, gap: 12 },
  banner: { flexDirection: 'row', paddingVertical: 20, paddingHorizontal: 8, marginBottom: 4 },
  bannerItem: { flex: 1, alignItems: 'center', gap: 4 },
  alertBadge: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 12 },
  bannerValue: { fontSize: 28, fontFamily: 'Inter_700Bold' },
  bannerLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  sectionTitle: { fontSize: 16, fontFamily: 'Inter_600SemiBold', marginBottom: 8 },
  cardGrid: { flexDirection: 'row', gap: 12 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  viewAll: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  emptyBox: { borderWidth: 1, padding: 24, alignItems: 'center', gap: 8 },
  emptyText: { fontSize: 14, fontFamily: 'Inter_400Regular' },
});
