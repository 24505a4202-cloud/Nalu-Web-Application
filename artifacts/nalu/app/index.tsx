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
import { Ionicons } from '@expo/vector-icons';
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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top: logo */}
      <View style={[styles.top, { paddingTop: topPad + 32 }]}>
        <View style={[styles.logoCircle, { backgroundColor: colors.secondary }]}>
          <Ionicons name="water" size={40} color={colors.primary} />
        </View>
        <Text style={[styles.appName, { color: colors.primary }]}>nalu</Text>
        <Text style={[styles.tagline, { color: colors.foreground }]}>
          Distributed Water Management System
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          Smart monitoring. Better decisions. Sustainable tomorrow.
        </Text>
      </View>

      {/* Wave illustration */}
      <View style={styles.waveContainer}>
        <LinearGradient
          colors={['#EBF4FF', '#2F80ED22', '#2F80ED55']}
          style={styles.wave}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
        <Image
          source={require('../assets/images/splash.png')}
          style={styles.waveImage}
          resizeMode="cover"
        />
      </View>

      {/* Bottom actions */}
      <View style={[styles.actions, { paddingBottom: botPad + 24, backgroundColor: colors.card }]}>
        <TouchableOpacity
          style={[styles.loginBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          onPress={() => router.push('/login' as any)}
          activeOpacity={0.85}
        >
          <Text style={[styles.loginText, { color: colors.primaryForeground }]}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.signupBtn, { borderColor: colors.primary, borderRadius: colors.radius }]}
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
  container: { flex: 1 },
  top: {
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 24,
    gap: 12,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  appName: { fontSize: 36, fontFamily: 'Inter_700Bold', letterSpacing: -1 },
  tagline: { fontSize: 16, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  sub: { fontSize: 13, fontFamily: 'Inter_400Regular', textAlign: 'center', lineHeight: 20 },
  waveContainer: { flex: 1, overflow: 'hidden' },
  wave: { ...StyleSheet.absoluteFillObject },
  waveImage: { width: '100%', height: '100%', opacity: 0.6 },
  actions: {
    paddingHorizontal: 24,
    paddingTop: 28,
    gap: 12,
    alignItems: 'center',
  },
  loginBtn: { width: '100%', paddingVertical: 15, alignItems: 'center' },
  loginText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  signupBtn: { width: '100%', paddingVertical: 14, alignItems: 'center', borderWidth: 1.5 },
  signupText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  demoText: { fontSize: 14, fontFamily: 'Inter_500Medium', textDecorationLine: 'underline' },
});
