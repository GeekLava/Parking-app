import { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api, Session } from '../../src/api';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

function timeRemaining(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  const m = Math.floor(ms / 60000);
  const h = Math.floor(m / 60);
  const mm = m % 60;
  return h > 0 ? `${h}h ${mm}m` : `${mm}m`;
}

export default function ActiveTab() {
  const { token } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [, force] = useState(0);

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const { sessions } = await api.activeSessions(token);
      setSessions(sessions);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(useCallback(() => { load(); }, [load]));
  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);

  async function extend(id: number) { await api.extendSession(token!, id, 30); load(); }
  async function stop(id: number) { await api.stopSession(token!, id); load(); }

  if (loading) return <ActivityIndicator color={colors.brand} style={{ marginTop: 80 }} />;

  return (
    <FlatList
      contentContainerStyle={{ padding: 16, gap: 12 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />}
      data={sessions}
      keyExtractor={(s) => String(s.id)}
      ListEmptyComponent={<Text style={styles.empty}>No active sessions. Use the Park tab to start one.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Zone {item.zone_number}</Text>
              <Text style={styles.sub}>{item.zone_name} · {item.city}</Text>
              <Text style={styles.sub}>{item.plate}{item.plate_state ? ` (${item.plate_state})` : ''}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.time}>{timeRemaining(item.expires_at)}</Text>
              <Text style={styles.sub}>${(item.total_cents / 100).toFixed(2)}</Text>
            </View>
          </View>
          <View style={styles.btnRow}>
            <Pressable onPress={() => extend(item.id)} style={styles.btnSecondary}>
              <Text style={styles.btnSecondaryText}>+30 min</Text>
            </Pressable>
            <Pressable onPress={() => stop(item.id)} style={styles.btnDanger}>
              <Text style={styles.btnDangerText}>Stop</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 16, backgroundColor: colors.bg },
  title: { fontWeight: '700', fontSize: 16, color: colors.ink900 },
  sub: { color: colors.ink500, marginTop: 2, fontSize: 13 },
  time: { fontWeight: '700', fontSize: 18, color: colors.brand },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  btnSecondary: { flex: 1, borderWidth: 1, borderColor: colors.brand, borderRadius: 10, padding: 10, alignItems: 'center' },
  btnSecondaryText: { color: colors.brand, fontWeight: '700' },
  btnDanger: { flex: 1, backgroundColor: colors.bgAlt, borderRadius: 10, padding: 10, alignItems: 'center' },
  btnDangerText: { color: colors.ink700, fontWeight: '700' },
  empty: { textAlign: 'center', color: colors.ink500, padding: 32 },
});
