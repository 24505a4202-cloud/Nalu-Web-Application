import React, { useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GetAlertsType, getGetAlertsQueryKey, useGetAlerts } from '@workspace/api-client-react';
import { AlertCard } from '@/components/AlertCard';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

const FILTERS = ['All', 'Tanks', 'Motors', 'System'] as const;
type Filter = (typeof FILTERS)[number];

export default function AlertsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { token } = useAuth();
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  const [refreshing, setRefreshing] = useState(false);

  const filterParam = activeFilter === 'All' ? undefined : activeFilter.toLowerCase() as GetAlertsType;
  const params = filterParam ? { type: filterParam } : undefined;

  const { data: alerts, isLoading, refetch } = useGetAlerts(params, {
    query: { enabled: !!token, queryKey: getGetAlertsQueryKey(params) },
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
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Alerts</Text>
      </View>

      <View style={[styles.filters, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, { backgroundColor: activeFilter === f ? colors.primary : colors.muted, borderRadius: 20 }]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.chipText, { color: activeFilter === f ? colors.primaryForeground : colors.mutedForeground }]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading && !alerts ? (
        <View style={styles.loading}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, { paddingBottom: botPad + 80 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
          {alerts?.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No alerts found</Text>
            </View>
          ) : (
            alerts?.map((a) => (
              <AlertCard key={a.id} title={a.title} message={a.message} severity={a.severity} timestamp={a.timestamp} />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: { paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  chip: { paddingHorizontal: 14, paddingVertical: 7 },
  chipText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16 },
  emptyState: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: 'Inter_400Regular' },
});
