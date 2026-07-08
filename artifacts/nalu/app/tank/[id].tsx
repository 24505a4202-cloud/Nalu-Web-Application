import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  getGetTankQueryKey,
  getGetTankReadingsQueryKey,
  useGetTank,
  useGetTankReadings,
} from '@workspace/api-client-react';
import { BarChart, MiniChart } from '@/components/MiniChart';
import { StatusPill } from '@/components/StatusPill';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

const PERIODS = ['Day', 'Week', 'Month'] as const;
type Period = (typeof PERIODS)[number];

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function TankDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tankId = parseInt(id ?? '0');
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token } = useAuth();
  const [period, setPeriod] = useState<Period>('Day');

  const readingsParams = { period: period.toLowerCase() as 'day' | 'week' | 'month' };

  const { data: tank, isLoading } = useGetTank(tankId, { query: { enabled: !!token, queryKey: getGetTankQueryKey(tankId) } });
  const { data: readings } = useGetTankReadings(tankId, readingsParams, { query: { enabled: !!token, queryKey: getGetTankReadingsQueryKey(tankId, readingsParams) } });

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  const chartData = readings?.map((r) => ({ level: r.level, label: r.label })) ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Tank Details</Text>
        <View style={styles.appBarRight}>
          <TouchableOpacity><Ionicons name="share-outline" size={22} color={colors.foreground} /></TouchableOpacity>
          <TouchableOpacity><Ionicons name="ellipsis-vertical" size={22} color={colors.foreground} /></TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loading}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}>
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={styles.tankHeader}>
              <View>
                <Text style={[styles.tankName, { color: colors.foreground }]}>{tank?.name}</Text>
                <Text style={[styles.tankSite, { color: colors.mutedForeground }]}>{tank?.siteName}</Text>
              </View>
              <StatusPill status="live" />
            </View>

            <View style={styles.heroLevel}>
              <Text style={[styles.levelPct, { color: colors.primary }]}>{tank?.currentLevel?.toFixed(0)}%</Text>
              <Text style={[styles.levelLabel, { color: colors.mutedForeground }]}>Water Level</Text>
            </View>

            <View style={[styles.chartArea, { borderTopColor: colors.border }]}>
              <View style={styles.yAxis}>
                {[100, 50, 0].map((v) => (
                  <Text key={v} style={[styles.yLabel, { color: colors.mutedForeground }]}>{v}</Text>
                ))}
              </View>
              <View style={{ flex: 1 }}>
                <MiniChart data={chartData} height={140} showLabels />
              </View>
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={styles.metaRow}>
              <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>Water Quality (Turbidity)</Text>
              <View style={styles.metaValueRow}>
                <Text style={[styles.metaValue, { color: colors.foreground }]}>{tank?.qualityNtu?.toFixed(1)} NTU</Text>
                <StatusPill status={tank?.qualityNtu != null && tank.qualityNtu < 2 ? 'good' : 'warning'} small />
              </View>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.metaRow}>
              <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>Last Updated</Text>
              <Text style={[styles.metaValue, { color: colors.foreground }]}>{tank?.lastUpdated ? formatDate(tank.lastUpdated) : '—'}</Text>
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <View style={styles.periodRow}>
              {PERIODS.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[styles.periodBtn, { backgroundColor: period === p ? colors.primary : colors.muted, borderRadius: 8 }]}
                  onPress={() => setPeriod(p)}
                >
                  <Text style={[styles.periodText, { color: period === p ? colors.primaryForeground : colors.mutedForeground }]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <BarChart data={chartData} height={80} />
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
  card: { borderWidth: 1, padding: 16, gap: 16 },
  tankHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  tankName: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  tankSite: { fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 2 },
  heroLevel: { alignItems: 'center', gap: 4 },
  levelPct: { fontSize: 56, fontFamily: 'Inter_700Bold' },
  levelLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  chartArea: { borderTopWidth: 1, paddingTop: 12, flexDirection: 'row', gap: 8 },
  yAxis: { justifyContent: 'space-between', height: 120, paddingBottom: 24 },
  yLabel: { fontSize: 10, fontFamily: 'Inter_400Regular' },
  metaRow: { gap: 4 },
  metaLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  metaValueRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaValue: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  divider: { height: 1 },
  periodRow: { flexDirection: 'row', gap: 8 },
  periodBtn: { flex: 1, paddingVertical: 7, alignItems: 'center' },
  periodText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
});
