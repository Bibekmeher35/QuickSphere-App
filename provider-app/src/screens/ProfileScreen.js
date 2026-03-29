import React, { useCallback, useState } from 'react';
import {
  Alert, RefreshControl, ScrollView,
  StyleSheet, Switch, Text, TouchableOpacity, View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const r = await api.get('/api/provider/profile');
      setProfile(r.data.provider);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    load();
    return unsub;
  }, [navigation, load]);

  async function toggleAvailability() {
    if (!profile) return;
    try {
      setToggling(true);
      await api.patch('/api/provider/profile/availability', { available: !profile.available });
      setProfile(p => ({ ...p, available: !p.available }));
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.error || 'Could not update availability');
    } finally {
      setToggling(false);
    }
  }

  async function performLogout() {
    try {
      await logout();
      navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
    } catch {
      Alert.alert('Sign Out Failed', 'Please try again.');
    }
  }

  function confirmLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: performLogout },
    ]);
  }

  const initials = (user?.name || 'P').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <ScrollView
      contentContainerStyle={s.wrap}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#0d9488" />}
    >
      {/* Avatar + name */}
      <View style={s.avatarSection}>
        <LinearGradient colors={['#0d9488', '#0f766e']} style={s.avatar}>
          <Text style={s.avatarText}>{initials}</Text>
        </LinearGradient>
        <Text style={s.name}>{user?.name || '—'}</Text>
        <Text style={s.email}>{user?.email || '—'}</Text>
        {profile && (
          <View style={[s.approvalBadge, profile.approved ? s.approvedBadge : s.pendingBadge]}>
            <Text style={[s.approvalText, profile.approved ? s.approvedText : s.pendingText]}>
              {profile.approved ? '✅ Approved Provider' : '⏳ Pending Approval'}
            </Text>
          </View>
        )}
      </View>

      {/* Availability toggle */}
      {profile && (
        <View style={s.card}>
          <View style={s.cardRow}>
            <View>
              <Text style={s.cardTitle}>Availability</Text>
              <Text style={s.cardSub}>{profile.available ? 'You are accepting new jobs' : 'You are not accepting jobs'}</Text>
            </View>
            <Switch
              value={!!profile.available}
              onValueChange={toggleAvailability}
              disabled={toggling}
              trackColor={{ false: '#e2e8f0', true: '#0d9488' }}
              thumbColor={profile.available ? '#fff' : '#f4f3f4'}
            />
          </View>
        </View>
      )}

      {/* Skills */}
      {profile?.skills?.length > 0 && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Skills</Text>
          <View style={s.skillsWrap}>
            {profile.skills.map((sk, i) => (
              <View key={i} style={s.skillChip}>
                <Text style={s.skillText}>{sk}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Service area */}
      {profile?.locationText && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Service Area</Text>
          <Text style={s.cardVal}>📍 {profile.locationText}</Text>
        </View>
      )}

      {/* Stats */}
      {profile && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Quick Stats</Text>
          <View style={s.statsRow}>
            <View style={s.statItem}>
              <Text style={s.statVal}>{profile.totalJobs ?? 0}</Text>
              <Text style={s.statLabel}>Total Jobs</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statItem}>
              <Text style={s.statVal}>₹{profile.totalEarnings ?? 0}</Text>
              <Text style={s.statLabel}>Earned</Text>
            </View>
            <View style={s.statDivider} />
            <View style={s.statItem}>
              <Text style={s.statVal}>{profile.rating ? profile.rating.toFixed(1) : '—'}</Text>
              <Text style={s.statLabel}>Rating</Text>
            </View>
          </View>
        </View>
      )}

      {/* Logout */}
      <TouchableOpacity style={s.logoutBtn} onPress={confirmLogout} activeOpacity={0.8}>
        <Text style={s.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, gap: 14, backgroundColor: '#f0fdfa', flexGrow: 1 },
  avatarSection: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#0d9488', shadowOpacity: 0.4, shadowRadius: 12, elevation: 6,
  },
  avatarText: { fontSize: 28, fontWeight: '900', color: '#fff' },
  name: { fontSize: 22, fontWeight: '900', color: '#0f172a' },
  email: { fontSize: 14, color: '#64748b' },
  approvalBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 4 },
  approvedBadge: { backgroundColor: '#f0fdf4' },
  pendingBadge: { backgroundColor: '#fff7ed' },
  approvalText: { fontSize: 13, fontWeight: '700' },
  approvedText: { color: '#065f46' },
  pendingText: { color: '#9a3412' },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
    gap: 10,
  },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: '800', color: '#0f172a' },
  cardSub: { fontSize: 12, color: '#64748b', marginTop: 2 },
  cardVal: { fontSize: 14, color: '#334155', fontWeight: '600' },
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillChip: {
    backgroundColor: '#f0fdfa', borderWidth: 1, borderColor: '#99f6e4',
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
  },
  skillText: { fontSize: 13, color: '#0f766e', fontWeight: '600' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  statItem: { alignItems: 'center', flex: 1 },
  statVal: { fontSize: 20, fontWeight: '900', color: '#0f766e' },
  statLabel: { fontSize: 11, color: '#94a3b8', marginTop: 2, fontWeight: '600' },
  statDivider: { width: 1, height: 36, backgroundColor: '#e2e8f0' },
  logoutBtn: {
    backgroundColor: '#fff', borderRadius: 14, padding: 16,
    alignItems: 'center', borderWidth: 1.5, borderColor: '#fecaca',
    marginTop: 4,
  },
  logoutText: { color: '#DC2626', fontWeight: '700', fontSize: 15 },
});
