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
  wrap: { flex: 1, padding: 24, justifyContent: 'center', gap: 16, backgroundColor: '#f7f7f7' },
  title: { fontSize: 22, fontWeight: '900', color: '#111' },
  body: { fontSize: 16, color: '#444', lineHeight: 22 },
  role: { fontWeight: '900', textTransform: 'capitalize' },
  hint: { fontSize: 14, color: '#666', lineHeight: 20 },
  btn: { marginTop: 8, backgroundColor: '#111', paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
