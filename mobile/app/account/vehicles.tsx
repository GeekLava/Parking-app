import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, TextInput, Alert } from 'react-native';
import { Stack, useFocusEffect } from 'expo-router';
import { api, Vehicle } from '../../src/api';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

export default function VehiclesScreen() {
  const { token } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ plate: '', state: '', nickname: '' });

  const load = useCallback(async () => {
    if (!token) return;
    const { vehicles } = await api.vehicles(token);
    setVehicles(vehicles);
  }, [token]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function add() {
    if (!token || !form.plate) return;
    try {
      await api.addVehicle(token, form);
      setForm({ plate: '', state: '', nickname: '' });
      setAdding(false);
      load();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  }

  async function remove(id: number) {
    if (!token) return;
    Alert.alert('Remove vehicle?', '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => { await api.deleteVehicle(token, id); load(); } },
    ]);
  }

  return (
    <View style={styles.wrap}>
      <Stack.Screen options={{ title: 'Vehicles' }} />
      {adding ? (
        <View style={styles.form}>
          <TextInput placeholder="Plate" value={form.plate} onChangeText={(v) => setForm({ ...form, plate: v })} style={styles.input} autoCapitalize="characters" />
          <TextInput placeholder="State" value={form.state} onChangeText={(v) => setForm({ ...form, state: v })} style={styles.input} maxLength={3} autoCapitalize="characters" />
          <TextInput placeholder="Nickname (optional)" value={form.nickname} onChangeText={(v) => setForm({ ...form, nickname: v })} style={styles.input} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable onPress={() => setAdding(false)} style={[styles.btn, { backgroundColor: colors.bgAlt, flex: 1 }]}>
              <Text style={{ color: colors.ink700, fontWeight: '700' }}>Cancel</Text>
            </Pressable>
            <Pressable onPress={add} style={[styles.btn, { flex: 1 }]}>
              <Text style={styles.btnText}>Save</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable onPress={() => setAdding(true)} style={styles.addBtn}>
          <Text style={styles.addBtnText}>+ Add vehicle</Text>
        </Pressable>
      )}
      <FlatList
        data={vehicles}
        keyExtractor={(v) => String(v.id)}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.plate}>{item.plate}{item.state ? ` (${item.state})` : ''}{item.is_default ? ' · default' : ''}</Text>
              <Text style={styles.sub}>{item.nickname || [item.color, item.make, item.model].filter(Boolean).join(' ') || ''}</Text>
            </View>
            <Pressable onPress={() => remove(item.id)}>
              <Text style={{ color: colors.danger }}>Remove</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No vehicles yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 16, backgroundColor: colors.bg },
  addBtn: { padding: 14, borderRadius: 10, backgroundColor: colors.ink900, alignItems: 'center', marginBottom: 16 },
  addBtnText: { color: 'white', fontWeight: '700' },
  form: { gap: 8, marginBottom: 16 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12 },
  btn: { backgroundColor: colors.brand, padding: 14, borderRadius: 10, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  plate: { fontSize: 16, fontWeight: '700', color: colors.ink900 },
  sub: { color: colors.ink500, marginTop: 2, fontSize: 13 },
  sep: { height: 1, backgroundColor: colors.border },
  empty: { textAlign: 'center', color: colors.ink500, padding: 32 },
});
