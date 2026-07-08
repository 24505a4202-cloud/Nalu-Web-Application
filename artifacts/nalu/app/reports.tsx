import React from 'react';
import {
  ActivityIndicator,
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
import {
  getGetReportSummaryQueryKey,
  getGetTopConsumersQueryKey,
  useGetReportSummary,
  useGetTopConsumers,
} from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

function formatLiters(n: number): string {
  if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M L';
  if (n >= 1000) return (n / 1000).toFixed(2) + 'K L';
  return n.toFixed(0) + ' L';
}

export default function ReportsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token } = useAuth();

  const { data: summary, isLoading: summaryLoading } = useGetReportSummary(undefined, {
    query: { enabled: !!token, queryKey: getGetReportSummaryQueryKey() },
  });
  const { data: consumers, isLoading: consumersLoading } = useGetTopConsumers(undefined, {
    query: { enabled: !!token, queryKey: getGetTopConsumersQueryKey() },
  });

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;
  const isLoading = summaryLoading || consumersLoading;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Reports</Text>
        <View style={styles.appBarRight}>
          <TouchableOpacity><Ionicons name="download-outline" size={22} color={colors.foreground} /></TouchableOpacity>
          <TouchableOpacity><Ionicons name="share-outline" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loading}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}>
          <TouchableOpacity style={[styles.monthSelector, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: 10 }]}>
            <Text style={[styles.monthText, { color: colors.foreground }]}>This Month</Text>
            <Ionicons name="chevron-down" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Summary</Text>
            {([
              { label: 'Total Water Consumed', value: formatLiters(summary?.totalWaterConsumed ?? 0) },
              { label: 'Total Energy Consumed', value: `${(summary?.totalEnergyConsumed ?? 0).toLocaleString()} kWh` },
              { label: 'Water Saved', value: formatLiters(summary?.waterSaved ?? 0) },
              { label: 'Energy Saved', value: `${(summary?.energySaved ?? 0).toLocaleString()} kWh` },
            ] as const).map((item, i, arr) => (
              <React.Fragment key={item.label}>
                <View style={styles.summaryRow}>
                  <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>{item.label}</Text>
                  <Text style={[styles.summaryValue, { color: colors.foreground }]}>{item.value}</Text>
                </View>
                {i < arr.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
              </React.Fragment>
            ))}
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Top Consumers</Text>
            {consumers?.map((c) => (
              <View key={c.name} style={styles.consumerRow}>
                <View style={styles.consumerInfo}>
                  <Text style={[styles.consumerName, { color: colors.foreground }]}>{c.name}</Text>
                  <View style={[styles.consumerBar, { backgroundColor: colors.border }]}>
                    <View style={[styles.consumerFill, { width: `${c.consumptionPercent}%` as any, backgroundColor: colors.primary }]} />
                  </View>
                </View>
                <Text style={[styles.consumerPct, { color: colors.mutedForeground }]}>{c.consumptionPercent}%</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  appBarRight: { flexDirection: 'row', gap: 12 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, gap: 12 },
  monthSelector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, paddingHorizontal: 14, paddingVertical: 11 },
  monthText: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  card: { borderWidth: 1, padding: 16, gap: 12 },
  cardTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1 },
  summaryValue: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  divider: { height: 1 },
  consumerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  consumerInfo: { flex: 1, gap: 6 },
  consumerName: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  consumerBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  consumerFill: { height: '100%', borderRadius: 3 },
  consumerPct: { fontSize: 13, fontFamily: 'Inter_600SemiBold', width: 36, textAlign: 'right' },
});
