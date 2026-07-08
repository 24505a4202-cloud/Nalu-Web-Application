import React, { useEffect, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColors } from '@/hooks/useColors';

const PREFS_KEY = 'nalu_notification_prefs';

interface Prefs {
  criticalAlerts: boolean;
  lowLevelWarnings: boolean;
  motorHealth: boolean;
  dailySummary: boolean;
  pushEnabled: boolean;
}

const DEFAULT_PREFS: Prefs = {
  criticalAlerts: true,
  lowLevelWarnings: true,
  motorHealth: true,
  dailySummary: false,
  pushEnabled: true,
};

const ROWS: { key: keyof Prefs; label: string; description: string }[] = [
  { key: 'pushEnabled', label: 'Push Notifications', description: 'Master switch for all alerts on this device' },
  { key: 'criticalAlerts', label: 'Critical Alerts', description: 'Tank overflows, motor failures, and system faults' },
  { key: 'lowLevelWarnings', label: 'Low Water Level Warnings', description: 'Notify when a tank drops below threshold' },
  { key: 'motorHealth', label: 'Motor Health Alerts', description: 'Notify on abnormal motor telemetry' },
  { key: 'dailySummary', label: 'Daily Summary', description: 'A daily digest of consumption and savings' },
];

export default function NotificationSettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(PREFS_KEY);
        if (stored) setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(stored) });
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const toggle = async (key: keyof Prefs) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(next));
  };

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Notification Settings</Text>
        <View style={{ width: 22 }} />
      </View>

      {loaded && (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]} showsVerticalScrollIndicator={false}>
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
            {ROWS.map((row, i) => (
              <View key={row.key} style={[styles.row, i < ROWS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                <View style={styles.rowText}>
                  <Text style={[styles.rowLabel, { color: colors.foreground }]}>{row.label}</Text>
                  <Text style={[styles.rowDesc, { color: colors.mutedForeground }]}>{row.description}</Text>
                </View>
                <Switch
                  value={prefs[row.key]}
                  onValueChange={() => toggle(row.key)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                  thumbColor={colors.card}
                  disabled={row.key !== 'pushEnabled' && !prefs.pushEnabled}
                />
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
  content: { padding: 16 },
  section: { borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  rowText: { flex: 1, gap: 3 },
  rowLabel: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
  rowDesc: { fontSize: 12, fontFamily: 'Inter_400Regular' },
});
