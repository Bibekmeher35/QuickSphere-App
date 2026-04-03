import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import AnimatedPressable from '../components/AnimatedPressable';
import { api } from '../api/api';

const PURPLE       = '#4A1D96';
const PURPLE_LIGHT = '#EDE9F7';
const PURPLE_MID   = '#6B3FA0';
const ORANGE       = '#D4540F';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending:   { color: ORANGE,    bg: '#FFF5EB', icon: '○', label: 'Pending'   },
  accepted:  { color: ORANGE,    bg: '#FFF5EB', icon: '✓', label: 'Accepted'  },
  active:    { color: ORANGE,    bg: '#FFF5EB', icon: '↻', label: 'In Progress' },
  completed: { color: '#374151', bg: '#F3F4F6', icon: '✔', label: 'Completed' },
  paid:      { color: '#6B7280', bg: '#F3F4F6', icon: '💳', label: 'Paid' },
  cancelled: { color: '#DC2626', bg: '#FEF2F2', icon: '✕', label: 'Cancelled' },
};

const getStatus = (s = '') => STATUS_CONFIG[s.toLowerCase()] || {
  color: '#555', bg: '#F5F5F5', icon: '?', label: s || 'Unknown',
};

// ─── Animated card ────────────────────────────────────────────────────────────
const BookingCard = React.memo(function BookingCard({ item, index, onPress }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useFocusEffect(
    useCallback(() => {
      const delay = Math.min(index, 8) * 50; 
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1, duration: 400, delay, useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0, duration: 400, delay, useNativeDriver: true,
        }),
      ]).start();
      
      return () => {
        fadeAnim.setValue(0);
        slideAnim.setValue(20);
      };
    }, [fadeAnim, index, slideAnim])
  );

  const st = getStatus(item.status);
  const date = item.scheduledAt ? new Date(item.scheduledAt) : null;

  const dateStr = date
    ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '—';
  const timeStr = date
    ? date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <AnimatedPressable
        style={styles.card}
        onPress={onPress}
        scaleTo={0.96}
        haptic="medium"
      >
        {/* Top row: service name + status badge */}
        <View style={styles.cardHeader}>
          <View style={styles.serviceIconWrap}>
            <Ionicons name="construct" size={22} color={PURPLE_MID} />
          </View>
          <View style={{ flex: 1, marginLeft: 10 }}>
            <Text style={styles.serviceName} numberOfLines={1}>
              {item.serviceId?.name || 'Service'}
            </Text>
            <Text style={styles.bookingId} numberOfLines={1}>
              #{String(item._id).slice(-8).toUpperCase()}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
            <Text style={[styles.statusIcon, { color: st.color }]}>{st.icon}</Text>
            <Text style={[styles.statusText, { color: st.color }]}>{st.label}</Text>
          </View>
        </View>

        {/* Dashed divider */}
        <View style={styles.dashedDividerWrapper}>
          <Text style={styles.dashedText} numberOfLines={1} ellipsizeMode="clip">
            - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
          </Text>
        </View>

        {/* Details row */}
        <View style={styles.detailsRow}>
          <View style={styles.detailBlock}>
            <Text style={styles.detailLabel}>PROVIDER</Text>
            <Text style={styles.detailValue} numberOfLines={1}>
              {item.providerId?.name || '—'}
            </Text>
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailBlock}>
            <Text style={styles.detailLabel}>DATE</Text>
            <Text style={styles.detailValue}>{dateStr}</Text>
          </View>
          <View style={styles.detailDivider} />
          <View style={styles.detailBlock}>
            <Text style={styles.detailLabel}>TIME</Text>
            <Text style={styles.detailValue}>{timeStr || '—'}</Text>
          </View>
        </View>

        {/* Footer CTA */}
        <View style={styles.cardFooter}>
          <Text style={styles.viewDetails}>View Booking Details →</Text>
          {item.status?.toLowerCase() === 'completed' && (
            <View style={styles.rateChip}>
              <Text style={styles.rateStar}>★</Text>
              <Text style={styles.rateText}>Review</Text>
            </View>
          )}
        </View>
      </AnimatedPressable>
    </Animated.View>
  );
});

// ─── Filter chips ─────────────────────────────────────────────────────────────
const FILTERS = ['All', 'Pending', 'Accepted', 'Active', 'Completed', 'Paid', 'Cancelled'];

const FilterChips = React.memo(function FilterChips({ active, onChange }) {
  return (
    <FlatList
      data={FILTERS}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(f) => f}
      contentContainerStyle={styles.filtersContainer}
      renderItem={({ item }) => (
        <AnimatedPressable
          style={[styles.chip, active === item && styles.chipActive]}
          onPress={() => onChange(item)}
          scaleTo={0.95}
          haptic="light"
        >
          <Text style={[styles.chipText, active === item && styles.chipTextActive]}>
            {item}
          </Text>
        </AnimatedPressable>
      )}
    />
  );
});

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState({ filtered }) {
  return (
    <View style={styles.emptyWrap}>
      <Ionicons name="document-text-outline" size={64} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>
        {filtered ? 'No bookings found' : 'No bookings yet'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {filtered
          ? 'Try a different filter or search term'
          : 'Your service booking history will appear here'}
      </Text>
    </View>
  );
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function BookingHistoryScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const load = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      const resp = await api.get('/api/bookings/user');
      const sorted = (resp.data.bookings || []).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
      setBookings(sorted);
    } catch (e) {
      Alert.alert('Failed to load', e?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      const matchFilter = filter === 'All' || b.status?.toLowerCase() === filter.toLowerCase();
      const q = search.toLowerCase();
      const matchSearch = !q || b.serviceId?.name?.toLowerCase().includes(q) || b.providerId?.name?.toLowerCase().includes(q) || String(b._id).toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });
  }, [bookings, filter, search]);

  const isFiltered = filter !== 'All' || search.length > 0;

  const handlePressCard = useCallback((id) => {
    navigation.navigate('BookingDetail', { bookingId: id });
  }, [navigation]);

  const renderItem = useCallback(({ item, index }) => (
    <BookingCard
      item={item}
      index={index}
      onPress={() => handlePressCard(item._id)}
    />
  ), [handlePressCard]);

  const handleRefresh = useCallback(() => {
    load(true);
  }, [load]);

  return (
    <View style={styles.root}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>My Bookings</Text>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>{bookings.length}</Text>
          </View>
        </View>

        {/* Search bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color="#9CA3AF" style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by service or provider…"
            placeholderTextColor="#999"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Filters ── */}
      <FilterChips active={filter} onChange={setFilter} />

      {/* ── Summary strip ── */}
      {!loading && (
        <View style={styles.summaryStrip}>
          <Text style={styles.summaryText}>
            {filtered.length} booking{filtered.length !== 1 ? 's' : ''}{' '}
            {isFiltered ? 'found' : 'total'}
          </Text>
        </View>
      )}

      {/* ── List ── */}
      {loading ? (
        <View style={styles.skeletonGrid}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.skeletonCard} />
          ))}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item._id)}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[PURPLE]}
              tintColor={PURPLE}
            />
          }
          renderItem={renderItem}
          ListEmptyComponent={<EmptyState filtered={isFiltered} />}
        />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F6FB' },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECF5',
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  headerTitle: { color: '#1F2937', fontSize: 26, fontWeight: '800', letterSpacing: -0.3 },
  headerBadge: {
    marginLeft: 12, backgroundColor: PURPLE_LIGHT,
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1, borderColor: '#DDD6F0'
  },
  headerBadgeText: { color: PURPLE, fontSize: 13, fontWeight: '800' },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8F6FB', borderRadius: 10,
    paddingHorizontal: 16, paddingVertical: 13,
    borderWidth: 1, borderColor: '#E8E4EF',
  },
  searchInput: { flex: 1, fontSize: 14, color: '#1F2937', padding: 0, fontWeight: '500' },

  // Filter chips
  filtersContainer: { paddingHorizontal: 24, paddingVertical: 14, gap: 10 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: 10, backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E8E4EF',
  },
  chipActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  chipText: { fontSize: 13, fontWeight: '700', color: '#4B5563' },
  chipTextActive: { color: '#FFFFFF' },

  // Summary strip
  summaryStrip: { paddingHorizontal: 24, paddingBottom: 10 },
  summaryText: { fontSize: 13, color: '#6B7280', fontWeight: '600' },

  // List
  listContent: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 6 },

  // Card
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 14, marginBottom: 14,
    borderWidth: 1, borderColor: '#E8E4EF',
    overflow: 'hidden',
  },
  cardPressed: { backgroundColor: '#FAFAFA', transform: [{ scale: 0.99 }] },

  cardHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingTop: 18, paddingBottom: 14,
  },
  serviceIconWrap: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: PURPLE_LIGHT, alignItems: 'center', justifyContent: 'center',
  },
  serviceName: { fontSize: 17, fontWeight: '800', color: '#1F2937', letterSpacing: -0.2 },
  bookingId: { fontSize: 12, color: '#6B7280', marginTop: 3, fontWeight: '600', letterSpacing: 0.5 },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
  },
  statusIcon: { fontSize: 11, fontWeight: '800', marginRight: 5 },
  statusText: { fontSize: 11, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.3 },

  // Dashed divider
  dashedDividerWrapper: {
    marginHorizontal: 18,
    marginBottom: 10,
    overflow: 'hidden',
  },
  dashedText: {
    color: '#E5E7EB',
    fontSize: 16,
    letterSpacing: 3,
    fontWeight: '300',
  },

  // Details
  detailsRow: { flexDirection: 'row', paddingHorizontal: 18, paddingBottom: 14 },
  detailBlock: { flex: 1 },
  detailDivider: { width: 1, backgroundColor: '#E8E4EF', marginHorizontal: 14 },
  detailLabel: { fontSize: 10, color: '#9CA3AF', fontWeight: '700', letterSpacing: 1, marginBottom: 3 },
  detailValue: { fontSize: 14, color: '#1F2937', fontWeight: '800' },

  // Footer
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: '#F0ECF5',
    paddingHorizontal: 18, paddingVertical: 14,
    backgroundColor: '#FAFAFA',
  },
  viewDetails: { fontSize: 13, color: PURPLE, fontWeight: '700' },
  rateChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: ORANGE, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 7, gap: 5,
    shadowColor: ORANGE, shadowOpacity: 0.25, shadowRadius: 6, elevation: 4,
  },
  rateStar: { fontSize: 13, color: '#FFFFFF' },
  rateText: { fontSize: 12, color: '#FFFFFF', fontWeight: '800' },

  // Loading skeletons
  loadingWrap: { padding: 24, gap: 16 },
  skeleton: { height: 150, borderRadius: 14, backgroundColor: PURPLE_LIGHT },

  // Empty
  emptyWrap: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 32 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#374151', marginBottom: 8, textAlign: 'center', marginTop: 16 },
  emptySubtitle: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22, fontWeight: '500' },
});