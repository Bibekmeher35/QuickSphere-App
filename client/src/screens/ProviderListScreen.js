import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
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
  const { serviceId, locationText = '', scheduledAt, coordinates } = route.params || {};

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
      const body = {
        serviceId,
        providerId,
        scheduledAt,
        serviceLocation: { address: locationText },
      };
      
      // Merge exact coordinates if the user explicitly picked via the map tool
      if (coordinates && Array.isArray(coordinates) && coordinates.length === 2) {
        body.serviceLocation.coordinates = coordinates;
      }
      const resp = await api.post('/api/bookings', body);
      navigation.navigate('BookingDetail', { bookingId: resp.data.booking._id });
    } catch (e) {
      Alert.alert('Booking failed', e?.response?.data?.error || 'Please try again');
    } finally {
      setBooking(false);
    }
  }, [serviceId, scheduledAt, coordinates, locationText, navigation]);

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
      {/* ── Header + Search ── */}
      <View style={styles.headerSection}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <Text style={styles.backBtnText}>‹</Text>
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.title}>Available Pros</Text>
            <Text style={styles.resultCount}>
              {filteredProviders.length} provider{filteredProviders.length !== 1 ? 's' : ''} found
            </Text>
          </View>
        </View>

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
  container: { flex: 1, backgroundColor: '#FFFFFF', position: 'relative' },

  // Header section (header + search + chips)
  headerSection: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  // Header row
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  backBtnText: { fontSize: 26, color: '#000000', lineHeight: 30, marginTop: -2 },
  headerText: { flex: 1 },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.5,
  },
  resultCount: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '700',
    marginTop: 2,
  },

  // Search bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  searchIcon: { fontSize: 16, marginRight: 10, opacity: 0.8 },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#000000',
    padding: 0,
    fontWeight: '600',
  },
  clearBtn: { fontSize: 13, color: '#9CA3AF', paddingHorizontal: 6, fontWeight: '800' },

  // Filter chips
  chipRow: { gap: 10, paddingBottom: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  chipActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  chipIcon: { fontSize: 14 },
  chipText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#4B5563',
    textTransform: 'capitalize',
  },
  chipTextActive: { color: '#FFFFFF' },

  // List
  listContent: { padding: 24, paddingBottom: 40, gap: 16 },

  // Card
  card: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  cardDisabled: { opacity: 0.5 },

  // Nearby ribbon
  nearbyRibbon: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomLeftRadius: 12,
    borderBottomWidth: 1.5,
    borderLeftWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  nearbyRibbonText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#000000',
  },

  // Card header
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarNearby: {
    backgroundColor: '#F97316',
  },
  avatarText: { fontSize: 18, fontWeight: '900', color: '#000000' },
  providerInfo: { flex: 1 },
  providerName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000000',
    marginBottom: 6,
  },

  // Rating
  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  star: { fontSize: 14, color: '#000000' },
  ratingText: { fontSize: 14, fontWeight: '800', color: '#000000' },
  ratingCount: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  ratingNew: { fontSize: 13, fontWeight: '800', color: '#6B7280' },

  // Location row
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  locPin: { fontSize: 14 },
  locText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    fontWeight: '700',
  },
  nearbyTag: {
    backgroundColor: '#F97316',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  nearbyTagText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Skills row
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  skillPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  skillIcon: { fontSize: 12 },
  skillText: {
    fontSize: 13,
    color: '#000000',
    fontWeight: '800',
    textTransform: 'capitalize',
  },

  // Book button
  bookBtn: {
    backgroundColor: '#F97316',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#F97316', shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  bookBtnNearby: { backgroundColor: '#F97316' },
  bookBtnPressed: { opacity: 0.75 },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  // Empty
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 14 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 18, color: '#9CA3AF', fontWeight: '800', textAlign: 'center' },
  clearAllText: { fontSize: 15, color: '#000000', fontWeight: '900', marginTop: 10 },

  // Booking overlay
  bookingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    gap: 16,
    zIndex: 10,
  },
  bookingText: { fontWeight: '900', color: '#000000', fontSize: 18 },
});
