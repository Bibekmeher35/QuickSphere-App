import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../context/AuthContext';

export default function WrongRoleScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Wrong app for this account</Text>
      <Text style={styles.body}>
        You are signed in as <Text style={styles.role}>{user?.role}</Text>. This app is for customers only.
      </Text>
      <Text style={styles.hint}>
        Use the Provider mobile app for provider accounts, or the Admin web panel for admin accounts.
      </Text>
      <Pressable style={styles.btn} onPress={() => logout()}>
        <Text style={styles.btnText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 24, justifyContent: 'center', gap: 16, backgroundColor: '#FFFFFF' },
  title: { fontSize: 24, fontWeight: '900', color: '#000000', letterSpacing: -0.5 },
  body: { fontSize: 16, color: '#4B5563', lineHeight: 24, fontWeight: '600' },
  role: { fontWeight: '900', textTransform: 'capitalize', color: '#000000' },
  hint: { fontSize: 14, color: '#6B7280', lineHeight: 22, fontWeight: '600' },
  btn: { marginTop: 16, backgroundColor: '#000000', paddingVertical: 18, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16, letterSpacing: 0.5 },
});
