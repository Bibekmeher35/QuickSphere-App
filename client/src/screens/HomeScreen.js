import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const AMBER = '#F97316';
const AMBER_SOFT = '#FFF7ED';

function firstName(full) {
  return String(full || '').trim().split(/\s+/)[0] || 'there';
}

function timeOfDayGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const getCategoryIcon = (name) => {
  const n = String(name).toLowerCase();
  if (n.includes('clean')) return 'sparkles';
  if (n.includes('repair') || n.includes('fix')) return 'hammer';
  if (n.includes('electric')) return 'flash';
  if (n.includes('plumb')) return 'water';
  if (n.includes('paint')) return 'color-palette';
  if (n.includes('beauty') || n.includes('salon') || n.includes('hair')) return 'cut';
  if (n.includes('move') || n.includes('pack')) return 'cube';
  if (n.includes('ac') || n.includes('hvac') || n.includes('air')) return 'snow';
  if (n.includes('pest')) return 'bug';
  if (n.includes('garden') || n.includes('lawn')) return 'leaf';
  if (n.includes('security') || n.includes('cctv')) return 'lock-closed';
  return 'star';
};

const STATUS_COLORS = {
  Pending:   { color: AMBER,     bg: AMBER_SOFT },
  Accepted:  { color: AMBER,     bg: AMBER_SOFT },
  Active:    { color: AMBER,     bg: AMBER_SOFT },
  Completed: { color: '#059669', bg: '#ECFDF5'  },
  Paid:      { color: '#059669', bg: '#ECFDF5'  },
  Rejected:  { color: '#DC2626', bg: '#FEF2F2'  },
  Cancelled: { color: '#DC2626', bg: '#FEF2F2'  },
};
const getStatusStyle = (s) =>
  STATUS_COLORS[s] || { color: '#6B7280', bg: '#F3F4F6' };

// ─── Special Offers Data ──────────────────────────────────────────────────────
const OFFERS = [
  { id: '1', title: '20% OFF\nFirst Booking', sub: 'New users special', emoji: '🎉', dark: true },
  { id: '2', title: 'Same-Day\nService!', sub: 'Book before 2 PM', emoji: '⚡', dark: false },
  { id: '3', title: 'Top Rated\nProviders', sub: 'Verified & 5★', emoji: '⭐', dark: false },
];

// ─── Component: Category tile ─────────────────────────────────────────────────
function CategoryTile({ item, onPress }) {
  return (
    <TouchableOpacity style={s.catTile} onPress={onPress} activeOpacity={0.75}>
      <View style={s.catIconWrap}>
        <Ionicons name={getCategoryIcon(item)} size={24} color={AMBER} />
      </View>
      <Text style={s.catLabel} numberOfLines={2}>{String(item)}</Text>
    </TouchableOpacity>
  );
}

// ─── Component: Upcoming Booking Card ────────────────────────────────────────
function BookingCard({ booking, onPress }) {
  const st = getStatusStyle(booking.status);
  const date = booking.scheduledAt ? new Date(booking.scheduledAt) : null;
  const dateStr = date
    ? date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : '—';
  const timeStr = date
    ? date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <TouchableOpacity style={s.bookingCard} onPress={onPress} activeOpacity={0.8}>
      <View style={s.bookingCardLeft}>
        <Text style={s.bookingServiceName} numberOfLines={1}>
          {booking.serviceId?.name || 'Service'}
        </Text>
        {booking.providerId?.name ? (
          <Text style={s.bookingProvider}>With {booking.providerId.name}</Text>
        ) : null}
        <Text style={s.bookingDate}>
          {dateStr}{timeStr ? `  •  ${timeStr}` : ''}
        </Text>
      </View>
      <View style={[s.bookingBadge, { backgroundColor: st.bg }]}>
        <Text style={[s.bookingBadgeText, { color: st.color }]}>
          {booking.status}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const name = firstName(user?.name);

  const [categories, setCategories] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const loadCategories = useCallback(async () => {
    try {
      const resp = await api.get('/api/services');
      setCategories(resp.data.categories || []);
    } catch (e) {
      // silently fail on home screen
    } finally {
      setLoadingCats(false);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    try {
      const resp = await api.get('/api/bookings/user');
      const sorted = (resp.data.bookings || [])
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3); // show only 3 most recent
      setRecentBookings(sorted);
    } catch (e) {
      // silently fail
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadCategories(), loadBookings()]);
    setRefreshing(false);
  }, [loadCategories, loadBookings]);

  useFocusEffect(
    useCallback(() => {
      loadCategories();
      loadBookings();
    }, [loadCategories, loadBookings])
  );

  const filteredCats = search.trim()
    ? categories.filter((c) =>
        String(c).toLowerCase().includes(search.trim().toLowerCase())
      )
    : categories;

  const handleSearch = () => {
    if (search.trim()) {
      // Navigate to first matching category if found
      const match = categories.find((c) =>
        String(c).toLowerCase().includes(search.trim().toLowerCase())
      );
      if (match) navigation.navigate('ServiceList', { category: match });
    }
  };

  return (
    <ScrollView
      style={s.root}
      contentContainerStyle={s.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[AMBER]}
          tintColor={AMBER}
        />
      }
    >
      {/* ── HERO HEADER ── */}
      <View style={s.hero}>
        <View style={s.heroTextWrap}>
          <Text style={s.greeting}>
            {timeOfDayGreeting()}, {name}! 👋
          </Text>
          <Text style={s.heroSub}>What service can we help with today?</Text>
        </View>
      </View>

      {/* ── SEARCH BAR ── */}
      <View style={s.searchWrap}>
        <View style={s.searchBar}>
          <Text style={s.searchIcon}>🔍</Text>
          <TextInput
            style={s.searchInput}
            placeholder="Search services..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Text style={s.searchClear}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={s.searchBtn} onPress={handleSearch} activeOpacity={0.85}>
          <Text style={s.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* ── SPECIAL OFFERS ── */}
      <View style={s.section}>
        <View style={s.titleWrap}>
          <Text style={s.sectionTitle}>Special Offers</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.offersRow}>
          {OFFERS.map((offer) => (
            <TouchableOpacity
              key={offer.id}
              style={[s.offerCard, offer.dark && s.offerCardDark]}
              activeOpacity={0.85}
            >
              <Text style={s.offerEmoji}>{offer.emoji}</Text>
              <Text style={[s.offerTitle, offer.dark && s.offerTitleDark]}>
                {offer.title}
              </Text>
              <Text style={[s.offerSub, offer.dark && s.offerSubDark]}>{offer.sub}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── POPULAR SERVICES GRID ── */}
      <View style={s.section}>
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Popular Services</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Category')} activeOpacity={0.7}>
            <Text style={s.seeAll}>See all →</Text>
          </TouchableOpacity>
        </View>

        {loadingCats ? (
          <View style={s.skeletonGrid}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <View key={i} style={s.skeletonTile} />
            ))}
          </View>
        ) : (
          <View style={s.catGrid}>
            {(filteredCats.length ? filteredCats : categories).slice(0, 6).map((item) => (
              <CategoryTile
                key={String(item)}
                item={item}
                onPress={() => navigation.navigate('ServiceList', { category: item })}
              />
            ))}
          </View>
        )}
      </View>

      {/* ── UPCOMING BOOKINGS ── */}
      {(recentBookings.length > 0 || loadingBookings) && (
        <View style={s.section}>
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>Your Bookings</Text>
            <TouchableOpacity onPress={() => navigation.navigate('BookingHistory')} activeOpacity={0.7}>
              <Text style={s.seeAll}>View all →</Text>
            </TouchableOpacity>
          </View>

          {loadingBookings ? (
            <View style={s.skeletonList}>
              {[1, 2].map((i) => <View key={i} style={s.skeletonCard} />)}
            </View>
          ) : (
            <View style={s.bookingsList}>
              {recentBookings.map((b) => (
                <BookingCard
                  key={b._id}
                  booking={b}
                  onPress={() => navigation.navigate('BookingDetail', { bookingId: b._id })}
                />
              ))}
            </View>
          )}
        </View>
      )}

      {/* ── INSTANT BOOKING CTA ── */}
      <View style={s.section}>
        <View style={s.instantCard}>
          <View style={s.instantLeft}>
            <Text style={s.instantLabel}>Need help right now?</Text>
            <Text style={s.instantTitle}>Instant Booking</Text>
            <Text style={s.instantSub}>Providers available within 2 hours</Text>
          </View>
          <TouchableOpacity
            style={s.instantBtn}
            onPress={() => navigation.navigate('Category')}
            activeOpacity={0.85}
          >
            <Text style={s.instantBtnText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { paddingBottom: 32 },

  // Hero
  hero: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 20,
  },
  heroTextWrap: {},
  greeting: {
    fontSize: 26,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.5,
    lineHeight: 32,
  },
  heroSub: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: '600',
    marginTop: 4,
  },

  // Search
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 8,
  },
  searchIcon: { fontSize: 16, opacity: 0.7 },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#000000',
    fontWeight: '600',
    padding: 0,
  },
  searchClear: { fontSize: 14, color: '#9CA3AF', fontWeight: '800', paddingHorizontal: 4 },
  searchBtn: {
    backgroundColor: AMBER,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 14,
    shadowColor: AMBER,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  searchBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },

  // Section
  section: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  titleWrap: { marginBottom: 16 },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 14,
    color: AMBER,
    fontWeight: '800',
  },

  // Offers
  offersRow: { gap: 12, paddingRight: 4 },
  offerCard: {
    width: 160,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    gap: 6,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  offerCardDark: {
    backgroundColor: AMBER,
    borderColor: AMBER,
    shadowColor: AMBER,
    shadowOpacity: 0.3,
    elevation: 6,
  },
  offerEmoji: { fontSize: 28 },
  offerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#000000',
    lineHeight: 22,
    letterSpacing: -0.3,
  },
  offerTitleDark: { color: '#FFFFFF' },
  offerSub: { fontSize: 12, color: '#6B7280', fontWeight: '700' },
  offerSubDark: { color: 'rgba(255,255,255,0.8)' },

  // Category Grid
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  catTile: {
    width: '30%',
    aspectRatio: 0.9,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    flexGrow: 1,
  },
  catIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: AMBER_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  catIcon: { fontSize: 26 },
  catLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    textTransform: 'capitalize',
    lineHeight: 17,
  },

  // Skeleton loading
  skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  skeletonTile: {
    width: '30%',
    aspectRatio: 0.9,
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    flexGrow: 1,
  },
  skeletonList: { gap: 12 },
  skeletonCard: { height: 80, borderRadius: 12, backgroundColor: '#F3F4F6' },

  // Bookings
  bookingsList: { gap: 12 },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  bookingCardLeft: { flex: 1, paddingRight: 12 },
  bookingServiceName: { fontSize: 16, fontWeight: '900', color: '#000000', marginBottom: 4 },
  bookingProvider: { fontSize: 13, color: '#6B7280', fontWeight: '600', marginBottom: 4 },
  bookingDate: { fontSize: 13, color: '#9CA3AF', fontWeight: '700' },
  bookingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  bookingBadgeText: { fontSize: 12, fontWeight: '900' },

  // Instant booking CTA
  instantCard: {
    backgroundColor: '#1F2937',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  instantLeft: { flex: 1, gap: 4 },
  instantLabel: { fontSize: 12, color: AMBER, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  instantTitle: { fontSize: 22, fontWeight: '900', color: '#FFFFFF', letterSpacing: -0.5 },
  instantSub: { fontSize: 13, color: '#9CA3AF', fontWeight: '600' },
  instantBtn: {
    backgroundColor: AMBER,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 14,
    shadowColor: AMBER,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
    alignSelf: 'center',
  },
  instantBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 14 },
});
