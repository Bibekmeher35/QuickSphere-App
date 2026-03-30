import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { api } from '../api/api';

// ─── Skill icon mapping ───────────────────────────────────────────────────────
const SKILL_ICONS = {
  electrician: '⚡', plumber: '🔧', cleaner: '🧹', tutor: '📚',
  carpenter: '🪚', painter: '🎨', 'pest control': '🐜',
  'purifier fixer': '🚰', 'toilet cleaner': '🚽',
};
const getSkillIcon = (skill = '') =>
  SKILL_ICONS[skill.toLowerCase()] || '✨';

// ─── Rating display helper ────────────────────────────────────────────────────
function RatingStars({ avg, count }) {
  const display = avg > 0 ? avg.toFixed(1) : null;
  return (
    <View style={styles.ratingBadge}>
      {display ? (
        <>
          <Text style={styles.star}>★</Text>
          <Text style={styles.ratingText}>{display}</Text>
          <Text style={styles.ratingCount}>({count})</Text>
        </>
      ) : (
        <Text style={styles.ratingNew}>New Provider</Text>
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProviderListScreen({ route, navigation }) {
  const { serviceId, locationText = '', scheduledAt } = route.params || {};

  const [allProviders, setAllProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkillFilter, setSelectedSkillFilter] = useState('All');

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        // Fetch ALL providers for this service (don't filter by location on backend)
        const resp = await api.get('/api/providers', {
          params: { serviceId, scheduledAt },
        });
        if (!mounted) return;
        setAllProviders(resp.data.providers || []);
      } catch (e) {
        Alert.alert(
          'Failed to load providers',
          e?.response?.data?.error || 'Please try again'
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, [serviceId, scheduledAt]);

  const [booking, setBooking] = useState(false);

  const onSelectProvider = useCallback(async (providerId) => {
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
  }, [serviceId, scheduledAt, navigation]);

  // Extract unique skills for filter chips
  const uniqueSkills = useMemo(() => {
    const skillSet = new Set();
    allProviders.forEach((p) => p.skills?.forEach((s) => skillSet.add(s)));
    return ['All', ...Array.from(skillSet)];
  }, [allProviders]);

  // Filter and sort providers
  const filteredProviders = useMemo(() => {
    let list = [...allProviders];

    // Skill filter
    if (selectedSkillFilter !== 'All') {
      list = list.filter((p) =>
        p.skills?.some((s) => s.toLowerCase() === selectedSkillFilter.toLowerCase())
      );
    }

    // Search filter (name or location)
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.locationText || '').toLowerCase().includes(q) ||
          (p.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    }

    // Sort: providers matching user location first, then by rating desc
    const userLoc = (locationText || '').toLowerCase();
    list.sort((a, b) => {
      const aMatch = (a.locationText || '').toLowerCase().includes(userLoc) ? 1 : 0;
      const bMatch = (b.locationText || '').toLowerCase().includes(userLoc) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch; // location match first
      return (b.ratingAvg || 0) - (a.ratingAvg || 0); // then by rating
    });

    return list;
  }, [allProviders, searchQuery, selectedSkillFilter, locationText]);

  // Initials helper
  const getInitials = (name) => {
    const parts = String(name || 'P').split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0][0]?.toUpperCase() || 'P';
  };

  // Does this provider match the user's searched location?
  const isNearby = useCallback((provLoc) => {
    if (!locationText) return false;
    return (provLoc || '').toLowerCase().includes(locationText.toLowerCase());
  }, [locationText]);

  return (
    <View style={styles.container}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Text style={styles.title}>Available Pros</Text>
        <Text style={styles.resultCount}>
          {filteredProviders.length} provider{filteredProviders.length !== 1 ? 's' : ''} found
        </Text>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name, location or skill..."
            placeholderTextColor="#94A3B8"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Text style={styles.clearBtn}>✕</Text>
            </Pressable>
          )}
        </View>

        {/* Skill filter chips */}
        {uniqueSkills.length > 2 && (
          <FlatList
            data={uniqueSkills}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.chipRow}
            renderItem={({ item }) => {
              const active = item === selectedSkillFilter;
              return (
                <Pressable
                  onPress={() => setSelectedSkillFilter(item)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  {item !== 'All' && (
                    <Text style={styles.chipIcon}>{getSkillIcon(item)}</Text>
                  )}
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {item === 'All' ? 'All' : item}
                  </Text>
                </Pressable>
              );
            }}
          />
        )}
      </View>

      {/* ── Provider List ── */}
      <FlatList
        data={filteredProviders}
        keyExtractor={(item) => String(item._id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={() => setLoading(true)}
        renderItem={({ item }) => {
          const nearby = isNearby(item.locationText);
          return (
            <View style={[styles.card, booking && styles.cardDisabled]}>
              {/* Nearby badge ribbon */}
              {nearby && (
                <View style={styles.nearbyRibbon}>
                  <Text style={styles.nearbyRibbonText}>📍 Near You</Text>
                </View>
              )}

              {/* Top Row: Avatar + Info */}
              <View style={styles.cardHeader}>
                <View style={[styles.avatar, nearby && styles.avatarNearby]}>
                  <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
                </View>
                <View style={styles.providerInfo}>
                  <Text style={styles.providerName} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <RatingStars avg={item.ratingAvg || 0} count={item.ratingCount || 0} />
                </View>
              </View>

              {/* Location Row */}
              <View style={styles.locationRow}>
                <Text style={styles.locPin}>📍</Text>
                <Text style={styles.locText} numberOfLines={1}>
                  {item.locationText || 'Location not specified'}
                </Text>
                {nearby && (
                  <View style={styles.nearbyTag}>
                    <Text style={styles.nearbyTagText}>Nearby</Text>
                  </View>
                )}
              </View>

              {/* Skills Row */}
              {item.skills && item.skills.length > 0 && (
                <View style={styles.skillsRow}>
                  {item.skills.map((skill, i) => (
                    <View key={i} style={styles.skillPill}>
                      <Text style={styles.skillIcon}>{getSkillIcon(skill)}</Text>
                      <Text style={styles.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Book CTA */}
              <Pressable
                style={({ pressed }) => [
                  styles.bookBtn,
                  nearby && styles.bookBtnNearby,
                  pressed && styles.bookBtnPressed,
                ]}
                onPress={() => !booking && onSelectProvider(item._id)}
              >
                <Text style={styles.bookBtnText}>Book Now</Text>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>👤</Text>
            <Text style={styles.emptyTitle}>
              {loading ? 'Finding providers...' : 'No providers match your search'}
            </Text>
            {!loading && searchQuery && (
              <Pressable onPress={() => { setSearchQuery(''); setSelectedSkillFilter('All'); }}>
                <Text style={styles.clearAllText}>Clear filters</Text>
              </Pressable>
            )}
          </View>
        }
      />

      {/* ── Booking overlay ── */}
      {booking && (
        <View style={styles.bookingOverlay}>
          <ActivityIndicator size="large" color="#0F172A" />
          <Text style={styles.bookingText}>Creating your booking...</Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', position: 'relative' },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  resultCount: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 14,
  },

  // Search bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  searchIcon: { fontSize: 14, marginRight: 8, opacity: 0.6 },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#334155',
    padding: 0,
    fontWeight: '500',
  },
  clearBtn: { fontSize: 13, color: '#94A3B8', paddingHorizontal: 6, fontWeight: '800' },

  // Filter chips
  chipRow: { gap: 8, paddingBottom: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  chipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  chipIcon: { fontSize: 13 },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'capitalize',
  },
  chipTextActive: { color: '#FFFFFF' },

  // List
  listContent: { padding: 16, paddingBottom: 40, gap: 16 },

  // Card
  card: {
    padding: 16,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    overflow: 'hidden',
  },
  cardDisabled: { opacity: 0.5 },

  // Nearby ribbon
  nearbyRibbon: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderBottomLeftRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderTopWidth: 0,
    borderRightWidth: 0,
  },
  nearbyRibbonText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#059669',
  },

  // Card header
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1.5,
    borderColor: '#DBEAFE',
  },
  avatarNearby: {
    borderColor: '#6EE7B7',
    backgroundColor: '#ECFDF5',
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: '#2563EB' },
  providerInfo: { flex: 1 },
  providerName: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },

  // Rating
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  star: { fontSize: 14, color: '#F59E0B' },
  ratingText: { fontSize: 13, fontWeight: '800', color: '#B45309' },
  ratingCount: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },
  ratingNew: { fontSize: 12, fontWeight: '700', color: '#94A3B8', fontStyle: 'italic' },

  // Location row
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  locPin: { fontSize: 13 },
  locText: {
    flex: 1,
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  nearbyTag: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  nearbyTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#16A34A',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Skills row
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  skillPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  skillIcon: { fontSize: 12 },
  skillText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '700',
    textTransform: 'capitalize',
  },

  // Book button
  bookBtn: {
    backgroundColor: '#0F172A',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookBtnNearby: { backgroundColor: '#059669' },
  bookBtnPressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  // Empty
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 16, color: '#94A3B8', fontWeight: '600', textAlign: 'center' },
  clearAllText: { fontSize: 14, color: '#3B82F6', fontWeight: '700', marginTop: 8 },

  // Booking overlay
  bookingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    gap: 16,
    zIndex: 10,
  },
  bookingText: { fontWeight: '800', color: '#0F172A', fontSize: 16 },
});
