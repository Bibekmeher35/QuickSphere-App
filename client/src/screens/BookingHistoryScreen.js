import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { api } from '../api/api';

export default function BookingHistoryScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const resp = await api.get('/api/bookings/user');
      setBookings(resp.data.bookings || []);
    } catch (e) {
      Alert.alert('Failed to load history', e?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Booking History</Text>
      {loading ? (
        <Text style={styles.muted}>Loading...</Text>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => String(item._id)}
          contentContainerStyle={{ paddingVertical: 10 }}
          refreshing={loading}
          onRefresh={load}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => navigation.navigate('BookingDetail', { bookingId: item._id })}>
              <Text style={styles.cardTitle}>{item.serviceId?.name || 'Service'}</Text>
              <Text style={styles.meta}>Provider: {item.providerId?.name || '-'}</Text>
              <Text style={styles.meta}>Status: {item.status}</Text>
              <Text style={styles.meta}>When: {item.scheduledAt ? new Date(item.scheduledAt).toLocaleString() : '-'}</Text>
            </Pressable>
          )}
          ListEmptyComponent={<Text style={styles.muted}>No bookings yet.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 10 },
  card: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: '#eee', backgroundColor: '#fff', marginBottom: 12 },
  cardTitle: { fontWeight: '800', fontSize: 16 },
  meta: { color: '#444', marginTop: 6 },
  muted: { color: '#666' },
});

