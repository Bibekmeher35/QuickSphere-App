import React, { useCallback, useState } from 'react';
import {
  FlatList, Pressable, RefreshControl,
  ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { api } from '../api/api';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_FILTERS = ['All', 'Pending', 'Accepted', 'Active', 'Completed', 'Paid', 'Rejected'];

const STATUS_META = {
  Pending:   { bg: '#FFFBEB', text: '#B45309', dot: '#F59E0B', icon: '⏳', label: 'Awaiting Response' },
  Accepted:  { bg: '#EFF6FF', text: '#1D4ED8', dot: '#3B82F6', icon: '✓',  label: 'Job Accepted' },
  Active:    { bg: '#F5F3FF', text: '#6D28D9', dot: '#8B5CF6', icon: '🔧', label: 'In Progress' },
  Completed: { bg: '#F0FDF4', text: '#15803D', dot: '#22C55E', icon: '🏁', label: 'Work Done' },
  Paid:      { bg: '#ECFDF5', text: '#065F46', dot: '#059669', icon: '💳', label: 'Payment Received' },
  Rejected:  { bg: '#FEF2F2', text: '#B91C1C', dot: '#EF4444', icon: '✕',  label: 'Declined' },
};

function StatusBadge({ status }) {
  const c = STATUS_META[status] || { bg: '#F1F5F9', text: '#475569', dot: '#94A3B8', icon: '•' };
  return (
    <View style={[badge.wrap, { backgroundColor: c.bg }]}>
      <Text style={badge.icon}>{c.icon}</Text>
      <Text style={[badge.text, { color: c.text }]}>{status}</Text>
    </View>
  );
}
const badge = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  icon: { fontSize: 11 },
  text: { fontSize: 12, fontWeight: '800' },
});

// ─── Priority indicator ───────────────────────────────────────────────────────
function PriorityDot({ status }) {
  if (status === 'Pending') return <View style={styles.urgentDot} />;
  if (status === 'Accepted' || status === 'Active') return <View style={[styles.urgentDot, { backgroundColor: '#3B82F6' }]} />;
  return null;
}

// ─── Earnings header ──────────────────────────────────────────────────────────
function EarningsBar({ rows }) {
  const pending = rows.filter(r => r.status === 'Pending').length;
  const active = rows.filter(r => r.status === 'Accepted' || r.status === 'Active').length;
  const awaitingPay = rows.filter(r => r.status === 'Completed').length;
  const paid = rows.filter(r => r.status === 'Paid').length;
  const totalEarned = rows.filter(r => r.status === 'Paid').reduce((s, r) => s + (r.price || 0), 0);

  return (
    <View style={styles.earningsBar}>
      <View style={styles.earningsTop}>
        <View>
          <Text style={styles.earningsLabel}>Total Earned</Text>
          <Text style={styles.earningsAmount}>₹{totalEarned.toLocaleString('en-IN')}</Text>
        </View>
        <View style={styles.earningsCountRow}>
          <View style={styles.miniStat}>
            <Text style={styles.miniStatNum}>{pending}</Text>
            <Text style={styles.miniStatLabel}>New</Text>
          </View>
          <View style={styles.miniStatDivider} />
          <View style={styles.miniStat}>
            <Text style={[styles.miniStatNum, { color: '#3B82F6' }]}>{active}</Text>
            <Text style={styles.miniStatLabel}>Active</Text>
          </View>
          <View style={styles.miniStatDivider} />
          <View style={styles.miniStat}>
            <Text style={[styles.miniStatNum, { color: '#F59E0B' }]}>{awaitingPay}</Text>
            <Text style={styles.miniStatLabel}>Unpaid</Text>
          </View>
          <View style={styles.miniStatDivider} />
          <View style={styles.miniStat}>
            <Text style={[styles.miniStatNum, { color: '#059669' }]}>{paid}</Text>
            <Text style={styles.miniStatLabel}>Paid</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProviderBookingsScreen({ navigation }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [filter, setFilter] = useState('All');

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

  const filtered = filter === 'All' ? rows : rows.filter(r => r.status === filter);
  const activeCount = (f) => f === 'All' ? rows.length : rows.filter(r => r.status === f).length;

  return (
    <View style={styles.wrap}>
      {/* Pending Approval Banner */}
      {profile && !profile.approved && (
        <View style={styles.banner}>
          <Text style={styles.bannerIcon}>⏳</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>Pending Admin Approval</Text>
            <Text style={styles.bannerText}>Your profile is under review. Customers can't book you yet.</Text>
          </View>
        </View>
      )}

      {/* Earnings Summary */}
      {rows.length > 0 && <EarningsBar rows={rows} />}

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipRow}
        contentContainerStyle={styles.chipRowContent}
      >
        {STATUS_FILTERS.map(f => {
          const count = activeCount(f);
          const active = filter === f;
          return (
            <Pressable key={f} style={[styles.chip, active && styles.chipActive]} onPress={() => setFilter(f)}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f}</Text>
              {count > 0 && (
                <View style={[styles.chipBadge, active && styles.chipBadgeActive]}>
                  <Text style={[styles.chipBadgeText, active && styles.chipBadgeTextActive]}>{count}</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Booking Cards */}
      <FlatList
        data={filtered}
        keyExtractor={item => String(item._id)}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#0F172A" />}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>{loading ? '⏳' : '📋'}</Text>
            <Text style={styles.emptyTitle}>{loading ? 'Loading jobs...' : 'No jobs found'}</Text>
            <Text style={styles.emptySubtitle}>
              {loading ? '' : filter !== 'All' ? `No ${filter.toLowerCase()} bookings` : 'New bookings will appear here'}
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const meta = STATUS_META[item.status] || {};
          return (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
              onPress={() => navigation.navigate('ProviderBookingDetail', { bookingId: item._id })}
            >
              {/* Priority indicator */}
              <PriorityDot status={item.status} />

              <View style={styles.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.svc} numberOfLines={1}>{item.serviceId?.name || 'Service'}</Text>
                  <Text style={styles.category}>{item.serviceId?.category || ''}</Text>
                </View>
                <StatusBadge status={item.status} />
              </View>

              <View style={styles.divider} />

              {/* Customer & Schedule */}
              <View style={styles.cardBody}>
                <View style={styles.cardRow}>
                  <View style={styles.customerAvatar}>
                    <Text style={styles.customerInitial}>
                      {(item.userId?.name || 'C').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.customerName}>{item.userId?.name || 'Customer'}</Text>
                    <Text style={styles.scheduleText}>
                      📅 {item.scheduledAt ? new Date(item.scheduledAt).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                      }) : '—'}
                    </Text>
                  </View>
                  <View style={styles.priceTag}>
                    <Text style={styles.priceText}>₹{item.price}</Text>
                  </View>
                </View>
              </View>

              {/* Action hints */}
              {item.status === 'Pending' && (
                <View style={styles.actionHint}>
                  <Text style={styles.actionHintText}>Tap to accept or reject →</Text>
                </View>
              )}
              {item.status === 'Accepted' && (
                <View style={[styles.actionHint, { backgroundColor: '#EFF6FF' }]}>
                  <Text style={[styles.actionHintText, { color: '#1D4ED8' }]}>Tap to start work →</Text>
                </View>
              )}
              {item.status === 'Active' && (
                <View style={[styles.actionHint, { backgroundColor: '#F5F3FF' }]}>
                  <Text style={[styles.actionHintText, { color: '#6D28D9' }]}>Tap to mark work complete →</Text>
                </View>
              )}
              {item.status === 'Completed' && (
                <View style={[styles.actionHint, { backgroundColor: '#FFFBEB' }]}>
                  <Text style={[styles.actionHintText, { color: '#B45309' }]}>⏳ Awaiting customer payment</Text>
                </View>
              )}
            </Pressable>
          );
        }}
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
    borderRadius: 16, padding: 14, margin: 16, marginBottom: 0,
  },
  bannerIcon: { fontSize: 24 },
  bannerTitle: { fontWeight: '900', color: '#92400E', fontSize: 14 },
  bannerText: { marginTop: 2, color: '#B45309', fontSize: 12, fontWeight: '500' },

  // Earnings
  earningsBar: {
    margin: 16, marginBottom: 0,
    backgroundColor: '#0F172A', borderRadius: 20, padding: 18,
    shadowColor: '#0F172A', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  earningsTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  earningsLabel: { fontSize: 12, color: '#94A3B8', fontWeight: '700' },
  earningsAmount: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', letterSpacing: -1, marginTop: 2 },
  earningsCountRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  miniStat: { alignItems: 'center' },
  miniStatNum: { fontSize: 18, fontWeight: '900', color: '#F59E0B' },
  miniStatLabel: { fontSize: 10, color: '#64748B', fontWeight: '700', marginTop: 1 },
  miniStatDivider: { width: 1, height: 24, backgroundColor: '#334155' },

  // Filter chips
  chipRow: { flexShrink: 0 },
  chipRowContent: { gap: 8, paddingHorizontal: 16, paddingVertical: 14 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#FFFFFF',
  },
  chipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  chipText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  chipTextActive: { color: '#FFFFFF' },
  chipBadge: {
    backgroundColor: '#F1F5F9', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8,
    minWidth: 20, alignItems: 'center',
  },
  chipBadgeActive: { backgroundColor: '#334155' },
  chipBadgeText: { fontSize: 11, fontWeight: '800', color: '#64748B' },
  chipBadgeTextActive: { color: '#FFFFFF' },

  // Cards
  listContent: { paddingHorizontal: 16, paddingBottom: 20, gap: 12 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20,
    padding: 16, borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOpacity: 0.08, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
    overflow: 'hidden',
  },
  cardPressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },

  urgentDot: {
    position: 'absolute', top: 8, left: 8,
    width: 8, height: 8, borderRadius: 4, backgroundColor: '#F59E0B',
  },

  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  svc: { fontSize: 17, fontWeight: '800', color: '#0F172A', marginBottom: 2 },
  category: { fontSize: 12, color: '#94A3B8', fontWeight: '600', textTransform: 'capitalize' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },

  cardBody: {},
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  customerAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#DBEAFE',
  },
  customerInitial: { fontSize: 16, fontWeight: '800', color: '#2563EB' },
  customerName: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  scheduleText: { fontSize: 12, color: '#64748B', fontWeight: '500', marginTop: 2 },
  priceTag: {
    backgroundColor: '#ECFDF5', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12,
    borderWidth: 1, borderColor: '#A7F3D0',
  },
  priceText: { fontSize: 15, fontWeight: '900', color: '#059669' },

  actionHint: {
    backgroundColor: '#FFFBEB', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12,
    marginTop: 12, alignItems: 'center',
  },
  actionHintText: { fontSize: 12, fontWeight: '700', color: '#B45309' },

  // Empty
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 8 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 17, color: '#1E293B', fontWeight: '800' },
  emptySubtitle: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
});
