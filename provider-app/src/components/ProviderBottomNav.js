import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { name: 'ProviderBookings', label: 'Jobs', icon: '📋' },
  { name: 'Earnings',         label: 'Earnings', icon: '💰' },
  { name: 'Profile',          label: 'Profile', icon: '👤' },
  { name: 'Logout',           label: 'Logout', icon: '🚪' },
];

function Tab({ icon, label, active, onPress }) {
  return (
    <Pressable style={s.tab} onPress={onPress} android_ripple={{ color: '#e2e8f0', borderless: true }}>
      <Text style={[s.icon, active && s.iconActive]}>{icon}</Text>
      <Text style={[s.label, active && s.labelActive]}>{label}</Text>
      {active && <View style={s.indicator} />}
    </Pressable>
  );
}

export default function ProviderBottomNav() {
  const navigation = useNavigation();
  const route = useRoute();
  const { logout } = useAuth();

  function isActive(tabName) {
    if (tabName === 'ProviderBookings') return route.name === 'ProviderBookings' || route.name === 'ProviderBookingDetail';
    return route.name === tabName;
  }

  async function performLogout() {
    try {
      await logout();
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Auth' }],
        })
      );
    } catch {
      Alert.alert('Sign Out Failed', 'Please try again.');
    }
  }

  function handlePress(tabName) {
    if (tabName === 'Logout') {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: performLogout },
      ]);
    } else {
      navigation.navigate(tabName);
    }
  }

  return (
    <View style={s.wrap}>
      {TABS.map(t => (
        <Tab
          key={t.name}
          icon={t.icon}
          label={t.label}
          active={isActive(t.name)}
          onPress={() => handlePress(t.name)}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderTopWidth: 1, borderTopColor: '#e2e8f0',
    paddingHorizontal: 8, paddingVertical: 6,
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 }, elevation: 8,
  },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 6,
    borderRadius: 12, position: 'relative',
  },
  icon: { fontSize: 20, opacity: 0.45 },
  iconActive: { opacity: 1 },
  label: { fontSize: 11, fontWeight: '600', color: '#94a3b8', marginTop: 3 },
  labelActive: { color: '#0f766e', fontWeight: '800' },
  indicator: {
    position: 'absolute', bottom: 0,
    width: 20, height: 3,
    backgroundColor: '#0f766e', borderRadius: 2,
  },
});
