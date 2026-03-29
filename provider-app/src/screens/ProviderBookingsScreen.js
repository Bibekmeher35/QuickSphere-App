import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { api } from '../api/api';

export default function ProviderBookingsScreen({ navigation }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [b, p] = await Promise.all([
        api.get('/api/provider/bookings'),
        api.get('/api/provider/profile'),
      ]);
      setRows(b.data.bookings || []);
      setProfile(p.data.provider);
    } catch (e) {
      setRows([]);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    load();
    return unsub;
  }, [navigation, load]);

  return (
    <View style={styles.wrap}>
      {profile && !profile.approved ? (
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Pending approval</Text>
          <Text style={styles.bannerText}>An admin must approve your profile before customers can book you.</Text>
        </View>
      ) : null}

      <FlatList
        data={rows}
        keyExtractor={(item) => String(item._id)}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        ListEmptyComponent={<Text style={styles.empty}>{loading ? 'Loading…' : 'No jobs yet'}</Text>}
        contentContainerStyle={{ paddingVertical: 12, gap: 10 }}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => navigation.navigate('ProviderBookingDetail', { bookingId: item._id })}>
            <Text style={styles.svc}>{item.serviceId?.name || 'Service'}</Text>
            <Text style={styles.meta}>Customer: {item.userId?.name || '—'}</Text>
            <Text style={styles.meta}>Status: {item.status}</Text>
            <Text style={styles.meta}>When: {item.scheduledAt ? new Date(item.scheduledAt).toLocaleString() : '—'}</Text>
            <Text style={styles.meta}>₹{item.price}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16 },
  banner: { backgroundColor: '#fff7ed', borderWidth: 1, borderColor: '#fed7aa', borderRadius: 12, padding: 12, marginTop: 8 },
  bannerTitle: { fontWeight: '900', color: '#9a3412' },
  bannerText: { marginTop: 4, color: '#c2410c', fontSize: 13 },
  card: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 10,
  },
  svc: { fontSize: 16, fontWeight: '800' },
  meta: { marginTop: 4, color: '#475569', fontSize: 13 },
  empty: { textAlign: 'center', marginTop: 40, color: '#94a3b8' },
});
