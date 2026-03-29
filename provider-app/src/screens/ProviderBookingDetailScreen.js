import React, { useEffect, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';

import { api } from '../api/api';

export default function ProviderBookingDetailScreen({ route, navigation }) {
  const { bookingId } = route.params || {};
  const [booking, setBooking] = useState(null);

  async function load() {
    const list = await api.get('/api/provider/bookings');
    const b = (list.data.bookings || []).find((x) => String(x._id) === String(bookingId));
    setBooking(b || null);
  }

  useEffect(() => {
    load();
  }, [bookingId]);

  async function act(path, label) {
    try {
      await api.post(path);
      Alert.alert(label, 'Updated');
      await load();
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.error || 'Failed');
    }
  }

  if (!booking) {
    return (
      <View style={styles.center}>
        <Text>Loading…</Text>
      </View>
    );
  }

  const st = booking.status;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{booking.serviceId?.name}</Text>
      <Text style={styles.meta}>Status: {st}</Text>
      <Text style={styles.meta}>Customer: {booking.userId?.name} ({booking.userId?.email})</Text>
      <Text style={styles.meta}>When: {new Date(booking.scheduledAt).toLocaleString()}</Text>
      <Text style={styles.meta}>Amount: ₹{booking.price}</Text>

      <View style={styles.gap} />

      {st === 'Pending' ? (
        <>
          <Button title="Accept job" onPress={() => act(`/api/provider/bookings/${bookingId}/accept`, 'Accepted')} />
          <View style={{ height: 8 }} />
          <Button color="#b91c1c" title="Reject job" onPress={() => act(`/api/provider/bookings/${bookingId}/reject`, 'Rejected')} />
        </>
      ) : null}

      {st === 'Confirmed' ? (
        <Button title="Mark service completed" onPress={() => act(`/api/provider/bookings/${bookingId}/complete`, 'Completed')} />
      ) : null}

      {st === 'Rejected' ? <Text style={styles.note}>You rejected this booking.</Text> : null}
      {st === 'Paid' ? <Text style={styles.note}>Paid — customer may leave a review.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { padding: 16, paddingBottom: 32, gap: 8 },
  title: { fontSize: 22, fontWeight: '900' },
  meta: { fontSize: 14, color: '#475569' },
  gap: { height: 16 },
  note: { marginTop: 12, color: '#64748b' },
});
