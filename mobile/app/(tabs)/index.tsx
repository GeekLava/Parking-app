import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { api, Zone } from '../../src/api';
import { colors } from '../../src/theme';

export default function ParkScreen() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  async function load(query?: string) {
    setLoading(true);
    setErr(null);
    try {
      const { zones } = await api.zones(query);
      setZones(zones);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <View style={styles.wrap}>
      <Text style={styles.h1}>Find a zone</Text>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Zone number, city, or address"
          value={q}
          onChangeText={setQ}
          onSubmitEditing={() => load(q)}
          returnKeyType="search"
        />
        <Pressable onPress={() => load(q)} style={styles.searchBtn}>
          <Text style={styles.searchBtnText}>Find</Text>
        </Pressable>
      </View>
      {err && <Text style={styles.err}>{err}</Text>}
      {loading ? (
        <ActivityIndicator color={colors.brand} style={{ marginTop: 24 }} />
      ) : (
        <FlatList
          data={zones}
          keyExtractor={(z) => String(z.id)}
          contentContainerStyle={{ paddingBottom: 40 }}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          ListEmptyComponent={<Text style={styles.empty}>No zones match.</Text>}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/zone/${item.zone_number}`)}
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.bgAlt }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Zone {item.zone_number}</Text>
                <Text style={styles.rowSub}>{item.name} · {item.city}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.price}>${(item.hourly_rate_cents / 100).toFixed(2)}/hr</Text>
                <Text style={styles.rowSub}>max {item.max_minutes}m</Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 16, backgroundColor: colors.bg },
  h1: { fontSize: 22, fontWeight: '700', marginVertical: 8, color: colors.ink900 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  input: { flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: 10, padding: 12 },
  searchBtn: { backgroundColor: colors.ink900, borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center' },
  searchBtnText: { color: 'white', fontWeight: '700' },
  err: { color: colors.danger, marginVertical: 8 },
  row: { flexDirection: 'row', paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '600', color: colors.ink900 },
  rowSub: { color: colors.ink500, marginTop: 2, fontSize: 13 },
  price: { fontSize: 15, fontWeight: '700', color: colors.brand },
  sep: { height: 1, backgroundColor: colors.border },
  empty: { color: colors.ink500, padding: 24, textAlign: 'center' },
});
