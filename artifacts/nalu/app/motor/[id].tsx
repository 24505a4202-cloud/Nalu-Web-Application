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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getGetMotorQueryKey, useGetMotor } from '@workspace/api-client-react';
import { StatusPill } from '@/components/StatusPill';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

function TelemetryCard({ label, value, unit }: { label: string; value: string; unit: string }) {
  const colors = useColors();
  return (
    <View style={[styles.telCard, { backgroundColor: colors.muted, borderRadius: 12 }]}>
      <Text style={[styles.telLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <View style={styles.telValueRow}>
        <Text style={[styles.telValue, { color: colors.foreground }]}>{value}</Text>
        <Text style={[styles.telUnit, { color: colors.mutedForeground }]}>{unit}</Text>
      </View>
    </View>
  );
}

export default function MotorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const motorId = parseInt(id ?? '0');
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { token } = useAuth();

  const { data: motor, isLoading } = useGetMotor(motorId, { query: { enabled: !!token, queryKey: getGetMotorQueryKey(motorId) } });

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Motor Details</Text>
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
            <View style={styles.motorHeader}>
              <View>
                <Text style={[styles.motorName, { color: colors.foreground }]}>{motor?.name}</Text>
                <Text style={[styles.motorSite, { color: colors.mutedForeground }]}>{motor?.siteName}</Text>
              </View>
              <StatusPill status="live" />
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: motor?.status === 'running' ? colors.success : motor?.status === 'stopped' ? colors.warning : colors.critical }]} />
              <Text style={[styles.statusText, { color: motor?.status === 'running' ? colors.success : motor?.status === 'stopped' ? colors.warning : colors.critical }]}>
                {motor?.status ? motor.status.charAt(0).toUpperCase() + motor.status.slice(1) : '—'}
              </Text>
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Live Telemetry</Text>
            <View style={styles.telGrid}>
              <TelemetryCard label="Voltage" value={motor?.voltageV?.toFixed(0) ?? '—'} unit="V" />
              <TelemetryCard label="Current" value={motor?.currentA?.toFixed(1) ?? '—'} unit="A" />
              <TelemetryCard label="Power" value={motor?.powerKw?.toFixed(1) ?? '—'} unit="kW" />
              <TelemetryCard label="Power Factor" value={motor?.powerFactor?.toFixed(2) ?? '—'} unit="" />
              <TelemetryCard label="Frequency" value={motor?.frequencyHz?.toFixed(1) ?? '—'} unit="Hz" />
              <TelemetryCard label="Temperature" value={motor?.temperatureC?.toFixed(0) ?? '—'} unit="°C" />
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Overall Health</Text>
            <View style={styles.healthRow}>
              <Text style={[styles.healthValue, { color: motor?.health === 'good' ? colors.success : motor?.health === 'warning' ? colors.warning : colors.critical }]}>
                {motor?.health ? motor.health.charAt(0).toUpperCase() + motor.health.slice(1) : '—'}
              </Text>
              <Ionicons
                name={motor?.health === 'good' ? 'checkmark-circle' : motor?.health === 'warning' ? 'alert-circle' : 'close-circle'}
                size={28}
                color={motor?.health === 'good' ? colors.success : motor?.health === 'warning' ? colors.warning : colors.critical}
              />
            </View>
            <Text style={[styles.healthSub, { color: colors.mutedForeground }]}>
              {motor?.health === 'good' ? 'No issues detected' : motor?.health === 'warning' ? 'Minor issues detected' : 'Critical issues detected'}
            </Text>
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
  card: { borderWidth: 1, padding: 16, gap: 12 },
  motorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  motorName: { fontSize: 16, fontFamily: 'Inter_700Bold' },
  motorSite: { fontSize: 13, fontFamily: 'Inter_400Regular', marginTop: 2 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  sectionLabel: { fontSize: 12, fontFamily: 'Inter_500Medium', textTransform: 'uppercase', letterSpacing: 0.5 },
  telGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  telCard: { width: '47%', padding: 14, gap: 8 },
  telLabel: { fontSize: 11, fontFamily: 'Inter_400Regular' },
  telValueRow: { flexDirection: 'row', alignItems: 'baseline', gap: 3 },
  telValue: { fontSize: 22, fontFamily: 'Inter_700Bold' },
  telUnit: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  healthRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  healthValue: { fontSize: 24, fontFamily: 'Inter_700Bold' },
  healthSub: { fontSize: 13, fontFamily: 'Inter_400Regular' },
});
