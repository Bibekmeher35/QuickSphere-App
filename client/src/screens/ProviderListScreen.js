import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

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

  async function onSelectProvider(providerId) {
    try {
      const resp = await api.post('/api/bookings', {
        serviceId,
        providerId,
        scheduledAt,
      });
      const booking = resp.data.booking;
      navigation.navigate('BookingDetail', { bookingId: booking._id });
    } catch (e) {
      Alert.alert('Booking failed', e?.response?.data?.error || 'Please try again');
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
          <Pressable style={styles.card} onPress={() => onSelectProvider(item._id)}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>
              Rating: {item.ratingAvg?.toFixed ? item.ratingAvg.toFixed(1) : item.ratingAvg} ({item.ratingCount || 0})
            </Text>
            <Text style={styles.cardMeta}>Best for: {item.skills?.join(', ')}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>{loading ? 'Loading...' : 'No providers found'}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8 },
  title: { fontSize: 22, fontWeight: '700' },
  sub: { color: '#444' },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#e5e5e5', backgroundColor: '#fff', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardMeta: { marginTop: 6, color: '#444' },
  emptyText: { marginTop: 20, color: '#666' },
});

