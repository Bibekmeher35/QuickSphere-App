import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRazorpay } from '@codearcade/expo-razorpay';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const IMAGE_HEIGHT = 300;

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  Pending:   { color: '#F97316', bg: '#FFF7ED', icon: '⏳' },
  Accepted:  { color: '#F97316', bg: '#FFF7ED', icon: '✓'  },
  Active:    { color: '#F97316', bg: '#FFF7ED', icon: '🔧' },
  Completed: { color: '#000000', bg: '#F3F4F6', icon: '✔'  },
  Paid:      { color: '#000000', bg: '#F3F4F6', icon: '💳' },
  Rejected:  { color: '#DC2626', bg: '#FEF2F2', icon: '✕'  },
  Cancelled: { color: '#DC2626', bg: '#FEF2F2', icon: '✕'  },
};

// ─── IMAGE CAROUSEL ───────────────────────────────────────────────────────────
/**
 * Wire up real images by passing:
 *   images={booking?.serviceId?.images}
 * where each item is: { uri: 'https://...' }
 *
 * Until you have real images, placeholder tiles are shown.
 */
function ServiceImageCarousel({ images = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  const tiles = images.length
    ? images
    : [
        { placeholder: true, label: 'Service Photo 1', color: '#E0E7FF' },
        { placeholder: true, label: 'Service Photo 2', color: '#FCE7F3' },
        { placeholder: true, label: 'Service Photo 3', color: '#D1FAE5' },
      ];

  return (
    <View style={cs.wrap}>
      <Animated.FlatList
        data={tiles}
        keyExtractor={(_, i) => String(i)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={(e) =>
          setActiveIdx(Math.round(e.nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item }) =>
          item.uri ? (
            <Image source={{ uri: item.uri }} style={cs.image} resizeMode="cover" />
          ) : (
            <View style={[cs.placeholder, { backgroundColor: item.color }]}>
              <View style={cs.camIcon}>
                <Text style={{ fontSize: 30 }}>📷</Text>
              </View>
              <Text style={cs.label}>{item.label}</Text>
              <Text style={cs.sub}>Pass images={'{'}booking.serviceId.images{'}'}</Text>
            </View>
          )
        }
      />
      {/* Dot indicators */}
      <View style={cs.dots}>
        {tiles.map((_, i) => (
          <View key={i} style={[cs.dot, i === activeIdx && cs.dotActive]} />
        ))}
      </View>
      {/* Bottom fade */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.4)']}
        style={cs.fade}
        pointerEvents="none"
      />
    </View>
  );
}

const cs = StyleSheet.create({
  wrap: { width, height: IMAGE_HEIGHT, backgroundColor: '#E5E7EB' },
  image: { width, height: IMAGE_HEIGHT },
  placeholder: {
    width, height: IMAGE_HEIGHT,
    justifyContent: 'center', alignItems: 'center', gap: 10,
  },
  camIcon: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center', alignItems: 'center',
  },
  label: { fontSize: 15, fontWeight: '700', color: '#374151' },
  sub: { fontSize: 11, color: '#9CA3AF', textAlign: 'center', paddingHorizontal: 32 },
  dots: {
    position: 'absolute', bottom: 14, width: '100%',
    flexDirection: 'row', justifyContent: 'center', gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { width: 20, backgroundColor: '#fff' },
  fade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 },
});

// ─── TIMELINE STEP ────────────────────────────────────────────────────────────
function TimelineStep({ item, isLast }) {
  const cfg = STATUS_CONFIG[item.status] || { color: '#6B7280', bg: '#F9FAFB', icon: '•' };
  return (
    <View style={tl.row}>
      <View style={tl.rail}>
        <View style={[tl.dot, { backgroundColor: cfg.color }]}>
          <Text style={tl.icon}>{cfg.icon}</Text>
        </View>
        {!isLast && <View style={[tl.line, { backgroundColor: cfg.color + '40' }]} />}
      </View>
      <View style={[tl.bubble, { borderLeftColor: cfg.color }]}>
        <Text style={[tl.status, { color: cfg.color }]}>{item.status}</Text>
        <Text style={tl.time}>{new Date(item.at).toLocaleString()}</Text>
      </View>
    </View>
  );
}

const tl = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  rail: { alignItems: 'center', width: 28 },
  dot: {
    width: 28, height: 28, borderRadius: 6,
    justifyContent: 'center', alignItems: 'center', backgroundColor: '#F97316',
  },
  icon: { fontSize: 13, color: '#fff' },
  line: { width: 2, flex: 1, minHeight: 16, marginVertical: 4, backgroundColor: '#E5E7EB' },
  bubble: {
    flex: 1,
    backgroundColor: '#FFFFFF', borderRadius: 8,
    borderWidth: 1.5, borderColor: '#E5E7EB',
    borderLeftWidth: 4, borderLeftColor: '#000000',
    paddingHorizontal: 16, paddingVertical: 12, marginBottom: 12,
  },
  status: { fontWeight: '800', fontSize: 14, color: '#000000' },
  time: { color: '#6B7280', fontSize: 12, marginTop: 4, fontWeight: '600' },
});

// ─── SECTION CARD ─────────────────────────────────────────────────────────────
function SCard({ title, children }) {
  return (
    <View style={sc.card}>
      {title ? <Text style={sc.title}>{title}</Text> : null}
      {children}
    </View>
  );
}
const sc = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 12,
    padding: 20, marginHorizontal: 20, marginBottom: 20,
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  title: {
    fontSize: 13, fontWeight: '900', color: '#4B5563',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16,
  },
});

// ─── MAIN SCREEN ──────────────────────────────────────────────────────────────
export default function BookingDetailScreen({ route, navigation }) {
  const { bookingId } = route.params || {};
  const { user } = useAuth();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const statusRef = useRef(null);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const { openCheckout, RazorpayUI } = useRazorpay();

  const loadBooking = useCallback(async () => {
    try {
      setLoading(true);
      const resp = await api.get(`/api/bookings/${bookingId}`);
      setBooking(resp.data.booking);
    } catch (e) {
      Alert.alert('Failed to load booking', e?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    if (!bookingId) return;
    loadBooking().then(() =>
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start()
    );
    const interval = setInterval(() => {
      if (statusRef.current === 'Paid') { clearInterval(interval); return; }
      loadBooking();
    }, 2500);
    return () => clearInterval(interval);
  }, [bookingId, loadBooking]);

  useEffect(() => { statusRef.current = booking?.status || null; }, [booking?.status]);

  // Payment only allowed when provider has completed the work
  const canPay = booking?.status === 'Completed';
  // Review only allowed after payment
  const canReview = booking?.status === 'Paid';
  // Work in progress states
  const isAccepted = booking?.status === 'Accepted';
  const isActive = booking?.status === 'Active';
  const isPending = booking?.status === 'Pending';

  const timeline = useMemo(() => {
    return [...(booking?.timeline || [])].sort((a, b) => new Date(a.at) - new Date(b.at));
  }, [booking]);

  const cfg = STATUS_CONFIG[booking?.status] || { color: '#6B7280', bg: '#F9FAFB', icon: '⏳' };

  function handleCancelRequest() {
    Alert.alert('Cancel Request', 'Are you sure you want to cancel this booking request?', [
      { text: 'Keep Request', style: 'cancel' },
      {
        text: 'Cancel Request',
        style: 'destructive',
        onPress: async () => {
          try {
            setCancelling(true);
            await api.delete(`/api/bookings/${bookingId}`);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', e?.response?.data?.error || 'Could not cancel booking');
          } finally {
            setCancelling(false);
          }
        },
      },
    ]);
  }

  async function handlePay() {
    if (!bookingId || !user) return Alert.alert('Session missing', 'Please login again.');
    try {
      setPaying(true);
      const { data } = await api.post(`/api/bookings/${bookingId}/pay/create-order`);
      const { orderId, amount, currency, keyId } = data;
      if (!keyId || !orderId) {
        setPaying(false);
        return Alert.alert('Payment error', 'Could not start checkout. Check Razorpay keys on the server.');
      }
      if (Platform.OS === 'web') {
        setPaying(false);
        // On web, you'd typically load Razorpay's checkout script dynamically
        // and use window.Razorpay. For now, we alert the user.
        return Alert.alert('Platform Not Supported', 'Paying via Razorpay in this app is currently not supported on the web platform. Please use the mobile app.');
      }

      openCheckout(
        {
          key: keyId, amount, currency, order_id: orderId,
          name: 'QuickSphere', description: 'Service booking payment',
          prefill: { name: user?.name || '', email: user?.email || '', contact: user?.phone || '' },
          notes: { bookingId: String(bookingId) },
          theme: { color: '#2563EB' },
        },
        {
          onSuccess: async (d) => {
            try {
              const verifyRes = await api.post(`/api/bookings/${bookingId}/pay/verify`, {
                razorpay_order_id: d.razorpay_order_id,
                razorpay_payment_id: d.razorpay_payment_id,
                razorpay_signature: d.razorpay_signature,
              });
              await loadBooking();
              const pid = verifyRes.data?.booking?.razorpay?.paymentId || d.razorpay_payment_id;
              Alert.alert(
                'Payment successful',
                pid ? `Thank you. Your payment is confirmed.\n\nReference: ${pid}` : 'Thank you. Your payment is confirmed.',
                [{ text: 'OK' }]
              );
            } catch (e) {
              Alert.alert('Verification failed', e?.response?.data?.error || 'Please try again.');
            } finally {
              setPaying(false);
            }
          },
          onFailure: (e) => {
            setPaying(false);
            const desc = e?.description || e?.code || 'Please try again.';
            Alert.alert('Payment failed', String(desc));
          },
          onClose: () => setPaying(false),
        }
      );
    } catch (e) {
      setPaying(false);
      Alert.alert('Payment error', e?.response?.data?.error || 'Please try again.');
    }
  }

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Floating back button */}
      <Pressable onPress={() => navigation.goBack()} style={s.back} hitSlop={12}>
        <Text style={s.backText}>‹</Text>
      </Pressable>

      <Animated.ScrollView style={{ opacity: fadeAnim }} showsVerticalScrollIndicator={false}>

        {/* ── HERO CAROUSEL ── */}
        <ServiceImageCarousel images={booking?.serviceId?.images || []} />

        {/* ── SERVICE TITLE + STATUS ── */}
        <View style={s.heroRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>
              {booking?.serviceId?.name || (loading ? 'Loading…' : 'Service')}
            </Text>
            {booking?.serviceId?.category
              ? <Text style={s.category}>{booking.serviceId.category}</Text>
              : null}
          </View>
          <View style={[s.badge, { backgroundColor: cfg.bg }]}>
            <Text style={s.badgeIcon}>{cfg.icon}</Text>
            <Text style={[s.badgeText, { color: cfg.color }]}>{booking?.status || '…'}</Text>
          </View>
        </View>

        {/* ── PRICE + BOOKING ID ── */}
        <SCard>
          <View style={s.priceRow}>
            <View>
              <Text style={s.priceMeta}>Total Amount</Text>
              <Text style={s.price}>₹{booking?.price ?? '—'}</Text>
            </View>
            <View style={s.idWrap}>
              <Text style={s.idLabel}>Booking ID</Text>
              <Text style={s.idVal}>#{String(bookingId || '').slice(-8).toUpperCase()}</Text>
            </View>
          </View>
        </SCard>

        {/* ── PROVIDER ── */}
        {booking?.providerId ? (
          <SCard title="Service Provider">
            <View style={s.provRow}>
              {/* Avatar – replace with real image via booking.providerId.avatar */}
              <View style={s.avatarShadow}>
                {booking.providerId.avatar ? (
                  <Image source={{ uri: booking.providerId.avatar }} style={s.avatar} />
                ) : (
                  <View style={[s.avatar, s.avatarFallback]}>
                    <Text style={s.avatarLetter}>
                      {booking.providerId.name?.charAt(0).toUpperCase() || 'P'}
                    </Text>
                  </View>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.provName}>{booking.providerId.name}</Text>
                {booking.providerId.locationText
                  ? <Text style={s.provLoc}>📍 {booking.providerId.locationText}</Text>
                  : null}
                {booking.providerId.rating
                  ? (
                    <View style={s.ratingRow}>
                      <Text style={s.star}>★</Text>
                      <Text style={s.ratingVal}>{booking.providerId.rating}</Text>
                    </View>
                  ) : null}
              </View>
            </View>
          </SCard>
        ) : null}

        {/* ── TIMELINE ── */}
        <SCard title="Order Timeline">
          {timeline.length
            ? timeline.map((t, i) => (
                <TimelineStep key={`${t.status}-${i}`} item={t} isLast={i === timeline.length - 1} />
              ))
            : <Text style={s.muted}>{loading ? 'Loading…' : 'No updates yet.'}</Text>}
        </SCard>

        {/* ── WHAT'S INCLUDED ── */}
        <SCard title="What's Included">
          {(booking?.serviceId?.includes || [
            { icon: '✓', text: 'Professional expert assigned' },
            { icon: '✓', text: 'Background-verified provider' },
            { icon: '✓', text: 'Service warranty included' },
          ]).map((item, i) => (
            <View key={i} style={s.inclRow}>
              <View style={s.inclDot}><Text style={s.inclIcon}>{item.icon || '✓'}</Text></View>
              <Text style={s.inclText}>{item.text}</Text>
            </View>
          ))}
        </SCard>

        {/* ── CTA ── */}
        <View style={s.ctaWrap}>
          {isPending && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: '#F9FAFB', borderColor: '#000000', borderWidth: 1.5, marginBottom: 16 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#000000' }]}>⏳ Awaiting Provider</Text>
                <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider needs to accept your booking.</Text>
              </View>
              <TouchableOpacity
                onPress={handleCancelRequest}
                disabled={cancelling}
                activeOpacity={0.8}
                style={[s.reviewBtn, { borderColor: '#E5E7EB', backgroundColor: '#FFFFFF' }]}
              >
                <Text style={{ fontSize: 18 }}>🗑️</Text>
                <Text style={{ fontWeight: '800', color: '#DC2626', fontSize: 16 }}>
                  {cancelling ? 'Cancelling...' : 'Cancel Request'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {isAccepted && (
            <View style={[s.statusNotice, { backgroundColor: '#F9FAFB', borderColor: '#E5E7EB' }]}>
              <Text style={[s.statusNoticeTitle, { color: '#000000' }]}>✅ Booking Accepted</Text>
              <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider has accepted the job and will arrive at the scheduled time.</Text>
            </View>
          )}

          {isActive && (
            <View style={[s.statusNotice, { backgroundColor: '#F9FAFB', borderColor: '#E5E7EB' }]}>
              <Text style={[s.statusNoticeTitle, { color: '#000000' }]}>🔧 Work in Progress</Text>
              <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider is currently delivering the service. Payment will be unlocked after they complete the work.</Text>
            </View>
          )}

          {canPay && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: '#F9FAFB', borderColor: '#000000', borderWidth: 1.5, marginBottom: 16 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#000000' }]}>🏁 Work Completed</Text>
                <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider has finished the work. Please complete the payment.</Text>
              </View>
              <TouchableOpacity
                onPress={handlePay}
                disabled={paying}
                activeOpacity={0.85}
                style={s.payOuter}
              >
                <View style={s.payBtn}>
                  <Text style={{ fontSize: 18 }}>💳</Text>
                  <Text style={s.payBtnText}>
                    {paying ? 'Processing…' : `Pay ₹${booking?.price ?? ''}`}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          )}

          {booking?.status === 'Rejected' && (
            <View style={[s.statusNotice, { backgroundColor: '#FFFFFF', borderColor: '#DC2626', borderWidth: 1.5 }]}>
              <Text style={[s.statusNoticeTitle, { color: '#DC2626' }]}>❌ Booking Declined</Text>
              <Text style={[s.statusNoticeText, { color: '#7F1D1D' }]}>The provider could not accept your booking.</Text>
            </View>
          )}

          {canReview && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: '#F9FAFB', borderColor: '#E5E7EB', marginBottom: 16 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#000000' }]}>💳 Payment Received</Text>
                <Text style={[s.statusNoticeText, { color: '#374151' }]}>Thank you! Your payment is complete. You may now leave a review.</Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('Review', { bookingId: bookingId })}
                activeOpacity={0.8}
                style={[s.reviewBtn, { backgroundColor: '#F97316', borderColor: '#F97316' }]}
              >
                <Text style={{ fontSize: 18 }}>⭐</Text>
                <Text style={[s.reviewBtnText, { color: '#FFFFFF' }]}>Rate this service</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('BookingHistory')} style={s.histLink} activeOpacity={0.7}>
          <Text style={s.histLinkText}>← Back to Booking History</Text>
        </TouchableOpacity>

        <View style={{ height: 48 }} />
      </Animated.ScrollView>

      {RazorpayUI}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },

  back: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 52 : 36,
    left: 20,
    zIndex: 99,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, elevation: 4,
  },
  backText: { color: '#000000', fontSize: 26, lineHeight: 30, marginTop: -2 },

  heroRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12, gap: 12,
  },
  name: {
    fontSize: 26, fontWeight: '900', color: '#000000', lineHeight: 32, letterSpacing: -0.5,
  },
  category: { fontSize: 14, color: '#6B7280', marginTop: 4, fontWeight: '700' },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginTop: 4,
    borderWidth: 1.5, borderColor: '#E5E7EB'
  },
  badgeIcon: { fontSize: 13 },
  badgeText: { fontSize: 14, fontWeight: '900' },

  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceMeta: { fontSize: 13, color: '#6B7280', fontWeight: '800', marginBottom: 2 },
  price: {
    fontSize: 34, fontWeight: '900', color: '#000000', letterSpacing: -1,
  },
  idWrap: { alignItems: 'flex-end' },
  idLabel: { fontSize: 12, color: '#6B7280', fontWeight: '800' },
  idVal: { fontSize: 15, fontWeight: '900', color: '#000000', letterSpacing: 1, marginTop: 2 },

  provRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatarShadow: {},
  avatar: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  avatarFallback: { backgroundColor: '#F3F4F6' },
  avatarLetter: { fontSize: 22, fontWeight: '900', color: '#000000' },
  provName: { fontSize: 18, fontWeight: '900', color: '#000000' },
  provLoc: { fontSize: 14, color: '#4B5563', marginTop: 4, fontWeight: '600' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  star: { color: '#000000', fontSize: 14 },
  ratingVal: { fontWeight: '800', color: '#000000', fontSize: 14 },

  inclRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  inclDot: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#FFF7ED', justifyContent: 'center', alignItems: 'center',
  },
  inclIcon: { fontSize: 12, color: '#F97316', fontWeight: '900' },
  inclText: { fontSize: 15, color: '#000000', fontWeight: '700', flex: 1 },

  ctaWrap: { paddingHorizontal: 20, gap: 12, marginBottom: 12 },
  ctaColumn: { width: '100%' },
  statusNotice: { padding: 16, borderRadius: 8, borderWidth: 1.5, borderColor: '#E5E7EB' },
  statusNoticeTitle: { fontWeight: '900', fontSize: 16, marginBottom: 4 },
  statusNoticeText: { fontWeight: '600', fontSize: 14, lineHeight: 20 },
  payOuter: {
    borderRadius: 8, overflow: 'hidden',
    shadowColor: '#F97316', shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  payBtn: {
    paddingVertical: 18, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#F97316',
  },
  payBtnText: { color: '#FFFFFF', fontWeight: '900', fontSize: 16, letterSpacing: 0.5 },

  reviewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18, borderRadius: 8,
    borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF',
  },
  reviewBtnText: { fontWeight: '900', color: '#000000', fontSize: 16 },

  histLink: { paddingVertical: 16, alignItems: 'center' },
  histLinkText: { fontSize: 14, color: '#6B7280', fontWeight: '600' },

  muted: { color: '#9CA3AF', fontSize: 14 },
  disclaimer: {
    marginTop: 10,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
});