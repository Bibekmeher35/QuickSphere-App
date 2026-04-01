import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { api } from '../api/api';

function StatCard({ label, value, sub, accent }) {
  return (
    <View style={[s.card, { borderLeftColor: accent, borderLeftWidth: 4 }]}>
      <Text style={[s.cardVal, { color: accent }]}>{value}</Text>
      <Text style={s.cardLabel}>{label}</Text>
      {sub ? <Text style={s.cardSub}>{sub}</Text> : null}
    </View>
  );
}

export default function EarningsScreen() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const r = await api.get('/api/provider/earnings');
      setData(r.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const total = data?.totalRevenue ?? 0;
  const paid = data?.paidJobs ?? 0;
  const awaiting = data?.awaitingPayment ?? 0;
  const avgPerJob = paid > 0 ? Math.round(total / paid) : 0;

  return (
    <ScrollView
      contentContainerStyle={s.wrap}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor="#0d9488" />}
    >
      {/* Hero */}
      <View style={s.hero}>
        <Text style={s.heroLabel}>Total Earnings</Text>
        <Text style={s.heroVal}>₹{total.toLocaleString()}</Text>
        <Text style={s.heroSub}>from {paid} completed & paid job{paid !== 1 ? 's' : ''}</Text>
      </View>

      {/* Stat grid */}
      <View style={s.grid}>
        <StatCard label="Paid Jobs" value={paid} sub="Fully completed" accent="#0d9488" />
        <StatCard label="Awaiting Payment" value={awaiting} sub="Completed, not paid" accent="#F59E0B" />
        <StatCard label="Avg per Job" value={`₹${avgPerJob}`} sub="Based on paid jobs" accent="#6366F1" />
        <StatCard label="Pending Jobs" value={data?.pendingJobs ?? 0} sub="Not yet accepted" accent="#94A3B8" />
      </View>

      {/* Info note */}
      <View style={s.note}>
        <Text style={s.noteText}>💡 Earnings update automatically when customers complete payment. Pull down to refresh.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: { padding: 16, gap: 16, backgroundColor: '#F9FAFB', flexGrow: 1 },
  hero: {
    backgroundColor: '#0d9488', borderRadius: 16, padding: 24,
    alignItems: 'center',
    shadowColor: '#0d9488', shadowOpacity: 0.3, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  heroLabel: { fontSize: 13, color: '#ccfbf1', fontWeight: '700', letterSpacing: 0.5 },
  heroVal: { fontSize: 44, fontWeight: '900', color: '#fff', marginTop: 4 },
  heroSub: { fontSize: 13, color: '#99f6e4', marginTop: 4, fontWeight: '500' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: {
    flex: 1, minWidth: '45%',
    backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 }, elevation: 1,
  },
  cardVal: { fontSize: 26, fontWeight: '900' },
  cardLabel: { fontSize: 13, fontWeight: '700', color: '#334155', marginTop: 4 },
  cardSub: { fontSize: 11, color: '#94a3b8', marginTop: 2 },
  note: {
    backgroundColor: '#f0fdf4', borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: '#bbf7d0',
  },
  noteText: { fontSize: 13, color: '#166534', lineHeight: 20 },
});
