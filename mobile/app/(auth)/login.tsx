import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Link } from 'expo-router';
import { api } from '../../src/api';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

export default function Login() {
  const { setSession } = useAuth();
  const [email, setEmail] = useState('demo@parkway.app');
  const [password, setPassword] = useState('demo1234');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setErr(null);
    setBusy(true);
    try {
      const { token, user } = await api.login({ email, password });
      await setSession(token, user);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.wrap}>
      <Text style={styles.brand}>Parkway</Text>
      <Text style={styles.title}>Sign in</Text>
      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />
      <TextInput
        secureTextEntry
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />
      {err && <Text style={styles.err}>{err}</Text>}
      <Pressable onPress={submit} style={[styles.btn, busy && { opacity: 0.6 }]} disabled={busy}>
        <Text style={styles.btnText}>{busy ? 'Signing in…' : 'Sign in'}</Text>
      </Pressable>
      <Link href="/(auth)/signup" style={styles.link}>
        Create an account
      </Link>
      <Text style={styles.hint}>Demo: demo@parkway.app / demo1234</Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: colors.bg },
  brand: { fontSize: 28, fontWeight: '800', color: colors.brand, textAlign: 'center', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 24, textAlign: 'center', color: colors.ink900 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 14, marginBottom: 12, fontSize: 16 },
  err: { color: colors.danger, marginBottom: 12 },
  btn: { backgroundColor: colors.brand, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 4 },
  btnText: { color: 'white', fontWeight: '700', fontSize: 16 },
  link: { color: colors.brand, textAlign: 'center', marginTop: 18 },
  hint: { color: colors.ink500, textAlign: 'center', marginTop: 18, fontSize: 12 },
});
