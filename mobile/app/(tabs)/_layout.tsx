import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../src/theme';

function tabIcon(label: string) {
  return ({ color }: { color: string }) => (
    <Text style={{ color, fontSize: 18 }}>{label}</Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.ink500,
        headerStyle: { backgroundColor: colors.bg },
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Park', tabBarIcon: tabIcon('P') }} />
      <Tabs.Screen name="active" options={{ title: 'Active', tabBarIcon: tabIcon('●') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: tabIcon('⟳') }} />
      <Tabs.Screen name="account" options={{ title: 'Account', tabBarIcon: tabIcon('☰') }} />
    </Tabs>
  );
}
