import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { api } from '../../src/api';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

export default function Signup() {
  const { setSession } = useAuth();
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '', phone: '' });
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function update<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    setErr(null);
    setBusy(true);
    try {
      const { token, user } = await api.signup(form);
      await setSession(token, user);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.title}>Create your account</Text>
      <TextInput placeholder="First name" value={form.first_name} onChangeText={(v) => update('first_name', v)} style={styles.input} />
      <TextInput placeholder="Last name" value={form.last_name} onChangeText={(v) => update('last_name', v)} style={styles.input} />
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={form.email} onChangeText={(v) => update('email', v)} style={styles.input} />
      <TextInput placeholder="Mobile (optional)" keyboardType="phone-pad" value={form.phone} onChangeText={(v) => update('phone', v)} style={styles.input} />
      <TextInput placeholder="Password (8+ chars)" secureTextEntry value={form.password} onChangeText={(v) => update('password', v)} style={styles.input} />
      {err && <Text style={styles.err}>{err}</Text>}
      <Pressable onPress={submit} style={[styles.btn, busy && { opacity: 0.6 }]} disabled={busy}>
        <Text style={styles.btnText}>{busy ? 'Creating…' : 'Create account'}</Text>
      </Pressable>
      <Link href="/(auth)/login" style={styles.link}>Already have an account? Sign in</Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 24, paddingTop: 80, backgroundColor: colors.bg, flexGrow: 1 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 24, color: colors.ink900 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 14, marginBottom: 12, fontSize: 16 },
  err: { color: colors.danger, marginBottom: 12 },
  btn: { backgroundColor: colors.brand, borderRadius: 10, padding: 14, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '700', fontSize: 16 },
  link: { color: colors.brand, textAlign: 'center', marginTop: 18 },
});
