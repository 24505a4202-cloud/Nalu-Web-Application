import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useLogin } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAuth } = useAuth();
  const { demo } = useLocalSearchParams<{ demo?: string }>();

  const [email, setEmail] = useState(demo === '1' ? 'demo@nalu.io' : '');
  const [password, setPassword] = useState(demo === '1' ? 'demo' : '');
  const [errorMsg, setErrorMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLogin({
    mutation: {
      onSuccess: async (data) => {
        await setAuth(data.token, data.user);
        router.replace('/(tabs)/' as any);
      },
      onError: () => {
        setErrorMsg('Invalid email or password. Try demo@nalu.io / demo');
      },
    },
  });

  const handleLogin = () => {
    setErrorMsg('');
    if (!email || !password) { setErrorMsg('Please fill in all fields'); return; }
    loginMutation.mutate({ data: { email, password } });
  };

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: botPad + 24 }]}
      bottomOffset={16}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color={colors.foreground} />
      </TouchableOpacity>

      <View style={styles.header}>
        <Ionicons name="water" size={36} color={colors.primary} />
        <Text style={[styles.title, { color: colors.foreground }]}>Welcome back</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>Sign in to your Nalu account</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Email</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12 }]}>
            <Ionicons name="mail-outline" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
              placeholder="you@example.com"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Password</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12 }]}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
              placeholder="••••••••"
              placeholderTextColor={colors.mutedForeground}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </View>

        {errorMsg ? (
          <View style={[styles.errorBox, { backgroundColor: colors.criticalBg, borderRadius: 10 }]}>
            <Ionicons name="alert-circle" size={16} color={colors.critical} />
            <Text style={[styles.errorText, { color: colors.critical }]}>{errorMsg}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.loginBtn, { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: loginMutation.isPending ? 0.7 : 1 }]}
          onPress={handleLogin}
          disabled={loginMutation.isPending}
          activeOpacity={0.85}
        >
          {loginMutation.isPending
            ? <ActivityIndicator color={colors.primaryForeground} />
            : <Text style={[styles.loginText, { color: colors.primaryForeground }]}>Sign In</Text>
          }
        </TouchableOpacity>
      </View>

      <View style={styles.signupRow}>
        <Text style={[styles.signupLabel, { color: colors.mutedForeground }]}>Don't have an account?</Text>
        <TouchableOpacity onPress={() => router.replace('/signup' as any)}>
          <Text style={[styles.signupLink, { color: colors.primary }]}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24, gap: 0 },
  backBtn: { marginBottom: 24, alignSelf: 'flex-start' },
  header: { alignItems: 'center', gap: 10, marginBottom: 32 },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  sub: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  form: { gap: 16 },
  field: { gap: 6 },
  label: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 14 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 50, fontSize: 15 },
  eyeBtn: { padding: 4 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  errorText: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1 },
  loginBtn: { paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  loginText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  signupRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 24 },
  signupLabel: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  signupLink: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
