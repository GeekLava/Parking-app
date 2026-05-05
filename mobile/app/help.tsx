import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { colors } from '../src/theme';

const faqs = [
  { q: 'How do I start a session?', a: 'Find your zone in the Park tab, choose a duration, and tap Start.' },
  { q: 'Can I extend my time?', a: 'Yes — open the Active tab and tap +30 min. Some zones have a posted maximum.' },
  { q: 'Got a ticket?', a: 'Email a photo of the ticket to support@parkway.app along with the time and zone.' },
];

export default function Help() {
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Stack.Screen options={{ title: 'Help' }} />
      <Text style={styles.h1}>Help center</Text>
      {faqs.map((f) => (
        <View key={f.q} style={styles.item}>
          <Text style={styles.q}>{f.q}</Text>
          <Text style={styles.a}>{f.a}</Text>
        </View>
      ))}
      <Text style={styles.contact}>Need more help? support@parkway.app</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16 },
  h1: { fontSize: 22, fontWeight: '700', marginBottom: 16, color: colors.ink900 },
  item: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  q: { fontWeight: '700', color: colors.ink900 },
  a: { color: colors.ink500, marginTop: 6 },
  contact: { marginTop: 24, color: colors.ink500, textAlign: 'center' },
});
