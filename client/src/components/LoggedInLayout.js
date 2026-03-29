import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BottomNav from './BottomNav';
import { useAuth } from '../context/AuthContext';

function firstName(fullName) {
  const s = String(fullName || '').trim();
  if (!s) return '';
  return s.split(/\s+/)[0];
}

export default function LoggedInLayout({ children }) {
  const { user } = useAuth();
  const name = firstName(user?.name);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hi{ name ? `, ${name}` : ''}.</Text>
        <Text style={styles.roleLine}>Customer · Book local services</Text>
      </View>

      <View style={styles.body}>{children}</View>
      <BottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f7f7f7' },
  header: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  greeting: { fontSize: 18, fontWeight: '900' },
  roleLine: { marginTop: 4, fontSize: 12, color: '#64748b', fontWeight: '600' },
  body: { flex: 1 },
});

