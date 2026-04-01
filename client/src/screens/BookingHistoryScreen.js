import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { api } from '../api/api';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  pending:   { color: '#F97316', bg: '#FFF7ED', icon: '○', label: 'Pending'   },
  accepted:  { color: '#F97316', bg: '#FFF7ED', icon: '✓', label: 'Accepted'  },
  active:    { color: '#F97316', bg: '#FFF7ED', icon: '↻', label: 'In Progress' },
  completed: { color: '#000000', bg: '#F3F4F6', icon: '✔', label: 'Completed' },
  paid:      { color: '#000000', bg: '#F3F4F6', icon: '💳', label: 'Paid' },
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
      
      // Cleanup for smooth exit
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
      <Pressable
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
        onPress={onPress}
        android_ripple={{ color: '#E8F0FE' }}
      >
        {/* Top row: service name + status badge */}
        <View style={styles.cardHeader}>
          <View style={styles.serviceIconWrap}>
            <Text style={styles.serviceIcon}>🔧</Text>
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
      </Pressable>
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
        <Pressable
          style={[styles.chip, active === item && styles.chipActive]}
          onPress={() => onChange(item)}
        >
          <Text style={[styles.chipText, active === item && styles.chipTextActive]}>
            {item}
          </Text>
        </Pressable>
      )}
    />
  );
});

// ─── Empty state ──────────────────────────────────────────────────────────────
function EmptyState({ filtered }) {
  return (
    <View style={styles.emptyWrap}>
      <Text style={styles.emptyIllustration}>📋</Text>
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
      isRefresh ? setRefreshing(true) : setLoading(true);
      const resp = await api.get('/api/bookings/user');
      // Sort bookings by created date (newest first) assuming MongoDB _id or scheduledAt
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
          <Text style={styles.searchIcon}>🔍</Text>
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
              <Text style={styles.clearBtn}>✕</Text>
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
        <View style={styles.loadingWrap}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={styles.skeleton} />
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
              colors={['#0F172A']}
              tintColor="#0F172A"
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
  root: { flex: 1, backgroundColor: '#FFFFFF' },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: '#E5E7EB',
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  headerTitle: { color: '#000000', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  headerBadge: {
    marginLeft: 12, backgroundColor: '#F3F4F6',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
    borderWidth: 1.5, borderColor: '#E5E7EB'
  },
  headerBadgeText: { color: '#000000', fontSize: 13, fontWeight: '900' },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F9FAFB', borderRadius: 8,
    paddingHorizontal: 16, paddingVertical: 14,
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  searchIcon: { fontSize: 18, marginRight: 10, opacity: 0.8 },
  searchInput: { flex: 1, fontSize: 15, color: '#000000', padding: 0, fontWeight: '600' },
  clearBtn: { fontSize: 13, color: '#9CA3AF', paddingHorizontal: 6, fontWeight: '800' },

  // Filter chips
  filtersContainer: { paddingHorizontal: 24, paddingVertical: 16, gap: 10 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: 8, backgroundColor: '#FFFFFF',
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  chipActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  chipText: { fontSize: 14, fontWeight: '800', color: '#4B5563' },
  chipTextActive: { color: '#FFFFFF' },

  // Summary strip
  summaryStrip: { paddingHorizontal: 24, paddingBottom: 12 },
  summaryText: { fontSize: 14, color: '#6B7280', fontWeight: '700' },

  // List
  listContent: { paddingHorizontal: 24, paddingBottom: 40, paddingTop: 6 },

  // Card
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 12, marginBottom: 16,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  cardPressed: { backgroundColor: '#F9FAFB', transform: [{ scale: 0.99 }] },

  cardHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
  },
  serviceIconWrap: {
    width: 52, height: 52, borderRadius: 8,
    backgroundColor: '#F9FAFB', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#E5E7EB'
  },
  serviceIcon: { fontSize: 24 },
  serviceName: { fontSize: 18, fontWeight: '900', color: '#000000', letterSpacing: -0.3 },
  bookingId: { fontSize: 13, color: '#6B7280', marginTop: 4, fontWeight: '700', letterSpacing: 0.5 },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  statusIcon: { fontSize: 12, fontWeight: '900', marginRight: 6 },
  statusText: { fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.3 },

  // Dashed divider
  dashedDividerWrapper: {
    marginHorizontal: 20,
    marginBottom: 12,
    overflow: 'hidden',
  },
  dashedText: {
    color: '#D1D5DB',
    fontSize: 16,
    letterSpacing: 3,
    fontWeight: '300',
  },

  // Details
  detailsRow: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 16 },
  detailBlock: { flex: 1 },
  detailDivider: { width: 1.5, backgroundColor: '#E5E7EB', marginHorizontal: 16 },
  detailLabel: { fontSize: 11, color: '#6B7280', fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  detailValue: { fontSize: 15, color: '#000000', fontWeight: '900' },

  // Footer
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderTopWidth: 1.5, borderTopColor: '#E5E7EB',
    paddingHorizontal: 20, paddingVertical: 16,
    backgroundColor: '#FFFFFF',
  },
  viewDetails: { fontSize: 14, color: '#000000', fontWeight: '900' },
  rateChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F97316', borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 8, gap: 6,
    borderWidth: 1.5, borderColor: '#F97316',
    shadowColor: '#F97316', shadowOpacity: 0.3, shadowRadius: 6, elevation: 4,
  },
  rateStar: { fontSize: 14, color: '#FFFFFF' },
  rateText: { fontSize: 13, color: '#FFFFFF', fontWeight: '900' },

  // Loading skeletons
  loadingWrap: { padding: 24, gap: 16 },
  skeleton: { height: 160, borderRadius: 12, backgroundColor: '#F3F4F6' },

  // Empty
  emptyWrap: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 32 },
  emptyIllustration: { fontSize: 72, marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: '#000000', marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center', lineHeight: 24, fontWeight: '600' },
});