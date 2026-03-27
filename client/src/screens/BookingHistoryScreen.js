import React, { useEffect, useState, useRef } from 'react';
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

import { api } from '../api/api';

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  confirmed: { color: '#2874F0', bg: '#EBF1FD', icon: '✓', label: 'Confirmed' },
  pending:   { color: '#FF6F00', bg: '#FFF3E0', icon: '○', label: 'Pending'   },
  completed: { color: '#388E3C', bg: '#E8F5E9', icon: '✔', label: 'Completed' },
  cancelled: { color: '#D32F2F', bg: '#FFEBEE', icon: '✕', label: 'Cancelled' },
  ongoing:   { color: '#6A1B9A', bg: '#F3E5F5', icon: '↻', label: 'Ongoing'   },
};

const getStatus = (s = '') => STATUS_CONFIG[s.toLowerCase()] || {
  color: '#555', bg: '#F5F5F5', icon: '?', label: s || 'Unknown',
};

// ─── Animated card ────────────────────────────────────────────────────────────
function BookingCard({ item, index, onPress }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1, duration: 350, delay: index * 70, useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0, duration: 350, delay: index * 70, useNativeDriver: true,
      }),
    ]).start();
  }, []);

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
        <View style={styles.dashedDivider}>
          {Array.from({ length: 30 }).map((_, i) => (
            <View key={i} style={styles.dash} />
          ))}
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
          <Text style={styles.viewDetails}>View Details →</Text>
          {item.status?.toLowerCase() === 'completed' && (
            <View style={styles.rateChip}>
              <Text style={styles.rateStar}>★</Text>
              <Text style={styles.rateText}>Rate Service</Text>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

// ─── Filter chips ─────────────────────────────────────────────────────────────
const FILTERS = ['All', 'Pending', 'Confirmed', 'Ongoing', 'Completed', 'Cancelled'];

function FilterChips({ active, onChange }) {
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
}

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

  async function load(isRefresh = false) {
    try {
      isRefresh ? setRefreshing(true) : setLoading(true);
      const resp = await api.get('/api/bookings/user');
      setBookings(resp.data.bookings || []);
    } catch (e) {
      Alert.alert('Failed to load', e?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = bookings.filter((b) => {
    const matchFilter =
      filter === 'All' || b.status?.toLowerCase() === filter.toLowerCase();
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      b.serviceId?.name?.toLowerCase().includes(q) ||
      b.providerId?.name?.toLowerCase().includes(q) ||
      String(b._id).toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  const isFiltered = filter !== 'All' || search.length > 0;

  return (
    <View style={styles.root}>
      <StatusBar backgroundColor="#2874F0" barStyle="light-content" />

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
              onRefresh={() => load(true)}
              colors={['#2874F0']}
              tintColor="#2874F0"
            />
          }
          renderItem={({ item, index }) => (
            <BookingCard
              item={item}
              index={index}
              onPress={() => navigation.navigate('BookingDetail', { bookingId: item._id })}
            />
          )}
          ListEmptyComponent={<EmptyState filtered={isFiltered} />}
        />
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F1F3F6' },

  // Header
  header: {
    backgroundColor: '#2874F0',
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 14,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800', letterSpacing: 0.3 },
  headerBadge: {
    marginLeft: 8, backgroundColor: '#FB641B',
    borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1,
  },
  headerBadgeText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 7,
  },
  searchIcon: { fontSize: 14, marginRight: 6 },
  searchInput: { flex: 1, fontSize: 14, color: '#212121', padding: 0 },
  clearBtn: { fontSize: 13, color: '#888', paddingHorizontal: 4 },

  // Filter chips
  filtersContainer: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#DADADA',
  },
  chipActive: { backgroundColor: '#2874F0', borderColor: '#2874F0' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#444' },
  chipTextActive: { color: '#fff' },

  // Summary strip
  summaryStrip: { paddingHorizontal: 16, paddingBottom: 6 },
  summaryText: { fontSize: 12, color: '#666', fontWeight: '500' },

  // List
  listContent: { paddingHorizontal: 12, paddingBottom: 24, paddingTop: 4 },

  // Card
  card: {
    backgroundColor: '#fff', borderRadius: 8, marginBottom: 12,
    elevation: 2, shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3,
    overflow: 'hidden',
  },
  cardPressed: { backgroundColor: '#F8F9FF' },

  cardHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingTop: 14, paddingBottom: 10,
  },
  serviceIconWrap: {
    width: 42, height: 42, borderRadius: 8,
    backgroundColor: '#EBF1FD', alignItems: 'center', justifyContent: 'center',
  },
  serviceIcon: { fontSize: 20 },
  serviceName: { fontSize: 15, fontWeight: '700', color: '#212121' },
  bookingId: { fontSize: 11, color: '#888', marginTop: 2, fontWeight: '500' },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4,
  },
  statusIcon: { fontSize: 10, fontWeight: '800', marginRight: 3 },
  statusText: { fontSize: 11, fontWeight: '700' },

  // Dashed divider
  dashedDivider: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, marginBottom: 10, gap: 3,
  },
  dash: { height: 1, width: 6, backgroundColor: '#E0E0E0', borderRadius: 1 },

  // Details
  detailsRow: { flexDirection: 'row', paddingHorizontal: 14, paddingBottom: 12 },
  detailBlock: { flex: 1 },
  detailDivider: { width: 1, backgroundColor: '#EEEEEE', marginHorizontal: 10 },
  detailLabel: { fontSize: 10, color: '#9E9E9E', fontWeight: '700', letterSpacing: 0.5 },
  detailValue: { fontSize: 13, color: '#212121', fontWeight: '600', marginTop: 3 },

  // Footer
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: '#F5F5F5',
    paddingHorizontal: 14, paddingVertical: 10,
    backgroundColor: '#FAFAFA',
  },
  viewDetails: { fontSize: 13, color: '#2874F0', fontWeight: '700' },
  rateChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF8E1', borderRadius: 4,
    paddingHorizontal: 8, paddingVertical: 4, gap: 3,
  },
  rateStar: { fontSize: 11, color: '#F57F17' },
  rateText: { fontSize: 11, color: '#F57F17', fontWeight: '700' },

  // Loading skeletons
  loadingWrap: { padding: 12, gap: 12 },
  skeleton: { height: 130, borderRadius: 8, backgroundColor: '#E0E0E0' },

  // Empty
  emptyWrap: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
  emptyIllustration: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#212121', marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 13, color: '#757575', textAlign: 'center', lineHeight: 20 },
});