import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { api } from '../api/api';

export default function ProviderListScreen({ route, navigation }) {
  const { serviceId, locationText, scheduledAt } = route.params || {};

  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const resp = await api.get('/api/providers', {
          params: { serviceId, location: locationText, scheduledAt },
        });
        if (!mounted) return;
        setProviders(resp.data.providers || []);
      } catch (e) {
        Alert.alert('Failed to load providers', e?.response?.data?.error || 'Please try again');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [serviceId, locationText, scheduledAt]);

  const [booking, setBooking] = useState(false);

  async function onSelectProvider(providerId) {
    try {
      setBooking(true);
      const resp = await api.post('/api/bookings', {
        serviceId,
        providerId,
        scheduledAt,
      });
      navigation.navigate('BookingDetail', { bookingId: resp.data.booking._id });
    } catch (e) {
      Alert.alert('Booking failed', e?.response?.data?.error || 'Please try again');
    } finally {
      setBooking(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Providers</Text>
      <Text style={styles.sub}>
        Location: {locationText}
      </Text>

      <FlatList
        data={providers}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={{ paddingVertical: 10 }}
        refreshing={loading}
        onRefresh={() => setLoading(true)}
        renderItem={({ item }) => (
          <Pressable style={[styles.card, booking && styles.cardDisabled]} onPress={() => !booking && onSelectProvider(item._id)}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>
              Rating: {item.ratingAvg?.toFixed ? item.ratingAvg.toFixed(1) : item.ratingAvg} ({item.ratingCount || 0})
            </Text>
            <Text style={styles.cardMeta}>Best for: {item.skills?.join(', ')}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>{loading ? 'Loading...' : 'No providers found'}</Text>}
      />
      {booking && (
        <View style={styles.bookingOverlay}>
          <ActivityIndicator size="large" color="#111" />
          <Text style={styles.bookingText}>Creating booking...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8, position: 'relative' },
  title: { fontSize: 22, fontWeight: '700' },
  sub: { color: '#444' },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#e5e5e5', backgroundColor: '#fff', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardMeta: { marginTop: 6, color: '#444' },
  emptyText: { marginTop: 20, color: '#666' },
  cardDisabled: { opacity: 0.5 },
  bookingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.8)', gap: 12 },
  bookingText: { fontWeight: '700', color: '#111' },
});

