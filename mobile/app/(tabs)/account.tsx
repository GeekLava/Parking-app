import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../src/auth';
import { colors } from '../../src/theme';

export default function AccountTab() {
  const { user, signOut } = useAuth();
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.h1}>Account</Text>
      {user && (
        <View style={styles.card}>
          <Text style={styles.name}>{user.first_name} {user.last_name}</Text>
          <Text style={styles.sub}>{user.email}</Text>
          {user.phone && <Text style={styles.sub}>{user.phone}</Text>}
        </View>
      )}

      <Section title="Settings">
        <LinkRow href="/account/vehicles" label="Vehicles" />
        <LinkRow href="/account/payment-methods" label="Payment methods" />
      </Section>

      <Section title="Support">
        <LinkRow href="/help" label="Help center" />
      </Section>

      <Pressable onPress={signOut} style={styles.signOut}>
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
      <Text style={styles.version}>Parkway 0.1.0</Text>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 24 }}>
      <Text style={styles.section}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function LinkRow({ href, label }: { href: any; label: string }) {
  return (
    <Link href={href} asChild>
      <Pressable style={styles.linkRow}>
        <Text style={styles.linkLabel}>{label}</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 60 },
  h1: { fontSize: 22, fontWeight: '700', color: colors.ink900, marginVertical: 8 },
  card: { backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 16 },
  name: { fontSize: 17, fontWeight: '700', color: colors.ink900 },
  sub: { color: colors.ink500, marginTop: 2 },
  section: { color: colors.ink500, marginBottom: 8, textTransform: 'uppercase', fontSize: 12 },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12 },
  linkLabel: { fontSize: 16, color: colors.ink900 },
  chevron: { color: colors.ink500, fontSize: 20 },
  signOut: { marginTop: 32, padding: 14, alignItems: 'center', borderRadius: 10, backgroundColor: colors.bgAlt },
  signOutText: { color: colors.danger, fontWeight: '700' },
  version: { color: colors.ink500, textAlign: 'center', marginTop: 16, fontSize: 12 },
});
