import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import AnimatedPressable from '../components/AnimatedPressable';
import ShimmerSkeleton from '../components/ShimmerSkeleton';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { getCategoryImage } from '../utils/categoryImages';

// ─── Design tokens ───────────────────────────────────────────────────────────
const PURPLE       = '#4A1D96';
const PURPLE_DARK  = '#371272';
const PURPLE_LIGHT = '#EDE9F7';
const PURPLE_MID   = '#6B3FA0';
const ORANGE       = '#D4540F';
const ORANGE_SOFT  = '#FFF5EB';
const BG           = '#F8F6FB';

// ─── Helpers ─────────────────────────────────────────────────────────────────
function firstName(full) {
  return String(full || '').trim().split(/\s+/)[0] || 'there';
}

function timeOfDayGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}



const STATUS_COLORS = {
  Pending:   { color: ORANGE,    bg: ORANGE_SOFT },
  Accepted:  { color: ORANGE,    bg: '#FFFFFF', border: ORANGE },
  Active:    { color: '#FFFFFF',  bg: ORANGE, border: ORANGE },
  Completed: { color: '#059669', bg: '#ECFDF5' },
  Paid:      { color: '#6B7280', bg: '#F3F4F6' },
  Rejected:  { color: '#DC2626', bg: '#FEF2F2' },
  Cancelled: { color: '#DC2626', bg: '#FEF2F2' },
};
const getStatusStyle = (s) =>
  STATUS_COLORS[s] || { color: '#6B7280', bg: '#F3F4F6' };

// ─── Special Offers Data ──────────────────────────────────────────────────────
const OFFERS = [
  { id: '1', title: '20% OFF First\nBooking', sub: 'New users special', badge: 'New users', dark: true },
  { id: '2', title: 'Same-day\nservice!', sub: 'Book before 2 PM', icon: 'flash', dark: false },
  { id: '3', title: 'Top Rated\nProviders', sub: 'Verified & 5★', icon: 'star', dark: false },
];

// ─── Component: Carousel Banner ───────────────────────────────────────────────
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.75;
const SPACING = 12;

function OfferCarousel() {
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const nextIndex = (currentIndex + 1) % OFFERS.length;
      flatListRef.current?.scrollToOffset({
        offset: nextIndex * (CARD_WIDTH + SPACING),
        animated: true,
      });
      setCurrentIndex(nextIndex);
    }, 3000);
    return () => clearInterval(interval);
  }, [currentIndex]);

  const renderOffer = ({ item, index }) => {
    const inputRange = [
      (index - 1) * (CARD_WIDTH + SPACING),
      index * (CARD_WIDTH + SPACING),
      (index + 1) * (CARD_WIDTH + SPACING),
    ];
    const scale = scrollX.interpolate({
      inputRange,
      outputRange: [0.9, 1, 0.9],
      extrapolate: 'clamp',
    });
    const opacity = scrollX.interpolate({
      inputRange,
      outputRange: [0.6, 1, 0.6],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={{ transform: [{ scale }], opacity }}>
        <AnimatedPressable
          style={[s.offerCard, item.dark && s.offerCardDark, { width: CARD_WIDTH }]}
          scaleTo={0.95}
          haptic="light"
        >
          {item.badge && (
            <View style={s.offerBadge}>
              <Text style={s.offerBadgeText}>{item.badge}</Text>
            </View>
          )}
          {item.icon && (
            <View style={s.offerIconWrap}>
              <Ionicons name={item.icon} size={28} color={ORANGE} />
            </View>
          )}
          <Text style={[s.offerTitle, item.dark && s.offerTitleDark]}>
            {item.title}
          </Text>
          <Text style={[s.offerSub, item.dark && s.offerSubDark]}>{item.sub}</Text>
        </AnimatedPressable>
      </Animated.View>
    );
  };

  return (
    <View>
      <Animated.FlatList
        ref={flatListRef}
        data={OFFERS}
        renderItem={renderOffer}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + SPACING}
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: (SCREEN_WIDTH - CARD_WIDTH) / 2, gap: SPACING }}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      />
      <View style={s.dotsContainer}>
        {OFFERS.map((_, i) => (
          <View key={i} style={[s.dot, i === currentIndex && s.dotActive]} />
        ))}
      </View>
    </View>
  );
}

// ─── Component: Category tile ─────────────────────────────────────────────────
function CategoryTile({ item, onPress, scrollX, index }) {
  const CARD_W = 140;
  const SPACING = 12;
  const ITEM_SIZE = CARD_W + SPACING;
  
  const inputRange = [
    (index - 1) * ITEM_SIZE,
    index * ITEM_SIZE,
    (index + 1) * ITEM_SIZE,
  ];

  const translateX = scrollX ? scrollX.interpolate({
    inputRange,
    outputRange: [ITEM_SIZE * 0.25, 0, -ITEM_SIZE * 0.25],
    extrapolate: 'clamp',
  }) : 0;

  return (
    <AnimatedPressable style={[s.catTile, { width: CARD_W }]} onPress={onPress} scaleTo={0.96}>
      <View style={StyleSheet.absoluteFill}>
        <Animated.Image 
          source={getCategoryImage(item)} 
          style={[s.catImageFull, { transform: [{ translateX }] }]} 
          resizeMode="cover" 
        />
      </View>
      <LinearGradient 
        colors={['transparent', 'rgba(0,0,0,0.85)']} 
        style={s.catGradient} 
      />
      <Text style={s.catLabelFull} numberOfLines={2}>{String(item)}</Text>
    </AnimatedPressable>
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
    <AnimatedPressable style={s.bookingCard} onPress={onPress} scaleTo={0.97} haptic="medium">
      <View style={s.bookingCardLeft}>
        <Text style={s.bookingServiceName} numberOfLines={1}>
          {booking.serviceId?.name || 'Service'}
        </Text>
        {booking.providerId?.name ? (
          <Text style={s.bookingMeta}>
            With {booking.providerId.name}  ·  {dateStr}, {timeStr}
          </Text>
        ) : (
          <Text style={s.bookingMeta}>
            {dateStr}{timeStr ? `  ·  ${timeStr}` : ''}
          </Text>
        )}
      </View>
      <View style={[
        s.bookingBadge,
        { backgroundColor: st.bg },
        st.border && { borderWidth: 1.5, borderColor: st.border },
      ]}>
        <Text style={[s.bookingBadgeText, { color: st.color }]}>
          {booking.status}
        </Text>
      </View>
    </AnimatedPressable>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const name = firstName(user?.name);
  const catScrollX = useRef(new Animated.Value(0)).current;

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
        .slice(0, 3);
      setRecentBookings(sorted);
    } catch (e) {
      // silently fail
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
          colors={[PURPLE]}
          tintColor={PURPLE}
        />
      }
    >
      {/* ── HERO HEADER with curved bottom ── */}
      <LinearGradient
        colors={[PURPLE_DARK, PURPLE]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <Text style={s.greeting}>
          {timeOfDayGreeting()}, {name}!
        </Text>
        <Text style={s.heroSub}>What service can we help with today?</Text>

        {/* Search bar inside hero */}
        <View style={s.searchWrap}>
          <View style={s.searchBar}>
            <Ionicons name="search-outline" size={18} color="#9CA3AF" style={{ marginRight: 8 }} />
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
                <Ionicons name="close-circle" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
          <AnimatedPressable style={s.searchBtn} onPress={handleSearch} haptic="success">
            <Text style={s.searchBtnText}>Search</Text>
          </AnimatedPressable>
        </View>
      </LinearGradient>

      {/* ── SPECIAL OFFERS ── */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Special offers</Text>
        <OfferCarousel />
      </View>

      {/* ── POPULAR SERVICES GRID ── */}
      <View style={s.section}>
        <View style={s.sectionRow}>
          <Text style={s.sectionTitle}>Popular services</Text>
          <AnimatedPressable onPress={() => navigation.navigate('Category')} haptic="light">
            <Text style={s.seeAll}>See all →</Text>
          </AnimatedPressable>
        </View>

        {loadingCats ? (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={s.carouselBleed}
            contentContainerStyle={s.carouselContent}
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <ShimmerSkeleton key={i} style={s.catTile} />
            ))}
          </ScrollView>
        ) : (
          <Animated.FlatList 
            data={filteredCats.length ? filteredCats : categories}
            keyExtractor={(item) => String(item)}
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={s.carouselBleed}
            contentContainerStyle={s.carouselContent}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: catScrollX } } }],
              { useNativeDriver: true }
            )}
            scrollEventThrottle={16}
            renderItem={({ item, index }) => (
              <CategoryTile
                item={item}
                index={index}
                scrollX={catScrollX}
                onPress={() => navigation.navigate('ServiceList', { category: item })}
              />
            )}
          />
        )}
      </View>

      {/* ── YOUR BOOKINGS ── */}
      {(recentBookings.length > 0 || loadingBookings) && (
        <View style={s.section}>
          <View style={s.sectionRow}>
            <Text style={s.sectionTitle}>Your bookings</Text>
            <AnimatedPressable onPress={() => navigation.navigate('BookingHistory')} haptic="light">
              <Text style={s.seeAll}>View all →</Text>
            </AnimatedPressable>
          </View>

          {loadingBookings ? (
            <View style={s.skeletonList}>
              {[1, 2].map((i) => <ShimmerSkeleton key={i} style={s.skeletonCard} />)}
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
            <Text style={s.instantLabel}>NEED HELP RIGHT NOW?</Text>
            <Text style={s.instantTitle}>Instant booking</Text>
            <Text style={s.instantSub}>Providers available within 2 hours</Text>
          </View>
          <AnimatedPressable
            style={s.instantBtn}
            onPress={() => navigation.navigate('Category')}
            scaleTo={0.95}
            haptic="medium"
          >
            <Text style={s.instantBtnText}>Book now</Text>
          </AnimatedPressable>
        </View>
      </View>

      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  scroll: { paddingBottom: 32 },

  // Hero
  hero: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    lineHeight: 30,
  },
  heroSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 20,
  },

  // Search (inside hero)
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '500',
    padding: 0,
  },
  searchBtn: {
    backgroundColor: ORANGE,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: ORANGE,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  searchBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },

  // Section
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  seeAll: {
    fontSize: 14,
    color: ORANGE,
    fontWeight: '700',
  },

  // Offers
  offersRow: { gap: 12, paddingRight: 4, paddingTop: 8 },
  offerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginTop: 8,
  },
  offerCardDark: {
    backgroundColor: PURPLE,
    borderColor: PURPLE,
    shadowColor: PURPLE,
    shadowOpacity: 0.25,
    elevation: 6,
  },
  offerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: ORANGE,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 4,
  },
  offerBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  offerIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: PURPLE_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  offerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1F2937',
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  offerTitleDark: { color: '#FFFFFF' },
  offerSub: { fontSize: 12, color: '#6B7280', fontWeight: '600' },
  offerSubDark: { color: 'rgba(255,255,255,0.7)' },

  // Carousel dots
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D1D5DB',
  },
  dotActive: {
    width: 20,
    backgroundColor: ORANGE,
  },

  // Category Grid
  // Carousel specific
  carouselBleed: {
    marginHorizontal: -20,
  },
  carouselContent: {
    paddingHorizontal: 20,
    paddingBottom: 4,
    gap: 12,
  },
  catTile: {
    width: 140,
    height: 180,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    borderWidth: 1,
    borderColor: '#E8E4EF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  catImageFull: {
    width: '150%',
    height: '100%',
    position: 'absolute',
    left: '-25%',
  },
  catGradient: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: '60%',
  },
  catLabelFull: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    paddingHorizontal: 14,
    paddingBottom: 16,
    lineHeight: 20,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  // Skeleton loading
  skeletonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  skeletonTile: {
    width: '30%',
    aspectRatio: 0.95,
    backgroundColor: '#EDE9F7',
    borderRadius: 14,
    flexGrow: 1,
  },
  skeletonList: { gap: 12 },
  skeletonCard: { height: 72, borderRadius: 12, backgroundColor: '#EDE9F7' },

  // Bookings
  bookingsList: { gap: 10 },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E8E4EF',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  bookingCardLeft: { flex: 1, paddingRight: 12 },
  bookingServiceName: { fontSize: 15, fontWeight: '800', color: '#1F2937', marginBottom: 4 },
  bookingMeta: { fontSize: 12, color: '#9CA3AF', fontWeight: '600' },
  bookingBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  bookingBadgeText: { fontSize: 12, fontWeight: '800' },

  // Instant booking CTA
  instantCard: {
    backgroundColor: '#FFF5EB',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    borderWidth: 1,
    borderColor: '#FDDCB5',
  },
  instantLeft: { flex: 1, gap: 2 },
  instantLabel: { fontSize: 11, color: '#92400E', fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  instantTitle: { fontSize: 20, fontWeight: '800', color: '#1F2937', letterSpacing: -0.3 },
  instantSub: { fontSize: 12, color: ORANGE, fontWeight: '600', marginTop: 2 },
  instantBtn: {
    backgroundColor: ORANGE,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    shadowColor: ORANGE,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  instantBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});
