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
import { getGetMeQueryKey, useGetMe, useUpdateMe } from '@workspace/api-client-react';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';

export default function AccountSettingsScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { token, user, setAuth } = useAuth();
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: me } = useGetMe({ query: { enabled: !!token, queryKey: getGetMeQueryKey() } });
  const [name, setName] = useState(user?.name ?? '');

  React.useEffect(() => {
    if (me?.name) setName(me.name);
  }, [me?.name]);

  const updateMutation = useUpdateMe({
    mutation: {
      onSuccess: async (data) => {
        setSuccessMsg('Profile updated');
        setErrorMsg('');
        if (token) await setAuth(token, { ...(user as any), name: data.name });
      },
      onError: () => {
        setErrorMsg('Could not update profile. Please try again.');
        setSuccessMsg('');
      },
    },
  });

  const handleSave = () => {
    if (!name.trim()) { setErrorMsg('Name cannot be empty'); return; }
    setErrorMsg('');
    updateMutation.mutate({ data: { name: name.trim() } });
  };

  const topPad = Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top;
  const botPad = Platform.OS === 'web' ? Math.max(insets.bottom, 34) : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.appBar, { paddingTop: topPad + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.appBarTitle, { color: colors.foreground }]}>Account Settings</Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAwareScrollViewCompat
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingBottom: botPad + 24 }]}
        bottomOffset={16}
      >
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Full Name</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card, borderRadius: 12 }]}>
            <TextInput
              style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Email</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted, borderRadius: 12 }]}>
            <Text style={[styles.input, { color: colors.mutedForeground, paddingTop: 15 }]}>{me?.email ?? user?.email}</Text>
          </View>
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>Email cannot be changed</Text>
        </View>

        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.foreground }]}>Role</Text>
          <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.muted, borderRadius: 12 }]}>
            <Text style={[styles.input, { color: colors.mutedForeground, paddingTop: 15 }]}>
              {(me?.role ?? user?.role ?? '').charAt(0).toUpperCase() + (me?.role ?? user?.role ?? '').slice(1)}
            </Text>
          </View>
        </View>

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
          style={[styles.saveBtn, { backgroundColor: colors.primary, borderRadius: colors.radius, opacity: updateMutation.isPending ? 0.7 : 1 }]}
          onPress={handleSave}
          disabled={updateMutation.isPending}
          activeOpacity={0.85}
        >
          {updateMutation.isPending
            ? <ActivityIndicator color={colors.primaryForeground} />
            : <Text style={[styles.saveText, { color: colors.primaryForeground }]}>Save Changes</Text>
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
  inputWrap: { borderWidth: 1, paddingHorizontal: 14 },
  input: { flex: 1, height: 50, fontSize: 15 },
  hint: { fontSize: 12, fontFamily: 'Inter_400Regular' },
  msgBox: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 10 },
  msgText: { fontSize: 13, fontFamily: 'Inter_400Regular', flex: 1 },
  saveBtn: { paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  saveText: { fontSize: 16, fontFamily: 'Inter_600SemiBold' },
});
