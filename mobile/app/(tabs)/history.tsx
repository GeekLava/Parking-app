import { useCallback, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api, Session } from '../../src/api';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

function fmt(iso: string) {
  return new Date(iso).toLocaleString();
}

export default function HistoryTab() {
  const { token } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(useCallback(() => {
    if (!token) return;
    api.history(token).then(({ sessions }) => setSessions(sessions)).finally(() => setLoading(false));
  }, [token]));

  if (loading) return <ActivityIndicator color={colors.brand} style={{ marginTop: 80 }} />;

  return (
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={sessions}
      keyExtractor={(s) => String(s.id)}
      ItemSeparatorComponent={() => <View style={styles.sep} />}
      ListEmptyComponent={<Text style={styles.empty}>No sessions yet.</Text>}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Zone {item.zone_number} · {item.zone_name}</Text>
            <Text style={styles.sub}>{item.plate} · {fmt(item.started_at)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.title}>${(item.total_cents / 100).toFixed(2)}</Text>
            <Text style={styles.status}>{item.status.toUpperCase()}</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  title: { fontWeight: '600', color: colors.ink900 },
  sub: { color: colors.ink500, fontSize: 13, marginTop: 2 },
  status: { color: colors.ink500, fontSize: 11, marginTop: 2 },
  sep: { height: 1, backgroundColor: colors.border },
  empty: { textAlign: 'center', color: colors.ink500, padding: 32 },
});
