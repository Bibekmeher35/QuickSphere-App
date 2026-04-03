import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function GradientView({ colors, start, end, style, children }) {
  if (Platform.OS === 'web') {
    return (
      <View style={[style, { background: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})` }]}>
        {children}
      </View>
    );
  }
  const LinearGradient = require('expo-linear-gradient').LinearGradient;
  return <LinearGradient colors={colors} start={start} end={end} style={style}>{children}</LinearGradient>;
}

import ProviderBottomNav from './ProviderBottomNav';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

function firstName(fullName) {
  const s = String(fullName || '').trim();
  return s ? s.split(/\s+/)[0] : '';
}

export default function ProviderLayout({ children, subtitle }) {
  const { user } = useAuth();
  const name = firstName(user?.name);

  return (
    <SafeAreaView style={s.safe}>
      <GradientView colors={['#0f766e', '#14b8a6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.header}>
        {/* Decorative floating elements */}
        <View style={s.decoration}>
          <Ionicons name="cash" size={28} color="#ffffff" style={[s.decoEmoji, { top: -2, left: 60, opacity: 0.15 }]} />
          <Ionicons name="wallet" size={22} color="#ffffff" style={[s.decoEmoji, { top: 8, right: 70, opacity: 0.12 }]} />
          <Ionicons name="card" size={18} color="#ffffff" style={[s.decoEmoji, { bottom: -2, left: 120, opacity: 0.1 }]} />
        </View>

        <View style={{ zIndex: 2 }}>
          <Text style={s.greeting}>Hi{name ? `, ${name}` : ''} 👋</Text>
          <Text style={s.sub}>{subtitle || 'Service provider'}</Text>
        </View>

        {/* Avatar with badge */}
        <View style={s.avatarContainer}>
          <View style={s.badge}>
            <Text style={s.badgeText}>{(user?.name || 'P').charAt(0).toUpperCase()}</Text>
          </View>
          <View style={s.notifBadge}>
            <Text style={s.notifText}>●</Text>
          </View>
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
    paddingVertical: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
    shadowColor: '#0f766e', shadowOpacity: 0.35, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 8,
  },
  decoration: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  decoEmoji: {
    position: 'absolute',
  },
  greeting: { fontSize: 22, fontWeight: '900', color: '#fff', letterSpacing: -0.3 },
  sub: { marginTop: 3, fontSize: 13, color: '#ccfbf1', fontWeight: '600' },
  avatarContainer: {
    zIndex: 2,
    position: 'relative',
  },
  badge: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  badgeText: { fontSize: 18, fontWeight: '900', color: '#fff' },
  notifBadge: {
    position: 'absolute', top: -2, right: -2,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: '#22c55e',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#0f766e',
  },
  notifText: { fontSize: 6, color: '#fff' },
  body: { flex: 1 },
});
