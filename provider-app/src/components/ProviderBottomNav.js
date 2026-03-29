import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';

import { useAuth } from '../context/AuthContext';

function NavButton({ label, active, onPress }) {
  return (
    <Pressable style={[styles.btn, active ? styles.btnActive : null]} onPress={onPress}>
      <Text style={[styles.btnText, active ? styles.btnTextActive : null]}>{label}</Text>
    </Pressable>
  );
}

export default function ProviderBottomNav() {
  const navigation = useNavigation();
  const route = useRoute();
  const { logout } = useAuth();

  const isJobs = route.name === 'ProviderBookings' || route.name === 'ProviderBookingDetail';
  const isEarn = route.name === 'Earnings';

  return (
    <View style={styles.wrap}>
      <NavButton label="Jobs" active={isJobs} onPress={() => navigation.navigate('ProviderBookings')} />
      <NavButton label="Earnings" active={isEarn} onPress={() => navigation.navigate('Earnings')} />
      <NavButton
        label="Logout"
        active={false}
        onPress={() => {
          logout();
          navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fff',
    gap: 10,
  },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    alignItems: 'center',
  },
  btnActive: { backgroundColor: '#0f766e', borderColor: '#0f766e' },
  btnText: { fontWeight: '800', color: '#111' },
  btnTextActive: { color: '#fff' },
});
