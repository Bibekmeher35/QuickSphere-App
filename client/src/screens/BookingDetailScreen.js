import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRazorpay } from '@codearcade/expo-razorpay';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function BookingDetailScreen({ route, navigation }) {
  const { bookingId } = route.params || {};
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const statusRef = useRef(null);
  const [paying, setPaying] = useState(false);

  const { openCheckout, RazorpayUI } = useRazorpay();

  const loadBooking = useCallback(async () => {
    try {
      setLoading(true);
      const resp = await api.get(`/api/bookings/${bookingId}`);
      setBooking(resp.data.booking);
    } catch (e) {
      Alert.alert('Failed to load booking', e?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    if (!bookingId) return;
    let interval = null;
    loadBooking();
    interval = setInterval(() => {
      if (statusRef.current === 'Paid') {
        clearInterval(interval);
        return;
      }
      loadBooking();
    }, 2500);

    return () => clearInterval(interval);
  }, [bookingId, loadBooking]);

  useEffect(() => {
    statusRef.current = booking?.status || null;
  }, [booking?.status]);

  const canPay = booking?.status === 'Completed';
  const canReview = booking?.status === 'Paid';

  const timeline = useMemo(() => {
    const list = booking?.timeline || [];
    return [...list].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  }, [booking]);

  async function handlePay() {
    if (!bookingId) return;
    if (!user) return Alert.alert('Session missing', 'Please login again.');

    try {
      setPaying(true);
      const orderResp = await api.post(`/api/bookings/${bookingId}/pay/create-order`);
      const { orderId, amount, currency, keyId } = orderResp.data;

      openCheckout(
        {
          key: keyId,
          amount,
          currency,
          order_id: orderId,
          name: 'QuickSphere',
          description: 'Service booking payment',
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: user?.phone || '',
          },
          notes: {
            bookingId: String(bookingId),
          },
          theme: {
            color: '#111',
          },
        },
        {
          onSuccess: async (data) => {
            try {
              await api.post(`/api/bookings/${bookingId}/pay/verify`, {
                razorpay_order_id: data.razorpay_order_id,
                razorpay_payment_id: data.razorpay_payment_id,
                razorpay_signature: data.razorpay_signature,
              });
              await loadBooking();
            } catch (e) {
              Alert.alert('Payment verification failed', e?.response?.data?.error || 'Please try again.');
            }
          },
          onFailure: (error) => {
            Alert.alert('Payment failed', error?.description || 'Please try again.');
          },
        }
      );
    } catch (e) {
      Alert.alert('Payment error', e?.response?.data?.error || 'Please try again.');
    } finally {
      setPaying(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Booking</Text>

      <View style={styles.section}>
        <Text style={styles.label}>Status</Text>
        <Text style={styles.statusText}>{booking?.status || (loading ? 'Loading...' : 'Unknown')}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Timeline</Text>
        {timeline.length ? (
          timeline.map((t, idx) => (
            <View key={`${t.status}-${idx}`} style={styles.timelineRow}>
              <Text style={styles.timelineStatus}>{t.status}</Text>
              <Text style={styles.timelineTime}>{new Date(t.at).toLocaleString()}</Text>
            </View>
          ))
        ) : (
          <Text style={styles.muted}>No timeline yet.</Text>
        )}
      </View>

      {booking?.serviceId ? (
        <View style={styles.section}>
          <Text style={styles.label}>Service</Text>
          <Text style={styles.value}>
            {booking.serviceId.name} ({booking.serviceId.category})
          </Text>
        </View>
      ) : null}

      {booking?.providerId ? (
        <View style={styles.section}>
          <Text style={styles.label}>Provider</Text>
          <Text style={styles.value}>{booking.providerId.name}</Text>
          <Text style={styles.muted}>Location: {booking.providerId.locationText}</Text>
        </View>
      ) : null}

      {booking ? (
        <View style={styles.section}>
          <Text style={styles.label}>Price</Text>
          <Text style={styles.price}>₹{booking.price}</Text>
        </View>
      ) : null}

      <View style={{ height: 12 }} />

      {canPay ? (
        <Pressable style={styles.primaryBtn} onPress={handlePay} disabled={!canPay || paying}>
          <Text style={styles.primaryBtnText}>Pay with Razorpay</Text>
        </Pressable>
      ) : null}

      {canReview ? (
        <Pressable
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Review', { bookingId })}
        >
          <Text style={styles.secondaryBtnText}>Leave a review</Text>
        </Pressable>
      ) : null}

      <View style={{ height: 16 }} />
      <Pressable style={styles.smallLink} onPress={() => navigation.navigate('BookingHistory')}>
        <Text style={styles.smallLinkText}>Back to history</Text>
      </Pressable>

      {/* Required by @codearcade/expo-razorpay to render checkout UI */}
      {RazorpayUI}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 14 },
  title: { fontSize: 24, fontWeight: '800' },
  section: { borderWidth: 1, borderColor: '#eee', borderRadius: 14, padding: 14, backgroundColor: '#fff' },
  label: { fontWeight: '700', marginBottom: 6 },
  value: { fontSize: 16, fontWeight: '600' },
  statusText: { fontSize: 18, fontWeight: '800' },
  muted: { color: '#666', marginTop: 4 },
  price: { fontSize: 22, fontWeight: '900' },
  primaryBtn: { padding: 14, backgroundColor: '#111', borderRadius: 14, alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontWeight: '800' },
  secondaryBtn: { padding: 14, backgroundColor: '#f2f2f2', borderRadius: 14, alignItems: 'center' },
  secondaryBtnText: { fontWeight: '800' },
  smallLink: { paddingVertical: 6 },
  smallLinkText: { color: '#333', fontWeight: '700' },
  timelineRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 6 },
  timelineStatus: { fontWeight: '800' },
  timelineTime: { color: '#666' },
});

