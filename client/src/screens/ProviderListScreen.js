import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import AnimatedPressable from '../components/AnimatedPressable';
import { api } from '../api/api';

const PURPLE       = '#4A1D96';
const PURPLE_LIGHT = '#EDE9F7';
const PURPLE_MID   = '#6B3FA0';
const ORANGE       = '#D4540F';

// ─── Skill icon mapping ───────────────────────────────────────────────────────
const SKILL_ICONS = {
  electrician: 'flash', plumber: 'water', cleaner: 'sparkles', tutor: 'book',
  carpenter: 'build', painter: 'color-palette', 'pest control': 'bug',
  'purifier fixer': 'filter', 'toilet cleaner': 'water',
};
const getSkillIcon = (skill = '') =>
  SKILL_ICONS[skill.toLowerCase()] || 'star';

// ─── Rating display helper ────────────────────────────────────────────────────
function RatingStars({ avg, count }) {
  const display = avg > 0 ? avg.toFixed(1) : null;
  return (
    <View style={styles.ratingBadge}>
      {display ? (
        <>
          <Ionicons name="star" size={14} color="#F59E0B" />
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

  const uniqueSkills = useMemo(() => {
    const skillSet = new Set();
    allProviders.forEach((p) => p.skills?.forEach((s) => skillSet.add(s)));
    return ['All', ...Array.from(skillSet)];
  }, [allProviders]);

  const filteredProviders = useMemo(() => {
    let list = [...allProviders];

    if (selectedSkillFilter !== 'All') {
      list = list.filter((p) =>
        p.skills?.some((s) => s.toLowerCase() === selectedSkillFilter.toLowerCase())
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.locationText || '').toLowerCase().includes(q) ||
          (p.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    }

    const userLoc = (locationText || '').toLowerCase();
    list.sort((a, b) => {
      const aMatch = (a.locationText || '').toLowerCase().includes(userLoc) ? 1 : 0;
      const bMatch = (b.locationText || '').toLowerCase().includes(userLoc) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return (b.ratingAvg || 0) - (a.ratingAvg || 0);
    });

    return list;
  }, [allProviders, searchQuery, selectedSkillFilter, locationText]);

  const getInitials = (name) => {
    const parts = String(name || 'P').split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0][0]?.toUpperCase() || 'P';
  };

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
            <Ionicons name="chevron-back" size={22} color={PURPLE} />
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
          <Ionicons name="search-outline" size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by name, location or skill..."
            placeholderTextColor="#94A3B8"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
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
                <AnimatedPressable
                  onPress={() => setSelectedSkillFilter(item)}
                  style={[styles.chip, active && styles.chipActive]}
                  scaleTo={0.95}
                  haptic="light"
                >
                  {item !== 'All' && (
                    <Ionicons name={getSkillIcon(item)} size={14} color={active ? '#FFFFFF' : PURPLE_MID} />
                  )}
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {item === 'All' ? 'All' : item}
                  </Text>
                </AnimatedPressable>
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
        onRefresh={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setLoading(true);
        }}
        renderItem={({ item }) => {
          const nearby = isNearby(item.locationText);
          return (
            <View style={[styles.card, booking && styles.cardDisabled]}>
              {/* Nearby badge ribbon */}
              {nearby && (
                <View style={styles.nearbyRibbon}>
                  <Ionicons name="location" size={12} color={PURPLE} style={{ marginRight: 4 }} />
                  <Text style={styles.nearbyRibbonText}>Near You</Text>
                </View>
              )}

              {/* Top Row: Avatar + Info */}
              <View style={styles.cardHeader}>
                <View style={[styles.avatar, nearby && styles.avatarNearby]}>
                  <Text style={[styles.avatarText, nearby && { color: '#FFFFFF' }]}>{getInitials(item.name)}</Text>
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
                <Ionicons name="location-outline" size={16} color={PURPLE_MID} />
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
                      <Ionicons name={getSkillIcon(skill)} size={12} color={PURPLE_MID} />
                      <Text style={styles.skillText}>{skill}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Book CTA */}
              <AnimatedPressable
                style={[
                  styles.bookBtn,
                  nearby && styles.bookBtnNearby,
                ]}
                onPress={() => !booking && onSelectProvider(item._id)}
                scaleTo={0.96}
                haptic="medium"
              >
                <Text style={styles.bookBtnText}>Book Now</Text>
              </AnimatedPressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="person-outline" size={48} color="#D1D5DB" />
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
          <ActivityIndicator size="large" color={PURPLE} />
          <Text style={styles.bookingText}>Creating your booking...</Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6FB', position: 'relative' },

  headerSection: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECF5',
  },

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
    backgroundColor: PURPLE_LIGHT,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  headerText: { flex: 1 },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: -0.3,
  },
  resultCount: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '600',
    marginTop: 2,
  },

  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F6FB',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#E8E4EF',
    marginHorizontal: 20,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    padding: 0,
    fontWeight: '500',
  },

  chipRow: { gap: 10, paddingHorizontal: 20, paddingBottom: 14 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4EF',
    gap: 6,
  },
  chipActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  chipText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#4B5563',
    textTransform: 'capitalize',
  },
  chipTextActive: { color: '#FFFFFF' },

  listContent: { padding: 20, paddingBottom: 40, gap: 14 },

  card: {
    padding: 18,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4EF',
    overflow: 'hidden',
  },
  cardDisabled: { opacity: 0.5 },

  nearbyRibbon: {
    position: 'absolute',
    top: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PURPLE_LIGHT,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomLeftRadius: 12,
  },
  nearbyRibbonText: {
    fontSize: 11,
    fontWeight: '800',
    color: PURPLE,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: PURPLE_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarNearby: {
    backgroundColor: PURPLE,
  },
  avatarText: { fontSize: 18, fontWeight: '800', color: PURPLE },
  providerInfo: { flex: 1 },
  providerName: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1F2937',
    marginBottom: 5,
  },

  ratingBadge: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  ratingText: { fontSize: 14, fontWeight: '700', color: '#374151' },
  ratingCount: { fontSize: 13, fontWeight: '500', color: '#6B7280' },
  ratingNew: { fontSize: 13, fontWeight: '700', color: '#9CA3AF' },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F6FB',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E8E4EF',
  },
  locText: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
    fontWeight: '600',
  },
  nearbyTag: {
    backgroundColor: PURPLE,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  nearbyTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  skillPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PURPLE_LIGHT,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 5,
  },
  skillText: {
    fontSize: 12,
    color: PURPLE,
    fontWeight: '700',
    textTransform: 'capitalize',
  },

  bookBtn: {
    backgroundColor: ORANGE,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: ORANGE, shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  bookBtnNearby: { backgroundColor: PURPLE },
  bookBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 14 },
  emptyTitle: { fontSize: 16, color: '#9CA3AF', fontWeight: '700', textAlign: 'center' },
  clearAllText: { fontSize: 14, color: PURPLE, fontWeight: '800', marginTop: 10 },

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
  bookingText: { fontWeight: '800', color: PURPLE, fontSize: 17 },
});
