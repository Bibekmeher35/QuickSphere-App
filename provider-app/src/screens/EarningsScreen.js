import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { api } from '../api/api';

export default function EarningsScreen() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const r = await api.get('/api/provider/earnings');
      setData(r.data);
    } catch (e) {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  return (
    <ScrollView
      contentContainerStyle={styles.wrap}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
    >
      <Text style={styles.big}>₹{data?.totalRevenue ?? 0}</Text>
      <Text style={styles.label}>Total revenue (paid jobs)</Text>
      <Text style={styles.meta}>Paid jobs: {data?.paidJobs ?? 0}</Text>
      <Text style={styles.meta}>Awaiting customer payment (completed): {data?.awaitingPayment ?? 0}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20 },
  big: { fontSize: 40, fontWeight: '900', color: '#0f766e' },
  label: { fontSize: 14, color: '#64748b', marginBottom: 16 },
  meta: { fontSize: 15, color: '#334155', marginTop: 8 },
});
