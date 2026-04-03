import React, { useState } from 'react';
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const TABS = [
  { name: 'ProviderBookings', label: 'My Work',  icon: 'briefcase' },
  { name: 'Earnings',         label: 'Earnings', icon: 'bar-chart' },
  { name: 'Profile',          label: 'Account',  icon: 'person' },
  { name: 'Logout',           label: 'Logout',   icon: 'log-out' },
];

function Tab({ icon, label, active, onPress }) {
  return (
    <Pressable style={s.tab} onPress={onPress} android_ripple={{ color: '#e2e8f0', borderless: true }}>
      <Ionicons name={icon} size={22} color={active ? '#0f766e' : '#94a3b8'} style={s.icon} />
      <Text style={[s.label, active && s.labelActive]}>{label}</Text>
      {active && <View style={s.indicator} />}
    </Pressable>
  );
}

// Custom confirmation modal for web (where Alert.alert doesn't support buttons)
function LogoutConfirmModal({ visible, onCancel, onConfirm }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <View style={m.overlay}>
        <View style={m.card}>
          <Text style={m.title}>Sign Out</Text>
          <Text style={m.message}>Are you sure you want to sign out?</Text>
          <View style={m.buttons}>
            <Pressable style={[m.btn, m.cancelBtn]} onPress={onCancel}>
              <Text style={m.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable style={[m.btn, m.confirmBtn]} onPress={onConfirm}>
              <Text style={m.confirmText}>Sign Out</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const m = StyleSheet.create({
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
});

export default function ProviderBottomNav() {
  const navigation = useNavigation();
  const route = useRoute();
  const { logout } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  function isActive(tabName) {
    if (tabName === 'ProviderBookings') return route.name === 'ProviderBookings' || route.name === 'ProviderBookingDetail';
    return route.name === tabName;
  }

  async function performLogout() {
    setShowLogoutModal(false);
    try {
      await logout();
      // RootNavigator will automatically show the Auth screen
      // when token becomes null — no manual navigation needed.
    } catch (e) {
      console.warn('Logout error:', e);
      // Even if there's an error, the token should be cleared
    }
  }

  function handlePress(tabName) {
    if (tabName === 'Logout') {
      if (Platform.OS === 'web') {
        // Use custom modal on web since Alert.alert buttons don't work well
        setShowLogoutModal(true);
      } else {
        Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: performLogout },
        ]);
      }
    } else {
      navigation.navigate(tabName);
    }
  }

  return (
    <>
      <View style={s.wrap}>
        {TABS.map(t => (
          <Tab
            key={t.name}
            icon={t.icon}
            label={t.label}
            active={isActive(t.name)}
            onPress={() => handlePress(t.name)}
          />
        ))}
      </View>
      <LogoutConfirmModal
        visible={showLogoutModal}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={performLogout}
      />
    </>
  );
}

const s = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    borderTopWidth: 1, borderTopColor: '#e2e8f0',
    paddingHorizontal: 8, paddingVertical: 6,
    backgroundColor: '#fff',
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8,
    shadowOffset: { width: 0, height: -2 }, elevation: 8,
  },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 6,
    borderRadius: 12, position: 'relative',
  },
  icon: { marginBottom: 2 },
  label: { fontSize: 11, fontWeight: '600', color: '#94a3b8', marginTop: 0 },
  labelActive: { color: '#0f766e', fontWeight: '800' },
  indicator: {
    position: 'absolute', bottom: 0,
    width: 20, height: 3,
    backgroundColor: '#0f766e', borderRadius: 2,
  },
});
