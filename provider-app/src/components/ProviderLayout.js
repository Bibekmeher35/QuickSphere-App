import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function GradientView({ colors, start, end, style, children }) {
  if (Platform.OS === 'web') {
    return (
      <View style={[style, { background: `linear-gradient(to right, ${colors[0]}, ${colors[1]})` }]}>
        {children}
      </View>
    );
  }
  const LinearGradient = require('expo-linear-gradient').LinearGradient;
  return <LinearGradient colors={colors} start={start} end={end} style={style}>{children}</LinearGradient>;
}

import ProviderBottomNav from './ProviderBottomNav';
import { useAuth } from '../context/AuthContext';

function firstName(fullName) {
  const s = String(fullName || '').trim();
  return s ? s.split(/\s+/)[0] : '';
}

export default function ProviderLayout({ children, subtitle }) {
  const { user } = useAuth();
  const name = firstName(user?.name);

  return (
    <SafeAreaView style={s.safe}>
      <GradientView colors={['#0f766e', '#0d9488']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.header}>
        <View>
          <Text style={s.greeting}>Hi{name ? `, ${name}` : ''} 👋</Text>
          <Text style={s.sub}>{subtitle || 'Service provider'}</Text>
        </View>
        <View style={s.badge}>
          <Text style={s.badgeText}>{(user?.name || 'P').charAt(0).toUpperCase()}</Text>
        </View>
      </GradientView>
      <View style={s.body}>{children}</View>
      <ProviderBottomNav />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f0fdfa' },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0f766e', shadowOpacity: 0.3, shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 }, elevation: 6,
  },
  greeting: { fontSize: 18, fontWeight: '900', color: '#fff' },
  sub: { marginTop: 2, fontSize: 12, color: '#ccfbf1' },
  badge: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
  },
  badgeText: { fontSize: 16, fontWeight: '900', color: '#fff' },
  body: { flex: 1 },
});
