import { useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { api, Vehicle, Zone } from '../../src/api';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

const PRESETS = [30, 60, 120, 180];

export default function ZoneDetail() {
  const { zoneNumber } = useLocalSearchParams<{ zoneNumber: string }>();
  const router = useRouter();
  const { token } = useAuth();
  const [zone, setZone] = useState<Zone | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicleId, setVehicleId] = useState<number | null>(null);
  const [minutes, setMinutes] = useState(60);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!zoneNumber || !token) return;
    api.zone(zoneNumber).then(({ zone }) => setZone(zone)).catch((e) => setErr(e.message));
    api.vehicles(token).then(({ vehicles }) => {
      setVehicles(vehicles);
      const def = vehicles.find((v) => v.is_default) || vehicles[0];
      if (def) setVehicleId(def.id);
    });
  }, [zoneNumber, token]);

  if (!zone) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.brand} />
      </View>
    );
  }

  const cost = Math.round((zone.hourly_rate_cents * minutes) / 60);
  const limited = Math.min(minutes, zone.max_minutes);

  async function start() {
    if (!token || !vehicleId) return;
    setBusy(true);
    setErr(null);
    try {
      await api.startSession(token, { zone_number: zone.zone_number, vehicle_id: vehicleId, minutes: limited });
      router.replace('/(tabs)/active');
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Stack.Screen options={{ title: `Zone ${zone.zone_number}` }} />
      <Text style={styles.zoneName}>{zone.name}</Text>
      <Text style={styles.zoneSub}>{zone.address} · {zone.city}</Text>
      <Text style={styles.zoneSub}>${(zone.hourly_rate_cents / 100).toFixed(2)} / hour · max {zone.max_minutes} min</Text>
      {zone.enforcement_hours && <Text style={styles.zoneSub}>Enforced: {zone.enforcement_hours}</Text>}

      <Text style={styles.section}>Duration</Text>
      <View style={styles.presets}>
        {PRESETS.filter((p) => p <= zone.max_minutes).map((p) => {
          const active = minutes === p;
          return (
            <Pressable key={p} onPress={() => setMinutes(p)} style={[styles.preset, active && styles.presetActive]}>
              <Text style={[styles.presetText, active && styles.presetTextActive]}>
                {p < 60 ? `${p}m` : `${p / 60}h`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.section}>Vehicle</Text>
      <View style={styles.vehicles}>
        {vehicles.map((v) => {
          const active = v.id === vehicleId;
          return (
            <Pressable key={v.id} onPress={() => setVehicleId(v.id)} style={[styles.vehicle, active && styles.vehicleActive]}>
              <Text style={[styles.vehiclePlate, active && { color: colors.brand }]}>{v.plate}</Text>
              <Text style={styles.vehicleSub}>{v.nickname || [v.color, v.make, v.model].filter(Boolean).join(' ')}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>${(cost / 100).toFixed(2)}</Text>
      </View>
      {err && <Text style={styles.err}>{err}</Text>}

      <Pressable disabled={busy || !vehicleId} onPress={start} style={[styles.btn, (busy || !vehicleId) && { opacity: 0.6 }]}>
        <Text style={styles.btnText}>{busy ? 'Starting…' : 'Start session'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 60 },
  zoneName: { fontSize: 22, fontWeight: '700', color: colors.ink900 },
  zoneSub: { color: colors.ink500, marginTop: 4 },
  section: { fontWeight: '700', color: colors.ink900, marginTop: 24, marginBottom: 8 },
  presets: { flexDirection: 'row', gap: 8 },
  preset: { flex: 1, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.border, alignItems: 'center' },
  presetActive: { borderColor: colors.brand, backgroundColor: '#eef6ff' },
  presetText: { color: colors.ink700, fontWeight: '600' },
  presetTextActive: { color: colors.brand },
  vehicles: { gap: 8 },
  vehicle: { padding: 14, borderRadius: 10, borderWidth: 1, borderColor: colors.border },
  vehicleActive: { borderColor: colors.brand, backgroundColor: '#eef6ff' },
  vehiclePlate: { fontSize: 16, fontWeight: '700', color: colors.ink900 },
  vehicleSub: { color: colors.ink500, marginTop: 2, fontSize: 13 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border },
  totalLabel: { color: colors.ink500 },
  totalValue: { fontSize: 22, fontWeight: '700', color: colors.ink900 },
  btn: { backgroundColor: colors.brand, borderRadius: 10, padding: 16, alignItems: 'center', marginTop: 20 },
  btnText: { color: 'white', fontWeight: '700', fontSize: 16 },
  err: { color: colors.danger, marginTop: 12 },
});
