import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProviderBottomNav from './ProviderBottomNav';
import { useAuth } from '../context/AuthContext';

function firstName(fullName) {
  const s = String(fullName || '').trim();
  if (!s) return '';
  return s.split(/\s+/)[0];
}

export default function ProviderLayout({ children, subtitle }) {
  const { user } = useAuth();
  const name = firstName(user?.name);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hi{ name ? `, ${name}` : ''}</Text>
        {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : <Text style={styles.sub}>Service provider</Text>}
      </View>
      <View style={styles.body}>{children}</View>
      <ProviderBottomNav />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f0fdfa' },
  header: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e5e5' },
  greeting: { fontSize: 18, fontWeight: '900', color: '#0f172a' },
  sub: { marginTop: 4, fontSize: 13, color: '#475569' },
  body: { flex: 1 },
});
