import React, { useCallback, useState } from 'react';
import {
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

// ─── Theme ────────────────────────────────────────────────────────────────────
const AMBER     = '#F97316';
const AMBER_BG  = '#FFF7ED';
const AMBER_MID = '#EA580C';

// ─── Components ───────────────────────────────────────────────────────────────
function ActionRow({ title, icon, onPress, destructive }) {
  return (
    <TouchableOpacity
      style={s.actionRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[s.actionIconWrap, destructive && s.actionIconWrapDestructive]}>
        <Text style={s.actionIcon}>{icon}</Text>
      </View>
      <Text style={[s.actionTitle, destructive && s.actionTitleDestructive]}>
        {title}
      </Text>
      <Text style={s.actionArrow}>›</Text>
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  // A simulate refresh (since the profile data generally comes from context or auth token for the customer side)
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  const handleLogout = useCallback(() => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ],
      { cancelable: true }
    );
  }, [logout]);

  const fallbackInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <ScrollView
      contentContainerStyle={s.wrap}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={AMBER} />}
    >
      {/* ── Avatar Profile Header ── */}
      <View style={s.headerSection}>
        <View style={s.avatarCircle}>
          <Text style={s.avatarInitial}>{fallbackInitial}</Text>
        </View>
        <Text style={s.userName}>{user?.name || 'Customer'}</Text>
        <Text style={s.userEmail}>{user?.email || '—'}</Text>
        {user?.phone ? (
          <View style={s.pill}>
            <Text style={s.pillText}>📞 {user.phone}</Text>
          </View>
        ) : null}
      </View>

      {/* ── Profile Controls ── */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Account Settings</Text>
        <View style={s.cardContent}>
          <ActionRow
            title="Edit Profile"
            icon="✏️"
            onPress={() => Alert.alert('Coming Soon', 'Edit profile feature is in development.')}
          />
          <View style={s.divider} />
          <ActionRow
            title="Payment Methods"
            icon="💳"
            onPress={() => Alert.alert('Coming Soon', 'Manage your cards here.')}
          />
          <View style={s.divider} />
          <ActionRow
            title="Notification Preferences"
            icon="🔔"
            onPress={() => Alert.alert('Coming Soon', 'Manage push notifications.')}
          />
        </View>
      </View>

      {/* ── Support & Security ── */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Support & More</Text>
        <View style={s.cardContent}>
          <ActionRow
            title="Help Center"
            icon="🎧"
            onPress={() => Alert.alert('Coming Soon', 'Contact customer support.')}
          />
          <View style={s.divider} />
          <ActionRow
            title="Privacy Policy"
            icon="🔒"
            onPress={() => Alert.alert('Coming Soon', 'Read our privacy policy.')}
          />
        </View>
      </View>

      {/* ── Logout Button ── */}
      <TouchableOpacity
        style={s.logoutBtn}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Text style={s.logoutBtnText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={s.versionText}>QuickSphere Client App v1.0.0</Text>
      
      {/* Spacer for bottom nav */}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  wrap: {
    padding: 20,
    backgroundColor: '#FAFAFA',
    flexGrow: 1,
    gap: 20,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
  },
  
  // Header
  headerSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: AMBER_BG,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#FED7AA',
    shadowColor: AMBER, shadowOpacity: 0.15, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 4,
    marginBottom: 16,
  },
  avatarInitial: { fontSize: 32, fontWeight: '900', color: AMBER },
  userName: { fontSize: 24, fontWeight: '900', color: '#0F172A', letterSpacing: -0.3 },
  userEmail: { fontSize: 14, color: '#64748B', fontWeight: '500', marginTop: 4 },
  pill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
  },
  pillText: { fontSize: 13, color: '#475569', fontWeight: '600' },

  // Cards
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOpacity: 0.05, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 2,
    overflow: 'hidden',
    paddingTop: 16,
  },
  cardTitle: {
    fontSize: 13, fontWeight: '800', color: '#94A3B8',
    textTransform: 'uppercase', letterSpacing: 1,
    paddingHorizontal: 20, marginBottom: 8,
  },
  cardContent: {
    backgroundColor: '#FFFFFF',
  },
  divider: {
    height: 1, backgroundColor: '#F1F5F9',
    marginLeft: 60, marginRight: 20,
  },

  // Action Row
  actionRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 20,
  },
  actionIconWrap: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#F8FAFC',
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  actionIconWrapDestructive: {
    backgroundColor: '#FEF2F2',
  },
  actionIcon: { fontSize: 18 },
  actionTitle: {
    flex: 1, fontSize: 16, fontWeight: '700', color: '#1E293B',
  },
  actionTitleDestructive: {
    color: '#DC2626',
  },
  actionArrow: {
    fontSize: 24, color: '#CBD5E1', fontWeight: '500', marginTop: -2,
  },

  // Logout Button
  logoutBtn: {
    marginTop: 12,
    backgroundColor: '#FEF2F2',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#FECACA',
  },
  logoutBtnText: {
    fontSize: 16, fontWeight: '800', color: '#DC2626',
  },
  
  // Footer
  versionText: {
    textAlign: 'center',
    fontSize: 12, color: '#94A3B8', fontWeight: '500',
    marginTop: 8,
  },
});
