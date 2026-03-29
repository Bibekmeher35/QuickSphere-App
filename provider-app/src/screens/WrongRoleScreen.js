import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../context/AuthContext';

export default function WrongRoleScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Wrong app</Text>
      <Text style={styles.body}>
        Signed in as <Text style={styles.em}>{user?.role}</Text>. Use the customer app or admin panel instead.
      </Text>
      <Pressable style={styles.btn} onPress={() => logout()}>
        <Text style={styles.btnText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 24, justifyContent: 'center', gap: 16, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '900' },
  body: { fontSize: 16, color: '#475569', lineHeight: 22 },
  em: { fontWeight: '900', textTransform: 'capitalize' },
  btn: { backgroundColor: '#0f766e', padding: 14, borderRadius: 14, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '800' },
});
