import React from 'react';
import {
  Image,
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

export default function AboutScreen() {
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
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>About Nalu</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Image source={require('../../assets/images/logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={[styles.appName, { color: colors.primary }]}>nalu</Text>
          <Text style={[styles.version, { color: colors.mutedForeground }]}>Version 1.0.0</Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.paragraph, { color: colors.foreground }]}>
            Nalu is a Distributed Water Management System that helps facility teams monitor tanks,
            motors, and consumption across multiple sites in real time — so water is never wasted
            and issues are caught before they become critical.
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: colors.radius }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Our Mission</Text>
          <Text style={[styles.paragraph, { color: colors.mutedForeground }]}>
            Smart monitoring. Better decisions. Sustainable tomorrow.
          </Text>
        </View>

        <Text style={[styles.footer, { color: colors.mutedForeground }]}>© 2026 Nalu. All rights reserved.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  content: { padding: 16, gap: 16 },
  hero: { alignItems: 'center', gap: 8, marginVertical: 16 },
  logo: { width: 72, height: 72, borderRadius: 18 },
  appName: { fontSize: 28, fontFamily: 'Inter_700Bold', letterSpacing: -1 },
  version: { fontSize: 13, fontFamily: 'Inter_400Regular' },
  section: { borderWidth: 1, padding: 16, gap: 8 },
  sectionTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  paragraph: { fontSize: 13, fontFamily: 'Inter_400Regular', lineHeight: 20 },
  footer: { textAlign: 'center', fontSize: 12, fontFamily: 'Inter_400Regular', marginTop: 8 },
});
