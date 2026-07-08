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
  getGetAlertsQueryKey,
  getGetMotorsQueryKey,
  getGetSiteQueryKey,
  getGetTanksQueryKey,
  useGetAlerts,
  useGetMotors,
  useGetSite,
  useGetTanks,
} from '@workspace/api-client-react';
import { LevelBar } from '@/components/LevelBar';
import { MotorCard } from '@/components/MotorCard';
import { StatusPill } from '@/components/StatusPill';
import { TankCard } from '@/components/TankCard';
import { AlertCard } from '@/components/AlertCard';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

const TABS = ['Summary', 'Tanks', 'Motors', 'Alerts'] as const;
type Tab = (typeof TABS)[number];

export default function SiteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const siteId = parseInt(id ?? '0');
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('Summary');

  const tankParams = { site_id: siteId };
  const motorParams = { site_id: siteId };

  const { data: site, isLoading } = useGetSite(siteId, { query: { enabled: !!token && !!siteId, queryKey: getGetSiteQueryKey(siteId) } });
  const { data: tanks } = useGetTanks(tankParams, { query: { enabled: !!token && activeTab === 'Tanks', queryKey: getGetTanksQueryKey(tankParams) } });
  const { data: motors } = useGetMotors(motorParams, { query: { enabled: !!token && activeTab === 'Motors', queryKey: getGetMotorsQueryKey(motorParams) } });
  const { data: alerts } = useGetAlerts(undefined, { query: { enabled: !!token && activeTab === 'Alerts', queryKey: getGetAlertsQueryKey() } });

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Site Overview</Text>
        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={22} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loading}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}>
          <View style={[styles.siteHeader, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <View style={styles.siteNameRow}>
              <View style={styles.siteNameInfo}>
                <Text style={[styles.siteName, { color: colors.foreground }]}>{site?.name}</Text>
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={13} color={colors.mutedForeground} />
                  <Text style={[styles.location, { color: colors.mutedForeground }]}>{site?.location}</Text>
                </View>
              </View>
              {site?.status && <StatusPill status={site.status} />}
            </View>
          </View>

          <View style={[styles.tabBar, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            {TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                style={[styles.tabItem, activeTab === tab && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, { color: activeTab === tab ? colors.primary : colors.mutedForeground }]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {activeTab === 'Summary' && site && (
            <View style={styles.tabContent}>
              <View style={styles.twoCards}>
                <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                  <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Tanks</Text>
                  <Text style={[styles.cardBig, { color: colors.foreground }]}>{site.normalTanks}/{site.totalTanks}</Text>
                  <Text style={[styles.cardStatus, { color: colors.success }]}>Normal</Text>
                </View>
                <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                  <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Motors</Text>
                  <Text style={[styles.cardBig, { color: colors.foreground }]}>{site.runningMotors}/{site.totalMotors}</Text>
                  <Text style={[styles.cardStatus, { color: colors.success }]}>Running</Text>
                </View>
              </View>

              <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Water Level (Avg)</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>{site.avgWaterLevel.toFixed(0)}%</Text>
                <LevelBar level={site.avgWaterLevel} status="clean" height={8} />
              </View>

              <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
                <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>Today's Consumption</Text>
                <Text style={[styles.infoValue, { color: colors.foreground }]}>
                  {Math.floor(site.todayConsumption / 1000)},{String(Math.round(site.todayConsumption % 1000)).padStart(3, '0')} L
                </Text>
                <Text style={[styles.changeText, { color: site.consumptionChangePercent > 0 ? colors.critical : colors.success }]}>
                  {site.consumptionChangePercent > 0 ? '+' : ''}{site.consumptionChangePercent.toFixed(1)}% vs yesterday
                </Text>
              </View>
            </View>
          )}

          {activeTab === 'Tanks' && (
            <View style={styles.tabContent}>
              {tanks?.map((t) => (
                <TankCard key={t.id} id={t.id} name={t.name} type={t.type} currentLevel={t.currentLevel} status={t.status} onPress={() => router.push(`/tank/${t.id}` as any)} />
              ))}
              {!tanks?.length && <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No tanks</Text>}
            </View>
          )}

          {activeTab === 'Motors' && (
            <View style={styles.tabContent}>
              {motors?.map((m) => (
                <MotorCard key={m.id} id={m.id} name={m.name} type={m.type} status={m.status} health={m.health} onPress={() => router.push(`/motor/${m.id}` as any)} />
              ))}
              {!motors?.length && <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No motors</Text>}
            </View>
          )}

          {activeTab === 'Alerts' && (
            <View style={styles.tabContent}>
              {alerts?.map((a) => (
                <AlertCard key={a.id} title={a.title} message={a.message} severity={a.severity} timestamp={a.timestamp} />
              ))}
              {!alerts?.length && <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No alerts</Text>}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { gap: 0 },
  siteHeader: { padding: 16, borderBottomWidth: 1 },
  siteNameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  siteNameInfo: { flex: 1, gap: 4, marginRight: 12 },
  siteName: { fontSize: 18, fontFamily: 'Inter_700Bold' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  location: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  tabBar: { flexDirection: 'row', borderBottomWidth: 1 },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  tabText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  tabContent: { padding: 16, gap: 12 },
  twoCards: { flexDirection: 'row', gap: 12 },
  summaryCard: { flex: 1, borderWidth: 1, padding: 16, gap: 4 },
  cardLabel: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  cardBig: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  cardStatus: { fontSize: 12, fontFamily: 'Inter_500Medium' },
  infoCard: { borderWidth: 1, padding: 16, gap: 8 },
  infoLabel: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  infoValue: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  changeText: { fontSize: 13, fontFamily: 'Inter_500Medium' },
  emptyText: { textAlign: 'center', marginTop: 24, fontSize: 14, fontFamily: 'Inter_400Regular' },
});
