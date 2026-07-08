import React from 'react';
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

export default function SplashScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token, isLoading } = useAuth();

  if (isLoading) return null;
  if (token) return <Redirect href={'/(tabs)/' as any} />;

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <View style={styles.container}>
      {/* Single gradient background spans the whole screen — no white block */}
      <LinearGradient
        colors={[colors.secondary, colors.background, colors.background]}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />
      <LinearGradient
        colors={['transparent', `${colors.primary}22`, `${colors.primary}4D`]}
        style={styles.waveOverlay}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Top: logo */}
      <View style={[styles.top, { paddingTop: topPad + 40 }]}>
        <Image
          source={require('../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={[styles.appName, { color: colors.primary }]}>nalu</Text>
        <Text style={[styles.tagline, { color: colors.foreground }]}>
          Distributed Water Management System
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          Smart monitoring. Better decisions. Sustainable tomorrow.
        </Text>
      </View>

      {/* Bottom actions — sits directly on the gradient, no card background */}
      <View style={[styles.actions, { paddingBottom: botPad + 24 }]}>
        <TouchableOpacity
          style={[styles.loginBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          onPress={() => router.push('/login' as any)}
          activeOpacity={0.85}
        >
          <Text style={[styles.loginText, { color: colors.primaryForeground }]}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.signupBtn, { borderColor: colors.primary, backgroundColor: colors.background, borderRadius: colors.radius }]}
          onPress={() => router.push('/signup' as any)}
          activeOpacity={0.85}
        >
          <Text style={[styles.signupText, { color: colors.primary }]}>Sign Up</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push('/login?demo=1' as any)}
          activeOpacity={0.7}
        >
          <Text style={[styles.demoText, { color: colors.mutedForeground }]}>Demo Access</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'space-between' },
  waveOverlay: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  top: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 24,
    gap: 12,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 22,
    marginBottom: 4,
  },
  appName: { fontSize: 36, fontFamily: 'Inter_700Bold', letterSpacing: -1 },
  tagline: { fontSize: 16, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  sub: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 20 },
  actions: {
    paddingHorizontal: 24,
    gap: 12,
    alignItems: 'center',
  },
  loginBtn: { width: '100%', paddingVertical: 15, alignItems: 'center' },
  loginText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  signupBtn: { width: '100%', paddingVertical: 14, alignItems: 'center', borderWidth: 1.5 },
  signupText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  demoText: { fontSize: 14, fontFamily: 'Inter_500Medium', textDecorationLine: 'underline' },
});
