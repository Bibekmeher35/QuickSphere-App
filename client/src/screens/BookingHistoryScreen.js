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
  pending:   { color: '#EA580C', bg: '#FFEDD5', icon: '○', label: 'Pending'   },
  accepted:  { color: '#0284C7', bg: '#E0F2FE', icon: '✓', label: 'Accepted'  },
  active:    { color: '#7C3AED', bg: '#EDE9FE', icon: '↻', label: 'In Progress' },
  completed: { color: '#16A34A', bg: '#DCFCE7', icon: '✔', label: 'Completed' },
  paid:      { color: '#059669', bg: '#D1FAE5', icon: '💳', label: 'Paid' },
  cancelled: { color: '#E11D48', bg: '#FFE4E6', icon: '✕', label: 'Cancelled' },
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
  root: { flex: 1, backgroundColor: '#F8FAFC' },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  headerTitle: { color: '#0F172A', fontSize: 24, fontWeight: '800', letterSpacing: 0.2 },
  headerBadge: {
    marginLeft: 10, backgroundColor: '#EFF6FF',
    borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2,
    borderWidth: 1, borderColor: '#BFDBFE'
  },
  headerBadgeText: { color: '#1D4ED8', fontSize: 13, fontWeight: '800' },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F1F5F9', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10,
    borderWidth: 1.5, borderColor: '#E2E8F0',
  },
  searchIcon: { fontSize: 16, marginRight: 8, opacity: 0.6 },
  searchInput: { flex: 1, fontSize: 15, color: '#334155', padding: 0, fontWeight: '500' },
  clearBtn: { fontSize: 14, color: '#94A3B8', paddingHorizontal: 6, fontWeight: '800' },

  // Filter chips
  filtersContainer: { paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  chip: {
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: 20, backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E2E8F0',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1
  },
  chipActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  chipText: { fontSize: 13, fontWeight: '700', color: '#64748B' },
  chipTextActive: { color: '#FFFFFF' },

  // Summary strip
  summaryStrip: { paddingHorizontal: 20, paddingBottom: 10 },
  summaryText: { fontSize: 13, color: '#94A3B8', fontWeight: '600' },

  // List
  listContent: { paddingHorizontal: 16, paddingBottom: 32, paddingTop: 6 },

  // Card
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 20, marginBottom: 16,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3,
    overflow: 'hidden',
  },
  cardPressed: { backgroundColor: '#F8FAFC', transform: [{ scale: 0.99 }] },

  cardHeader: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingTop: 18, paddingBottom: 14,
  },
  serviceIconWrap: {
    width: 48, height: 48, borderRadius: 12,
    backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#F1F5F9'
  },
  serviceIcon: { fontSize: 22 },
  serviceName: { fontSize: 17, fontWeight: '800', color: '#0F172A', letterSpacing: -0.3 },
  bookingId: { fontSize: 12, color: '#94A3B8', marginTop: 3, fontWeight: '600', letterSpacing: 0.5 },

  statusBadge: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8,
  },
  statusIcon: { fontSize: 11, fontWeight: '900', marginRight: 4 },
  statusText: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.3 },

  // Dashed divider
  dashedDividerWrapper: {
    marginHorizontal: 18,
    marginBottom: 10,
    overflow: 'hidden',
  },
  dashedText: {
    color: '#E2E8F0',
    fontSize: 16,
    letterSpacing: 2,
    fontWeight: '300',
  },

  // Details
  detailsRow: { flexDirection: 'row', paddingHorizontal: 18, paddingBottom: 14 },
  detailBlock: { flex: 1 },
  detailDivider: { width: 1, backgroundColor: '#F1F5F9', marginHorizontal: 16 },
  detailLabel: { fontSize: 10, color: '#94A3B8', fontWeight: '800', letterSpacing: 0.8, marginBottom: 4 },
  detailValue: { fontSize: 14, color: '#0F172A', fontWeight: '700' },

  // Footer
  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: '#F1F5F9',
    paddingHorizontal: 18, paddingVertical: 14,
    backgroundColor: '#F8FAFC',
  },
  viewDetails: { fontSize: 13, color: '#3B82F6', fontWeight: '800' },
  rateChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFBEB', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 6, gap: 4,
    borderWidth: 1, borderColor: '#FEF3C7'
  },
  rateStar: { fontSize: 13, color: '#F59E0B' },
  rateText: { fontSize: 12, color: '#D97706', fontWeight: '800' },

  // Loading skeletons
  loadingWrap: { padding: 16, gap: 16 },
  skeleton: { height: 160, borderRadius: 16, backgroundColor: '#E2E8F0' },

  // Empty
  emptyWrap: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 32 },
  emptyIllustration: { fontSize: 72, marginBottom: 20 },
  emptyTitle: { fontSize: 19, fontWeight: '800', color: '#0F172A', marginBottom: 8, textAlign: 'center' },
  emptySubtitle: { fontSize: 15, color: '#64748B', textAlign: 'center', lineHeight: 22, fontWeight: '500' },
});