import React, { useCallback, useState } from 'react';
import {
  FlatList, Pressable, RefreshControl,
  ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { api } from '../api/api';

const STATUS_FILTERS = ['All', 'Pending', 'Confirmed', 'Completed', 'Paid', 'Rejected'];

const STATUS_COLORS = {
  Pending:   { bg: '#FFF7ED', text: '#C2410C', dot: '#F97316' },
  Confirmed: { bg: '#EFF6FF', text: '#1D4ED8', dot: '#3B82F6' },
  Completed: { bg: '#F0FDF4', text: '#15803D', dot: '#22C55E' },
  Paid:      { bg: '#F0FDF4', text: '#065F46', dot: '#10B981' },
  Rejected:  { bg: '#FEF2F2', text: '#B91C1C', dot: '#EF4444' },
};

function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || { bg: '#F1F5F9', text: '#475569', dot: '#94A3B8' };
  return (
    <View style={[badge.wrap, { backgroundColor: c.bg }]}>
      <View style={[badge.dot, { backgroundColor: c.dot }]} />
      <Text style={[badge.text, { color: c.text }]}>{status}</Text>
    </View>
  );
}
const badge = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 12, fontWeight: '700' },
});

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

  return (
    <View style={s.wrap}>
      {profile && !profile.approved && (
        <View style={s.banner}>
          <Text style={s.bannerTitle}>⏳ Pending Approval</Text>
          <Text style={s.bannerText}>An admin must approve your profile before customers can book you.</Text>
        </View>
      )}

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipRow} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}>
        {STATUS_FILTERS.map(f => (
          <Pressable key={f} style={[s.chip, filter === f && s.chipActive]} onPress={() => setFilter(f)}>
            <Text style={[s.chipText, filter === f && s.chipTextActive]}>{f}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item._id)}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#0d9488" />}
        ListEmptyComponent={<Text style={s.empty}>{loading ? 'Loading…' : 'No jobs found'}</Text>}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}
        renderItem={({ item }) => (
          <Pressable
            style={s.card}
            onPress={() => navigation.navigate('ProviderBookingDetail', { bookingId: item._id })}
          >
            <View style={s.cardTop}>
              <Text style={s.svc}>{item.serviceId?.name || 'Service'}</Text>
              <StatusBadge status={item.status} />
            </View>
            <View style={s.divider} />
            <View style={s.cardRow}>
              <Text style={s.metaLabel}>👤 Customer</Text>
              <Text style={s.metaVal}>{item.userId?.name || '—'}</Text>
            </View>
            <View style={s.cardRow}>
              <Text style={s.metaLabel}>📅 Scheduled</Text>
              <Text style={s.metaVal}>{item.scheduledAt ? new Date(item.scheduledAt).toLocaleString() : '—'}</Text>
            </View>
            <View style={s.cardRow}>
              <Text style={s.metaLabel}>💰 Amount</Text>
              <Text style={[s.metaVal, s.price]}>₹{item.price}</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#f0fdfa' },
  banner: {
    backgroundColor: '#fff7ed', borderWidth: 1, borderColor: '#fed7aa',
    borderRadius: 12, padding: 12, margin: 16, marginBottom: 0,
  },
  bannerTitle: { fontWeight: '900', color: '#9a3412', fontSize: 14 },
  bannerText: { marginTop: 4, color: '#c2410c', fontSize: 13 },
  chipRow: { flexShrink: 0 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1.5, borderColor: '#e2e8f0', backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: '#0f766e', borderColor: '#0f766e' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#fff' },
  card: {
    backgroundColor: '#fff', borderRadius: 16,
    borderWidth: 1, borderColor: '#e2e8f0',
    padding: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  svc: { fontSize: 16, fontWeight: '800', color: '#0f172a', flex: 1, marginRight: 8 },
  divider: { height: 1, backgroundColor: '#f1f5f9', marginVertical: 10 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  metaLabel: { fontSize: 13, color: '#94a3b8' },
  metaVal: { fontSize: 13, color: '#334155', fontWeight: '600' },
  price: { color: '#0f766e', fontWeight: '800' },
  empty: { textAlign: 'center', marginTop: 60, color: '#94a3b8', fontSize: 15 },
});
