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
import { useChangePassword } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';

export default function ChangePasswordScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const mutation = useChangePassword({
    mutation: {
      onSuccess: () => {
        setSuccessMsg('Password changed successfully');
        setErrorMsg('');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      },
      onError: () => {
        setErrorMsg('Current password is incorrect');
        setSuccessMsg('');
      },
    },
  });

  const handleSubmit = () => {
    setSuccessMsg('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMsg('Please fill in all fields');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New passwords do not match');
      return;
    }
    setErrorMsg('');
    mutation.mutate({ data: { currentPassword, newPassword } });
  };

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Change Password</Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAwareScrollViewCompat
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
        bottomOffset={16}
      >
        {([
          { label: 'Current Password', value: currentPassword, setter: setCurrentPassword },
          { label: 'New Password', value: newPassword, setter: setNewPassword },
          { label: 'Confirm New Password', value: confirmPassword, setter: setConfirmPassword },
        ] as const).map((f) => (
          <View style={styles.field} key={f.label}>
            <Text style={[styles.label, { color: colors.foreground }]}>{f.label}</Text>
            <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12 }]}>
              <Ionicons name="lock-closed-outline" size={18} color={colors.mutedForeground} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
                secureTextEntry
                value={f.value}
                onChangeText={f.setter}
                placeholder="••••••••"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
          </View>
        ))}

        {errorMsg ? (
          <View style={[styles.msgBox, { backgroundColor: colors.criticalBg }]}>
            <Ionicons name="alert-circle" size={16} color={colors.critical} />
            <Text style={[styles.msgText, { color: colors.critical }]}>{errorMsg}</Text>
          </View>
        ) : null}
        {successMsg ? (
          <View style={[styles.msgBox, { backgroundColor: colors.successBg }]}>
            <Ionicons name="checkmark-circle" size={16} color={colors.success} />
            <Text style={[styles.msgText, { color: colors.success }]}>{successMsg}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: mutation.isPending ? 0.7 : 1 }]}
          onPress={handleSubmit}
          disabled={mutation.isPending}
          activeOpacity={0.85}
        >
          {mutation.isPending
            ? <ActivityIndicator color={colors.primaryForeground} />
            : <Text style={[styles.saveText, { color: colors.primaryForeground }]}>Update Password</Text>
          }
        </TouchableOpacity>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  appBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 12, borderBottomWidth: 1 },
  appBarTitle: { fontSize: 17, fontFamily: 'Inter_600SemiBold' },
  content: { padding: 20, gap: 16 },
  field: { gap: 6 },
  label: { fontSize: 14, fontFamily: 'Inter_500Medium' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: 14 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 50, fontSize: 15 },
  msgBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10 },
  msgText: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1 },
  saveBtn: { paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  saveText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
});
