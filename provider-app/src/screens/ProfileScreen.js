import React, { useCallback, useState } from 'react';
import {
  Alert, Modal, Platform, Pressable, RefreshControl, ScrollView,
  StyleSheet, Switch, Text, TextInput, TouchableOpacity, View, Image
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Mapbox from '@rnmapbox/maps';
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

const TEAL = '#0d9488';
const TEAL_BG = '#f0fdfa';

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: '#fff', borderRadius: 16, padding: 24,
    width: '85%', maxWidth: 360,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, elevation: 10,
    gap: 4,
  },
  title: { fontSize: 18, fontWeight: '900', color: '#0f172a', marginBottom: 4 },
  message: { fontSize: 14, color: '#64748b', lineHeight: 20, marginBottom: 16 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 8 },
  btn: { flex: 1, paddingVertical: 13, borderRadius: 10, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#f1f5f9' },
  cancelText: { color: '#475569', fontWeight: '700', fontSize: 14 },
  confirmBtn: { backgroundColor: '#DC2626' },
  confirmText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  primaryBtn: { backgroundColor: TEAL },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  label: { fontSize: 13, color: '#475569', fontWeight: '700', marginBottom: 6, marginTop: 8 },
  input: {
    backgroundColor: '#f1f5f9', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: '#0f172a', borderWidth: 1, borderColor: '#e2e8f0',
  },
});

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();
  const route = useRoute();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Handle returning from ProviderMapPickerScreen
  React.useEffect(() => {
    if (route.params?.selectedCoords && route.params?.selectedAddress) {
      handleSaveProfile(
        route.params.selectedAddress,
        profile?.skills?.join(', ') || '',
        route.params.selectedCoords
      );
      // Clear params so it doesn't re-trigger on subsequent renders
      navigation.setParams({ selectedCoords: null, selectedAddress: null });
    }
  }, [route.params?.selectedCoords, route.params?.selectedAddress]);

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
    const newValue = !profile.available;
    try {
      setToggling(true);
      // Optimistically update UI immediately
      setProfile(p => ({ ...p, available: newValue }));
      // Persist to server
      await api.patch('/api/provider/profile/availability', { available: newValue });
      // Re-fetch from server to confirm the saved value (source of truth)
      const r = await api.get('/api/provider/profile');
      setProfile(r.data.provider);
    } catch (e) {
      // Revert the optimistic update on failure
      setProfile(p => ({ ...p, available: !newValue }));
      Alert.alert('Error', e?.response?.data?.error || 'Could not update availability. Please try again.');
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

  async function handleSaveProfile(loc, sks, coords = null) {
    if (!loc.trim()) return Alert.alert('Error', 'Location cannot be empty');
    try {
      setSavingProfile(true);
      const payload = {
        locationText: loc,
        skills: sks
      };
      if (coords) {
        payload.locationCoordinates = coords;
      }
      const res = await api.patch('/api/provider/profile', payload);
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
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={TEAL} />}
      >
        {/* Avatar + name */}
        <View style={s.avatarSection}>
          <View style={s.avatarCircle}>
            <Text style={s.avatarText}>{initials}</Text>
          </View>
          <Text style={s.name}>{user?.name || '—'}</Text>
          <Text style={s.email}>{user?.email || '—'}</Text>
          {user?.phone ? <Text style={s.phone}>📞 {user.phone}</Text> : null}

          <TouchableOpacity style={s.editBtn} onPress={() => setShowEditModal(true)} activeOpacity={0.7}>
            <Text style={s.editBtnText}>✏️  Edit Profile</Text>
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
        {profile && (
          <View style={s.card}>
            <Text style={s.cardTitle}>Service Area</Text>
            
            {profile.locationCoordinates && profile.locationCoordinates.length === 2 ? (
              <View style={s.mapPreviewContainer}>
                <Mapbox.MapView
                  style={s.mapPreview}
                  scrollEnabled={false}
                  zoomEnabled={false}
                  pitchEnabled={false}
                  rotateEnabled={false}
                  logoEnabled={false}
                  attributionEnabled={false}
                >
                  <Mapbox.Camera
                    defaultSettings={{
                      centerCoordinate: profile.locationCoordinates,
                      zoomLevel: 13,
                    }}
                  />
                  <Mapbox.PointAnnotation
                    id="provider-loc"
                    coordinate={profile.locationCoordinates}
                  >
                    <View style={s.minimapPin}>
                      <Text style={s.minimapPinIcon}>📍</Text>
                    </View>
                  </Mapbox.PointAnnotation>
                </Mapbox.MapView>
              </View>
            ) : null}

            {profile.locationText && (
              <Text style={s.cardVal}>📍 {profile.locationText}</Text>
            )}

            <TouchableOpacity 
              style={s.mapBtn} 
              onPress={() => navigation.navigate('ProviderMapPicker', {
                initialCoords: profile.locationCoordinates?.length === 2 ? profile.locationCoordinates : null,
                initialText: profile.locationText
              })}
              activeOpacity={0.8}
            >
              <Text style={s.mapBtnIcon}>🗺️</Text>
              <Text style={s.mapBtnText}>Set Location on Map</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats — use real API fields: ratingAvg, ratingCount */}
        {profile && (
          <View style={s.card}>
            <Text style={s.cardTitle}>Quick Stats</Text>
            <View style={s.statsRow}>
              <View style={s.statItem}>
                <Text style={s.statVal}>
                  {profile.ratingAvg > 0 ? profile.ratingAvg.toFixed(1) : '—'}
                </Text>
                <Text style={s.statLabel}>Rating ★</Text>
              </View>
              <View style={s.statDivider} />
              <View style={s.statItem}>
                <Text style={s.statVal}>{profile.ratingCount ?? 0}</Text>
                <Text style={s.statLabel}>Reviews</Text>
              </View>
              <View style={s.statDivider} />
              <View style={s.statItem}>
                <Text style={s.statVal}>
                  {profile.available ? '🟢' : '🔴'}
                </Text>
                <Text style={s.statLabel}>{profile.available ? 'Online' : 'Offline'}</Text>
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
  wrap: { padding: 16, gap: 14, backgroundColor: '#F9FAFB', flexGrow: 1 },

  // Avatar
  avatarSection: { alignItems: 'center', gap: 8, paddingVertical: 20 },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: TEAL_BG,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 3, borderColor: '#99f6e4',
    shadowColor: TEAL, shadowOpacity: 0.25, shadowRadius: 12, elevation: 5,
  },
  avatarText: { fontSize: 28, fontWeight: '900', color: TEAL },
  name:  { fontSize: 22, fontWeight: '900', color: '#0f172a' },
  email: { fontSize: 14, color: '#64748b', fontWeight: '500' },
  phone: { fontSize: 13, color: '#94a3b8', fontWeight: '500' },
  editBtn: {
    backgroundColor: '#FFFFFF', paddingHorizontal: 18, paddingVertical: 9,
    borderRadius: 20, marginTop: 6, borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  editBtnText: { color: '#0f172a', fontWeight: '700', fontSize: 13 },
  approvalBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 6 },
  approvedBadge: { backgroundColor: '#f0fdf4', borderWidth: 1, borderColor: '#bbf7d0' },
  pendingBadge:  { backgroundColor: '#fff7ed', borderWidth: 1, borderColor: '#fed7aa' },
  approvalText:  { fontSize: 13, fontWeight: '800' },
  approvedText:  { color: '#065f46' },
  pendingText:   { color: '#9a3412' },

  // Cards
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
    gap: 10,
  },
  cardRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 13, fontWeight: '900', color: '#0f172a', textTransform: 'uppercase', letterSpacing: 0.5 },
  cardSub:   { fontSize: 12, color: '#64748b', marginTop: 2 },
  cardVal:   { fontSize: 15, color: '#334155', fontWeight: '600' },

  // Skills
  skillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skillChip: {
    backgroundColor: TEAL_BG, borderWidth: 1.5, borderColor: '#99f6e4',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
  },
  skillText: { fontSize: 13, color: TEAL, fontWeight: '700', textTransform: 'capitalize' },

  // Map & Location
  mapPreviewContainer: {
    height: 120,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mapPreview: { flex: 1 },
  minimapPin: { alignItems: 'center', justifyContent: 'center' },
  minimapPinIcon: { fontSize: 24, textShadowColor: '#000', textShadowRadius: 2 },
  mapBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F8FAFC', borderRadius: 10,
    paddingVertical: 12, marginTop: 10,
    borderWidth: 1.5, borderColor: '#E2E8F0',
  },
  mapBtnIcon: { fontSize: 16, marginRight: 8 },
  mapBtnText: { color: '#0F172A', fontSize: 14, fontWeight: '800' },

  // Stats
  statsRow:    { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingVertical: 4 },
  statItem:    { alignItems: 'center', flex: 1 },
  statVal:     { fontSize: 22, fontWeight: '900', color: '#0f172a' },
  statLabel:   { fontSize: 11, color: '#94a3b8', marginTop: 3, fontWeight: '700' },
  statDivider: { width: 1, height: 36, backgroundColor: '#E5E7EB' },

  // Logout
  logoutBtn: {
    backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16,
    alignItems: 'center', borderWidth: 1.5, borderColor: '#fecaca',
    marginTop: 4,
  },
  logoutText: { color: '#DC2626', fontWeight: '800', fontSize: 15 },
});
