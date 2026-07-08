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
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { useRegister } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

export default function SignupScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setAuth } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const registerMutation = useRegister({
    mutation: {
      onSuccess: async (data) => {
        await setAuth(data.token, data.user);
        router.replace('/(tabs)/' as any);
      },
      onError: (err: any) => {
        setErrorMsg(err?.response?.data?.error ?? 'Registration failed. Try a different email.');
      },
    },
  });

  const handleRegister = () => {
    setErrorMsg('');
    if (!name || !email || !password) { setErrorMsg('Please fill in all fields'); return; }
    if (password.length < 6) { setErrorMsg('Password must be at least 6 characters'); return; }
    registerMutation.mutate({ data: { name, email, password } });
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
        <Text style={[styles.title, { color: colors.foreground }]}>Create account</Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>Join Nalu to manage your water systems</Text>
      </View>

      <View style={styles.form}>
        {([
          { label: 'Full Name', value: name, setter: setName, icon: 'person-outline', placeholder: 'Jane Smith', keyboardType: 'default', cap: 'words', secure: false },
          { label: 'Email', value: email, setter: setEmail, icon: 'mail-outline', placeholder: 'you@example.com', keyboardType: 'email-address', cap: 'none', secure: false },
          { label: 'Password', value: password, setter: setPassword, icon: 'lock-closed-outline', placeholder: '••••••••', keyboardType: 'default', cap: 'none', secure: true },
        ] as const).map((f) => (
          <View key={f.label} style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>{f.label}</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12 }]}>
              <Ionicons name={f.icon as any} size={18} color={colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
                placeholder={f.placeholder}
                placeholderTextColor={colors.mutedForeground}
                keyboardType={f.keyboardType as any}
                autoCapitalize={f.cap as any}
                secureTextEntry={f.secure}
                value={f.value}
                onChangeText={f.setter as any}
              />
            </View>
          </View>
        ))}

        {errorMsg ? (
          <View style={[styles.errorBox, { backgroundColor: colors.criticalBg, borderRadius: 10 }]}>
            <Ionicons name="alert-circle" size={16} color={colors.critical} />
            <Text style={[styles.errorText, { color: colors.critical }]}>{errorMsg}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.registerBtn, { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: registerMutation.isPending ? 0.7 : 1 }]}
          onPress={handleRegister}
          disabled={registerMutation.isPending}
          activeOpacity={0.85}
        >
          {registerMutation.isPending
            ? <ActivityIndicator color={colors.primaryForeground} />
            : <Text style={[styles.registerText, { color: colors.primaryForeground }]}>Create Account</Text>
          }
        </TouchableOpacity>
      </View>

      <View style={styles.loginRow}>
        <Text style={[styles.loginLabel, { color: colors.mutedForeground }]}>Already have an account?</Text>
        <TouchableOpacity onPress={() => router.replace('/login' as any)}>
          <Text style={[styles.loginLink, { color: colors.primary }]}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 24 },
  backBtn: { marginBottom: 24, alignSelf: 'flex-start' },
  header: { alignItems: 'center', gap: 10, marginBottom: 32 },
  title: { fontSize: 26, fontFamily: 'Inter_700Bold' },
  sub: { fontSize: 14, fontFamily: 'Inter_400Regular', textAlign: 'center' },
  form: { gap: 16 },
  field: { gap: 6 },
  label: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 14 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 50, fontSize: 15 },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  errorText: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1 },
  registerBtn: { paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  registerText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 24 },
  loginLabel: { fontSize: 14, fontFamily: 'Inter_400Regular' },
  loginLink: { fontSize: 14, fontFamily: 'Inter_600SemiBold' },
});
