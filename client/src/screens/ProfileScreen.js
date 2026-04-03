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
import { Ionicons } from '@expo/vector-icons';

// ─── Theme ────────────────────────────────────────────────────────────────────
const PURPLE       = '#4A1D96';
const PURPLE_LIGHT = '#EDE9F7';
const PURPLE_MID   = '#6B3FA0';
const ORANGE       = '#D4540F';

// ─── Components ───────────────────────────────────────────────────────────────
function ActionRow({ title, iconName, onPress, destructive }) {
  return (
    <TouchableOpacity
      style={st.actionRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[st.actionIconWrap, destructive && st.actionIconWrapDestructive]}>
        <Ionicons name={iconName} size={20} color={destructive ? '#DC2626' : PURPLE_MID} />
      </View>
      <Text style={[st.actionTitle, destructive && st.actionTitleDestructive]}>
        {title}
      </Text>
      <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
    </TouchableOpacity>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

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
      contentContainerStyle={st.wrap}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={PURPLE} />}
    >
      {/* ── Avatar Profile Header ── */}
      <View style={st.headerSection}>
        <View style={st.avatarCircle}>
          <Text style={st.avatarInitial}>{fallbackInitial}</Text>
        </View>
        <Text style={st.userName}>{user?.name || 'Customer'}</Text>
        <Text style={st.userEmail}>{user?.email || '—'}</Text>
        {user?.phone ? (
          <View style={st.pill}>
            <Ionicons name="call-outline" size={14} color={PURPLE_MID} style={{ marginRight: 6 }} />
            <Text style={st.pillText}>{user.phone}</Text>
          </View>
        ) : null}
      </View>

      {/* ── Profile Controls ── */}
      <View style={st.card}>
        <Text style={st.cardTitle}>Account Settings</Text>
        <View style={st.cardContent}>
          <ActionRow
            title="Edit Profile"
            iconName="create-outline"
            onPress={() => Alert.alert('Coming Soon', 'Edit profile feature is in development.')}
          />
          <View style={st.divider} />
          <ActionRow
            title="Payment Methods"
            iconName="card-outline"
            onPress={() => Alert.alert('Coming Soon', 'Manage your cards here.')}
          />
          <View style={st.divider} />
          <ActionRow
            title="Notification Preferences"
            iconName="notifications-outline"
            onPress={() => Alert.alert('Coming Soon', 'Manage push notifications.')}
          />
        </View>
      </View>

      {/* ── Support & Security ── */}
      <View style={st.card}>
        <Text style={st.cardTitle}>Support & More</Text>
        <View style={st.cardContent}>
          <ActionRow
            title="Help Center"
            iconName="headset-outline"
            onPress={() => Alert.alert('Coming Soon', 'Contact customer support.')}
          />
          <View style={st.divider} />
          <ActionRow
            title="Privacy Policy"
            iconName="lock-closed-outline"
            onPress={() => Alert.alert('Coming Soon', 'Read our privacy policy.')}
          />
        </View>
      </View>

      {/* ── Logout Button ── */}
      <TouchableOpacity
        style={st.logoutBtn}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Ionicons name="log-out-outline" size={20} color="#DC2626" style={{ marginRight: 8 }} />
        <Text style={st.logoutBtnText}>Sign Out</Text>
      </TouchableOpacity>

      <Text style={st.versionText}>QuickSphere Client App v1.0.0</Text>
      
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const st = StyleSheet.create({
  wrap: {
    padding: 20,
    backgroundColor: '#F8F6FB',
    flexGrow: 1,
    gap: 18,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
  },
  
  // Header
  headerSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatarCircle: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: PURPLE_LIGHT,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#DDD6F0',
    shadowColor: PURPLE, shadowOpacity: 0.12, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 4,
    marginBottom: 16,
  },
  avatarInitial: { fontSize: 32, fontWeight: '800', color: PURPLE },
  userName: { fontSize: 22, fontWeight: '800', color: '#1F2937', letterSpacing: -0.3 },
  userEmail: { fontSize: 14, color: '#64748B', fontWeight: '500', marginTop: 4 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PURPLE_LIGHT,
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
  },
  pillText: { fontSize: 13, color: PURPLE_MID, fontWeight: '600' },

  // Cards
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1, borderColor: '#E8E4EF',
    shadowColor: '#000', shadowOpacity: 0.03, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 2,
    overflow: 'hidden',
    paddingTop: 16,
  },
  cardTitle: {
    fontSize: 12, fontWeight: '700', color: '#9CA3AF',
    textTransform: 'uppercase', letterSpacing: 1,
    paddingHorizontal: 20, marginBottom: 8,
  },
  cardContent: {
    backgroundColor: '#FFFFFF',
  },
  divider: {
    height: 1, backgroundColor: '#F0ECF5',
    marginLeft: 60, marginRight: 20,
  },

  // Action Row
  actionRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 20,
  },
  actionIconWrap: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: PURPLE_LIGHT,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 14,
  },
  actionIconWrapDestructive: {
    backgroundColor: '#FEF2F2',
  },
  actionTitle: {
    flex: 1, fontSize: 15, fontWeight: '600', color: '#1E293B',
  },
  actionTitleDestructive: {
    color: '#DC2626',
  },

  // Logout Button
  logoutBtn: {
    marginTop: 8,
    backgroundColor: '#FEF2F2',
    paddingVertical: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#FECACA',
  },
  logoutBtnText: {
    fontSize: 15, fontWeight: '700', color: '#DC2626',
  },
  
  // Footer
  versionText: {
    textAlign: 'center',
    fontSize: 12, color: '#94A3B8', fontWeight: '500',
    marginTop: 8,
  },
});
