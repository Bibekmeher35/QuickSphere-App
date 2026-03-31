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

export default function BottomNav() {
  const navigation = useNavigation();
  const route = useRoute();
  const { logout } = useAuth();

  const isHistory = route.name === 'BookingHistory';
  const isCategory = !isHistory;

  async function onLogout() {
    await logout();
    // Navigation handled automatically by RootNavigator when auth state changes
  }

  return (
    <View style={styles.wrap}>
      <NavButton label="Services" active={isCategory} onPress={() => navigation.navigate('Category')} />
      <NavButton label="History" active={isHistory} onPress={() => navigation.navigate('BookingHistory')} />
      <NavButton label="Logout" active={false} onPress={onLogout} />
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
    justifyContent: 'center',
  },
  btnActive: {
    backgroundColor: '#111',
    borderColor: '#111',
  },
  btnText: {
    fontWeight: '800',
    color: '#111',
  },
  btnTextActive: {
    color: '#fff',
  },
});

