import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, TextInput, Alert } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import { api, PaymentMethod } from '../../src/api';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

export default function PaymentMethodsScreen() {
  const { token } = useAuth();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ number: '', exp_month: '', exp_year: '', cvc: '' });

  const load = useCallback(async () => {
    if (!token) return;
    const { payment_methods } = await api.paymentMethods(token);
    setMethods(payment_methods);
  }, [token]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function add() {
    if (!token) return;
    try {
      await api.addPaymentMethod(token, {
        number: form.number.replace(/\s+/g, ''),
        exp_month: Number(form.exp_month),
        exp_year: Number(form.exp_year),
        cvc: form.cvc,
        is_default: methods.length === 0,
      });
      setForm({ number: '', exp_month: '', exp_year: '', cvc: '' });
      setAdding(false);
      load();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  }

  async function remove(id: number) {
    if (!token) return;
    Alert.alert('Remove card?', '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => { await api.deletePaymentMethod(token, id); load(); } },
    ]);
  }

  return (
    <View style={styles.wrap}>
      <Stack.Screen options={{ title: 'Payment methods' }} />
      {adding ? (
        <View style={{ gap: 8, marginBottom: 16 }}>
          <TextInput placeholder="Card number" keyboardType="number-pad" value={form.number} onChangeText={(v) => setForm({ ...form, number: v })} style={styles.input} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput placeholder="MM" keyboardType="number-pad" maxLength={2} value={form.exp_month} onChangeText={(v) => setForm({ ...form, exp_month: v })} style={[styles.input, { flex: 1 }]} />
            <TextInput placeholder="YYYY" keyboardType="number-pad" maxLength={4} value={form.exp_year} onChangeText={(v) => setForm({ ...form, exp_year: v })} style={[styles.input, { flex: 1 }]} />
            <TextInput placeholder="CVC" keyboardType="number-pad" maxLength={4} value={form.cvc} onChangeText={(v) => setForm({ ...form, cvc: v })} style={[styles.input, { flex: 1 }]} />
          </View>
          <Text style={{ color: colors.ink500, fontSize: 12 }}>No real charges. Try 4242 4242 4242 4242.</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setAdding(false)} style={[styles.btn, { backgroundColor: colors.bgAlt, flex: 1 }]}>
              <Text style={{ color: colors.ink700, fontWeight: '700' }}>Cancel</Text>
            </Pressable>
            <Pressable onPress={add} style={[styles.btn, { flex: 1 }]}>
              <Text style={styles.btnText}>Save card</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable onPress={() => setAdding(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add card</Text>
        </Pressable>
      )}
      <FlatList
        data={methods}
        keyExtractor={(m) => String(m.id)}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{item.brand} •••• {item.last4}{item.is_default ? ' · default' : ''}</Text>
              <Text style={styles.sub}>Expires {String(item.exp_month).padStart(2, '0')}/{item.exp_year}</Text>
            </View>
            <Pressable onPress={() => remove(item.id)}>
              <Text style={{ color: colors.danger }}>Remove</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No payment methods yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 16, backgroundColor: colors.bg },
  addBtn: { padding: 14, borderRadius: 10, backgroundColor: colors.ink900, alignItems: 'center', marginBottom: 16 },
  addBtnText: { color: 'white', fontWeight: '700' },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12 },
  btn: { backgroundColor: colors.brand, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  title: { fontWeight: '700', color: colors.ink900 },
  sub: { color: colors.ink500, marginTop: 2, fontSize: 13 },
  sep: { height: 1, backgroundColor: colors.border },
  empty: { textAlign: 'center', color: colors.ink500, padding: 32 },
});
