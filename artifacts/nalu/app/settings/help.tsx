import React from 'react';
import {
  Linking,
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

const FAQS = [
  {
    q: 'Why is my tank level not updating?',
    a: 'Readings refresh automatically every few minutes. Pull down on the dashboard or a tank screen to force a refresh, and confirm the sensor site is online.',
  },
  {
    q: 'What does a "Critical" alert mean?',
    a: 'Critical alerts indicate an issue that needs immediate attention, such as an overflow, dry-run, or motor failure. Resolve these first from the Alerts tab.',
  },
  {
    q: 'How do I add a new site or tank?',
    a: 'Site and device provisioning is managed by your system administrator. Contact support below to request changes.',
  },
  {
    q: 'Can I export reports?',
    a: 'Yes — open Reports and use the download icon in the top-right corner to export the current period.',
  },
];

export default function HelpSupportScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Help & Support</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={[styles.contactCard, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          onPress={() => Linking.openURL('mailto:support@nalu.io')}
          activeOpacity={0.85}
        >
          <Ionicons name="mail" size={22} color={colors.primaryForeground} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.contactTitle, { color: colors.primaryForeground }]}>Contact Support</Text>
            <Text style={[styles.contactSub, { color: colors.primaryForeground, opacity: 0.85 }]}>support@nalu.io</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.primaryForeground} />
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Frequently Asked Questions</Text>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          {FAQS.map((f, i) => (
            <View key={f.q} style={[styles.faqItem, i < FAQS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
              <Text style={[styles.faqQ, { color: colors.foreground }]}>{f.q}</Text>
              <Text style={[styles.faqA, { color: colors.mutedForeground }]}>{f.a}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  content: { padding: 16, gap: 16 },
  contactCard: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  contactTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  contactSub: { fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 2 },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  section: { borderWidth: 1 },
  faqItem: { padding: 16, gap: 6 },
  faqQ: { fontSize: 13, fontFamily: 'Inter_600SemiBold' },
  faqA: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 19 },
});
