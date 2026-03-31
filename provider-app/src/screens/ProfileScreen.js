import React, { useCallback, useState } from 'react';
import {
  Alert, Modal, Platform, Pressable, RefreshControl, ScrollView,
  StyleSheet, Switch, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

// Custom confirmation modal for web (where Alert.alert doesn't support buttons)
function LogoutConfirmModal({ visible, onCancel, onConfirm }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <View style={modal.overlay}>
        <View style={modal.card}>
          <Text style={modal.title}>Sign Out</Text>
          <Text style={modal.message}>Are you sure you want to sign out?</Text>
          <View style={modal.buttons}>
            <Pressable style={[modal.btn, modal.cancelBtn]} onPress={onCancel}>
              <Text style={modal.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={[modal.btn, modal.confirmBtn]} onPress={onConfirm}>
              <Text style={modal.confirmText}>Sign Out</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function EditProfileModal({ visible, onCancel, onSave, locationText, skills, isSaving }) {
  const [loc, setLoc] = useState(locationText || '');
  const [sks, setSks] = useState((skills || []).join(', '));

  React.useEffect(() => {
    if (visible) {
      setLoc(locationText || '');
      setSks((skills || []).join(', '));
    }
  }, [visible, locationText, skills]);

  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <View style={modal.overlay}>
        <View style={modal.card}>
          <Text style={modal.title}>Edit Profile</Text>

          <Text style={modal.label}>Service Area (Location)</Text>
          <TextInput
            style={modal.input}
            value={loc}
            onChangeText={setLoc}
            placeholder="e.g. New York, USA"
            placeholderTextColor="#94a3b8"
          />

          <Text style={modal.label}>Skills (Comma separated)</Text>
          <TextInput
            style={modal.input}
            value={sks}
            onChangeText={setSks}
            placeholder="e.g. Plumber, Electrician"
            placeholderTextColor="#94a3b8"
          />

          <View style={modal.buttons}>
            <Pressable style={[modal.btn, modal.cancelBtn]} onPress={onCancel} disabled={isSaving}>
              <Text style={modal.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={[modal.btn, modal.primaryBtn]} onPress={() => onSave(loc, sks)} disabled={isSaving}>
              <Text style={modal.primaryText}>{isSaving ? 'Saving...' : 'Save'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const modal = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
  },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 24,
    width: '80%', maxWidth: 340,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, elevation: 10,
  },
  title: { fontSize: 18, fontWeight: '800', color: '#0f172a', marginBottom: 8 },
  message: { fontSize: 14, color: '#64748b', lineHeight: 20, marginBottom: 20 },
  buttons: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#f1f5f9' },
  cancelText: { color: '#475569', fontWeight: '700', fontSize: 14 },
  confirmBtn: { backgroundColor: '#DC2626' },
  confirmText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  primaryBtn: { backgroundColor: '#0d9488' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  label: { fontSize: 13, color: '#475569', fontWeight: '700', marginBottom: 6 },
  input: {
    backgroundColor: '#f1f5f9', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: '#0f172a', marginBottom: 16,
  },
});

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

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
    load();
  }, [load]);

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
    setShowLogoutModal(false);
    try {
      await logout();
      // RootNavigator will automatically show the Auth screen
      // when token becomes null — no manual navigation needed.
    } catch (e) {
      console.warn('Logout error:', e);
    }
  }

  function confirmLogout() {
    if (Platform.OS === 'web') {
      setShowLogoutModal(true);
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: performLogout },
      ]);
    }
  }

  async function handleSaveProfile(loc, sks) {
    if (!loc.trim()) return Alert.alert('Error', 'Location cannot be empty');
    try {
      setSavingProfile(true);
      const res = await api.patch('/api/provider/profile', {
        locationText: loc,
        skills: sks
      });
      setProfile(res.data.provider);
      setShowEditModal(false);
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.error || 'Could not update profile');
    } finally {
      setSavingProfile(false);
    }
  }

  const initials = (user?.name || 'P').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <>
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

          <TouchableOpacity style={s.editBtn} onPress={() => setShowEditModal(true)} activeOpacity={0.7}>
            <Text style={s.editBtnText}>✏️ Edit Profile</Text>
          </TouchableOpacity>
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

      <EditProfileModal
        visible={showEditModal}
        locationText={profile?.locationText}
        skills={profile?.skills}
        isSaving={savingProfile}
        onCancel={() => setShowEditModal(false)}
        onSave={handleSaveProfile}
      />

      <LogoutConfirmModal
        visible={showLogoutModal}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={performLogout}
      />
    </>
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
  editBtn: { 
    backgroundColor: '#f1f5f9', paddingHorizontal: 16, paddingVertical: 8, 
    borderRadius: 20, marginTop: 4, borderWidth: 1, borderColor: '#e2e8f0' 
  },
  editBtnText: { color: '#0f172a', fontWeight: '700', fontSize: 13 },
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
