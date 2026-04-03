import React, { useCallback, useRef, useState } from 'react';
import {
  Animated, Dimensions, FlatList, PanResponder, Pressable,
  RefreshControl, StyleSheet, Text, View,
} from 'react-native';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Tab configuration ────────────────────────────────────────────────────────
const TABS = [
  { key: 'offers',    label: 'New Offers',      statuses: ['Pending'] },
  { key: 'confirmed', label: 'Confirmed Work',  statuses: ['Accepted', 'Active'] },
  { key: 'payouts',   label: 'Payouts',         statuses: ['Completed', 'Paid'] },
];

// ─── Status styling ───────────────────────────────────────────────────────────
const STATUS_STYLE = {
  Pending:   { bg: '#FEF3C7', text: '#92400E', label: 'Pending' },
  Accepted:  { bg: '#D1FAE5', text: '#065F46', label: 'Confirmed' },
  Active:    { bg: '#DBEAFE', text: '#1E40AF', label: 'In Progress' },
  Completed: { bg: '#E0E7FF', text: '#3730A3', label: 'Completed' },
  Paid:      { bg: '#D1FAE5', text: '#065F46', label: 'Paid' },
  Rejected:  { bg: '#FEE2E2', text: '#991B1B', label: 'Rejected' },
};

const NAVY_DARK = '#0A1128';
const NAVY_MID  = '#16234D';
const NAVY_LIGHT = '#21336E';

// ─── Stat grid box ────────────────────────────────────────────────────────────
function StatBox({ count, label, countColor = '#FFFFFF' }) {
  return (
    <View style={statStyles.box}>
      <Text style={[statStyles.num, { color: countColor }]}>{count}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box: {
    backgroundColor: NAVY_LIGHT,
    borderRadius: 8,
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  num: { fontSize: 18, fontWeight: '800', marginBottom: 2 },
  label: { fontSize: 10, color: '#94A3B8', fontWeight: '600' },
});

// ─── Dashboard Header ─────────────────────────────────────────────────────────
function DashboardHeader({ rows, userName }) {
  const pending   = rows.filter(r => r.status === 'Pending').length;
  const accepted  = rows.filter(r => r.status === 'Accepted').length;
  const active    = rows.filter(r => r.status === 'Active').length;
  const completed = rows.filter(r => r.status === 'Completed').length;
  const paid      = rows.filter(r => r.status === 'Paid').length;
  
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const todayPotential = rows
    .filter(r => {
      if (!['Pending', 'Accepted', 'Active'].includes(r.status)) return false;
      if (!r.scheduledAt) return false;
      const d = new Date(r.scheduledAt);
      return d >= todayStart && d <= todayEnd;
    })
    .reduce((s, r) => s + (r.price || 0), 0);

  const target = 5000;
  const progressRatio = Math.min(todayPotential / target, 1);

  return (
    <View style={ec.headerWrap}>
      {/* Main Stats Card */}
      <View style={ec.card}>
        {/* Left: Circular Potential */}
        <View style={ec.circleCol}>
          <View style={ec.circleWrapper}>
            <View style={[ec.circleFill, { height: `${progressRatio * 100}%` }]} />
            <View style={ec.circleInner}>
              <Text style={ec.circleTitle}>Today's{'\n'}Potential</Text>
              <Text style={ec.circleAmount}>₹{todayPotential}</Text>
            </View>
          </View>
        </View>

        {/* Right: Grid */}
        <View style={ec.gridCol}>
          <View style={ec.gridRow}>
            <StatBox count={pending} label="New" countColor="#FFFFFF" />
            <StatBox count={accepted} label="Active" countColor="#FFFFFF" />
            <StatBox count={completed} label="Unpaid" countColor="#FFFFFF" />
          </View>
          <View style={ec.gridRow}>
            <StatBox count={active} label="Ongoing" countColor="#F97316" />
            <StatBox count={completed} label="Unpaid" countColor="#FFFFFF" />
            <StatBox count={paid} label="Paid" countColor="#FFFFFF" />
          </View>
        </View>
      </View>
    </View>
  );
}

const ec = StyleSheet.create({
  headerWrap: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  card: {
    backgroundColor: NAVY_DARK,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    gap: 16,
  },
  circleCol: {
    flex: 0.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: NAVY_LIGHT,
    overflow: 'hidden',
    position: 'relative',
  },
  circleFill: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: '#059669',
  },
  circleInner: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleTitle: {
    fontSize: 10,
    color: '#94A3B8',
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  circleAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  gridCol: {
    flex: 0.6,
    gap: 8,
    justifyContent: 'center',
  },
  gridRow: {
    flexDirection: 'row',
    gap: 8,
  },
});

// ─── Swipe to Action slider ──────────────────────────────────────────────────
function SwipeAction({ label, onSwipeComplete, color = '#0f766e' }) {
  const TRACK_W = SCREEN_W - 80;   // card padding + margins
  const KNOB = 44;
  const MAX_X = TRACK_W - KNOB - 8;

  const pan = useRef(new Animated.Value(0)).current;
  const completed = useRef(false);

  const panResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => {
      completed.current = false;
    },
    onPanResponderMove: (_, g) => {
      const x = Math.max(0, Math.min(g.dx, MAX_X));
      pan.setValue(x);
    },
    onPanResponderRelease: (_, g) => {
      if (g.dx >= MAX_X * 0.75) {
        // Completed
        completed.current = true;
        Animated.spring(pan, { toValue: MAX_X, useNativeDriver: false }).start(() => {
          onSwipeComplete?.();
          // Reset after a short delay
          setTimeout(() => {
            Animated.spring(pan, { toValue: 0, useNativeDriver: false }).start();
          }, 400);
        });
      } else {
        // Spring back
        Animated.spring(pan, { toValue: 0, useNativeDriver: false, tension: 80, friction: 10 }).start();
      }
    },
  })).current;

  const progressWidth = pan.interpolate({
    inputRange: [0, MAX_X],
    outputRange: [KNOB + 8, TRACK_W],
    extrapolate: 'clamp',
  });

  const textOpacity = pan.interpolate({
    inputRange: [0, MAX_X * 0.4],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={[sw.track, { width: TRACK_W, backgroundColor: `${color}20` }]}>
      <Animated.View style={[sw.progress, { width: progressWidth, backgroundColor: `${color}30` }]} />
      <Animated.View
        style={[sw.knob, { backgroundColor: color, transform: [{ translateX: pan }] }]}
        {...panResponder.panHandlers}
      >
        <Text style={sw.arrow}>»</Text>
      </Animated.View>
      <Animated.Text style={[sw.label, { color, opacity: textOpacity }]}>
        {label}
      </Animated.Text>
    </View>
  );
}

const sw = StyleSheet.create({
  track: {
    height: 48, borderRadius: 24,
    justifyContent: 'center', alignItems: 'center',
    overflow: 'hidden', marginTop: 12,
  },
  progress: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    borderRadius: 24,
  },
  knob: {
    position: 'absolute', left: 4, top: 2,
    width: 44, height: 44, borderRadius: 22,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 }, elevation: 4,
  },
  arrow: { fontSize: 18, fontWeight: '900', color: '#fff' },
  label: { fontSize: 14, fontWeight: '800', marginLeft: 40 },
});

// ─── Booking Card ─────────────────────────────────────────────────────────────
function BookingCard({ item, onPress, onSwipe }) {
  const statusStyle = STATUS_STYLE[item.status] || { bg: '#F1F5F9', text: '#64748B', label: item.status };
  const clientName = item.userId?.name || 'Customer';
  const initial = clientName.charAt(0).toUpperCase();
  const scheduledDate = item.scheduledAt
    ? new Date(item.scheduledAt).toLocaleString('en-IN', {
        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
      })
    : '—';

  const swipeLabel =
    item.status === 'Accepted' ? 'Swipe to Start Work' :
    item.status === 'Active'   ? 'Swipe to Complete' :
    null;

  return (
    <Pressable
      style={({ pressed }) => [bc.card, pressed && bc.pressed]}
      onPress={onPress}
    >
      {/* Top: Service name + Status */}
      <View style={bc.topRow}>
        <View style={bc.serviceIcon}>
          <Ionicons
            name={
              item.serviceId?.category === 'tutor' ? 'book' :
              item.serviceId?.category === 'plumber' ? 'water' :
              item.serviceId?.category === 'electrician' ? 'flash' :
              item.serviceId?.category === 'cleaner' ? 'sparkles' :
              'hammer'
            }
            size={20}
            color="#059669"
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={bc.serviceName} numberOfLines={1}>{item.serviceId?.name || 'Service'}</Text>
        </View>
        <View style={[bc.statusBadge, { backgroundColor: statusStyle.bg }]}>
          <Text style={[bc.statusText, { color: statusStyle.text }]}>{statusStyle.label}</Text>
        </View>
      </View>

      <View style={bc.divider} />

      {/* Client row */}
      <View style={bc.clientRow}>
        <View style={bc.clientAvatar}>
          <Text style={bc.clientInitial}>{initial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={bc.clientLabel}>Client: <Text style={bc.clientName}>{clientName}</Text></Text>
          <Text style={bc.dateText}>📅 {scheduledDate}</Text>
        </View>
        <View style={bc.priceTag}>
          <Text style={bc.priceText}>₹{item.price}</Text>
        </View>
      </View>

      {/* Swipe action */}
      {swipeLabel && (
        <SwipeAction
          label={swipeLabel}
          color="#0f766e"
          onSwipeComplete={() => onSwipe?.(item)}
        />
      )}

      {/* Pending action hint */}
      {item.status === 'Pending' && (
        <View style={bc.hintBar}>
          <Text style={bc.hintText}>Tap to accept or reject →</Text>
        </View>
      )}

      {/* Completed hint */}
      {item.status === 'Completed' && (
        <View style={[bc.hintBar, { backgroundColor: '#FEF3C7' }]}>
          <Text style={[bc.hintText, { color: '#92400E' }]}>⏳ Awaiting customer payment</Text>
        </View>
      )}

      {/* Paid badge */}
      {item.status === 'Paid' && (
        <View style={[bc.hintBar, { backgroundColor: '#D1FAE5' }]}>
          <Text style={[bc.hintText, { color: '#065F46' }]}>✓ Payment received</Text>
        </View>
      )}
    </Pressable>
  );
}

const bc = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOpacity: 0.08, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  serviceIcon: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: '#F0FDF4', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  serviceName: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  statusBadge: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: '800' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
  clientRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  clientAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#DBEAFE',
  },
  clientInitial: { fontSize: 15, fontWeight: '800', color: '#2563EB' },
  clientLabel: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  clientName: { fontWeight: '700', color: '#1E293B' },
  dateText: { fontSize: 12, color: '#94A3B8', fontWeight: '500', marginTop: 2 },
  priceTag: {
    backgroundColor: '#ECFDF5', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 14,
    borderWidth: 1, borderColor: '#A7F3D0',
  },
  priceText: { fontSize: 16, fontWeight: '900', color: '#059669' },
  hintBar: {
    backgroundColor: '#FFFBEB', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14,
    marginTop: 12, alignItems: 'center',
  },
  hintText: { fontSize: 12, fontWeight: '700', color: '#B45309' },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProviderBookingsScreen({ navigation }) {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('offers');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [b, p] = await Promise.all([
        api.get('/api/provider/bookings'),
        api.get('/api/provider/profile'),
      ]);
      setRows(b.data.bookings || []);
      setProfile(p.data.provider);
    } catch {
      setRows([]); setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    load();
    return unsub;
  }, [navigation, load]);

  const currentTab = TABS.find(t => t.key === activeTab);
  const filtered = rows.filter(r => currentTab.statuses.includes(r.status));

  const tabCount = (tab) => rows.filter(r => tab.statuses.includes(r.status)).length;

  const firstName = (user?.name || '').split(/\s+/)[0] || 'Provider';

  return (
    <View style={styles.wrap}>
      {/* Pending Approval Banner */}
      {profile && !profile.approved && (
        <View style={styles.banner}>
          <Ionicons name="time" size={24} color="#92400E" />
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Pending Admin Approval</Text>
            <Text style={styles.bannerText}>Your profile is under review. Customers can't book you yet.</Text>
          </View>
        </View>
      )}

      {/* Dashboard Header */}
      <DashboardHeader rows={rows} userName={firstName} />

      {/* Tab Strip */}
      <View style={styles.tabRow}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.key;
          const count = tabCount(tab);
          return (
            <Pressable
              key={tab.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label} ({count})
              </Text>
              {isActive && <View style={styles.tabIndicator} />}
            </Pressable>
          );
        })}
      </View>

      {/* Booking Cards */}
      <FlatList
        data={filtered}
        keyExtractor={item => String(item._id)}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#0f766e" />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name={loading ? "hourglass" : "list"} size={48} color="#94A3B8" />
            <Text style={styles.emptyTitle}>{loading ? 'Loading jobs...' : 'No jobs here'}</Text>
            <Text style={styles.emptySubtitle}>
              {loading ? '' : `No ${currentTab.label.toLowerCase()} at the moment`}
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <BookingCard
            item={item}
            onPress={() => navigation.navigate('ProviderBookingDetail', { bookingId: item._id })}
            onSwipe={() => navigation.navigate('ProviderBookingDetail', { bookingId: item._id })}
          />
        )}
        ListFooterComponent={
          !loading && rows.length > 0 ? (
            <View style={styles.motivational}>
              <Text style={styles.motivationalText}>
                You're on your way to another high-earning day, {firstName}! Unlock your potential.{' '}
                <Ionicons name="rocket" size={14} color="#64748B" />
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F8FAFC' },

  // Banner
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A',
    borderRadius: 16, padding: 14, marginHorizontal: 16, marginTop: 16,
  },
  bannerTitle: { fontWeight: '900', color: '#92400E', fontSize: 14 },
  bannerText: { marginTop: 2, color: '#B45309', fontSize: 12, fontWeight: '500' },

  // Tab strip
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16, marginTop: 24, marginBottom: 4,
    borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
  },
  tab: {
    flex: 1, alignItems: 'center', paddingVertical: 12,
    position: 'relative',
  },
  tabActive: {},
  tabText: { fontSize: 13, fontWeight: '700', color: '#94A3B8' },
  tabTextActive: { color: '#0F172A', fontWeight: '800' },
  tabIndicator: {
    position: 'absolute', bottom: -1,
    height: 3, width: '70%', borderRadius: 2,
    backgroundColor: '#0f766e',
  },

  // List
  listContent: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 20, gap: 14 },

  // Empty
  emptyWrap: { alignItems: 'center', marginTop: 60, gap: 8 },
  emptyTitle: { fontSize: 17, color: '#1E293B', fontWeight: '800' },
  emptySubtitle: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },

  // Motivational footer
  motivational: {
    alignItems: 'center', paddingVertical: 20, paddingHorizontal: 20,
    marginTop: 8,
  },
  motivationalText: {
    fontSize: 14, fontWeight: '600', color: '#64748B',
    textAlign: 'center', lineHeight: 22,
    fontStyle: 'italic',
  },
});
