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

  // Helper to get initials
  const getInitials = (name) => {
    return String(name || 'P').charAt(0).toUpperCase();
  };

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Available Pros</Text>
        <View style={styles.locationBadge}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationText} numberOfLines={1}>{locationText}</Text>
        </View>
      </View>

      <FlatList
        data={providers}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={() => setLoading(true)}
        renderItem={({ item }) => (
          <View style={[styles.card, booking && styles.cardDisabled]}>
            {/* Top Row: Avatar & Name */}
            <View style={styles.cardHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
              </View>
              <View style={styles.providerInfo}>
                <Text style={styles.providerName} numberOfLines={1}>{item.name}</Text>
                <View style={styles.ratingBadge}>
                  <Text style={styles.star}>★</Text>
                  <Text style={styles.ratingText}>
                    {item.ratingAvg?.toFixed ? item.ratingAvg.toFixed(1) : (item.ratingAvg || 'New')}
                  </Text>
                  <Text style={styles.ratingCount}>({item.ratingCount || 0})</Text>
                </View>
              </View>
            </View>

            {/* Skills / Meta */}
            {item.skills && item.skills.length > 0 && (
              <View style={styles.skillsRow}>
                {item.skills.map((skill, i) => (
                  <View key={i} style={styles.skillPill}>
                    <Text style={styles.skillText}>{skill}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* Bottom Row CTA */}
            <Pressable 
              style={({ pressed }) => [styles.bookBtn, pressed && styles.bookBtnPressed]}
              onPress={() => !booking && onSelectProvider(item._id)}
            >
              <Text style={styles.bookBtnText}>Book Now</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>👤</Text>
            <Text style={styles.emptyTitle}>{loading ? 'Loading Providers...' : 'No providers available'}</Text>
          </View>
        }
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
  container: { flex: 1, backgroundColor: '#F8FAFC', position: 'relative' },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 24, 
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  title: { fontSize: 28, fontWeight: '900', color: '#0F172A', letterSpacing: -0.5, marginBottom: 12 },
  locationBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F1F5F9', alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12,
  },
  locationIcon: { fontSize: 13, marginRight: 6 },
  locationText: { fontSize: 13, color: '#475569', fontWeight: '600' },

  // List Items
  listContent: { padding: 16, paddingBottom: 40, gap: 16 },
  card: {
    padding: 16, borderRadius: 24, 
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 
  },
  cardDisabled: { opacity: 0.5 },

  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  avatar: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center',
    marginRight: 14, borderWidth: 1, borderColor: '#DBEAFE'
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: '#2563EB' },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  star: { fontSize: 14, color: '#F59E0B' },
  ratingText: { fontSize: 13, fontWeight: '800', color: '#B45309' },
  ratingCount: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },

  skillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  skillPill: {
    backgroundColor: '#F8FAFC', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0'
  },
  skillText: { fontSize: 11, color: '#64748B', fontWeight: '700', textTransform: 'uppercase' },

  bookBtn: {
    backgroundColor: '#0F172A',
    paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center'
  },
  bookBtnPressed: { backgroundColor: '#334155' },
  bookBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },

  // Overlays
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 16, color: '#94A3B8', fontWeight: '600' },

  bookingOverlay: { 
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
    justifyContent: 'center', alignItems: 'center', 
    backgroundColor: 'rgba(255,255,255,0.9)', gap: 16, zIndex: 10 
  },
  bookingText: { fontWeight: '800', color: '#0F172A', fontSize: 16 },
});

