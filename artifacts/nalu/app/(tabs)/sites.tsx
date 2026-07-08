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
import { getGetSitesQueryKey, useGetSites } from '@workspace/api-client-react';
import { StatusPill } from '@/components/StatusPill';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

export default function SitesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token } = useAuth();

  const [refreshing, setRefreshing] = React.useState(false);
  const { data: sites, isLoading, refetch } = useGetSites({
    query: { enabled: !!token, queryKey: getGetSitesQueryKey() },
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
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Sites</Text>
        <TouchableOpacity>
          <Ionicons name="search-outline" size={22} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      {isLoading && !sites ? (
        <View style={styles.loading}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: botPad + 80 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
          {sites?.map((site) => (
            <TouchableOpacity
              key={site.id}
              style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}
              onPress={() => router.push(`/site/${site.id}` as any)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <View style={styles.siteInfo}>
                  <Text style={[styles.siteName, { color: colors.foreground }]}>{site.name}</Text>
                  <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={13} color={colors.mutedForeground} />
                    <Text style={[styles.location, { color: colors.mutedForeground }]}>{site.location}</Text>
                  </View>
                </View>
                <StatusPill status={site.status} />
              </View>

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={styles.stats}>
                <View style={styles.statItem}>
                  <Ionicons name="water-outline" size={14} color={colors.primary} />
                  <Text style={[styles.statValue, { color: colors.foreground }]}>{site.totalTanks}</Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Tanks</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                  <Ionicons name="settings-outline" size={14} color={colors.warning} />
                  <Text style={[styles.statValue, { color: colors.foreground }]}>{site.totalMotors}</Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Motors</Text>
                </View>
                <View style={[styles.statDivider, { backgroundColor: colors.border }]} />
                <View style={styles.statItem}>
                  <Ionicons name="warning-outline" size={14} color={site.alertCount > 0 ? colors.critical : colors.mutedForeground} />
                  <Text style={[styles.statValue, { color: site.alertCount > 0 ? colors.critical : colors.foreground }]}>{site.alertCount}</Text>
                  <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Alerts</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

          {sites?.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="business-outline" size={48} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No sites yet</Text>
            </View>
          ) : null}
        </ScrollView>
      )}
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
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, gap: 12 },
  card: { borderWidth: 1, padding: 16, gap: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  siteInfo: { flex: 1, gap: 4, marginRight: 12 },
  siteName: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  location: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  divider: { height: 1 },
  stats: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  statLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  statDivider: { width: 1, height: 32, marginHorizontal: 8 },
  emptyState: { alignItems: 'center', gap: 12, marginTop: 60 },
  emptyText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
});
