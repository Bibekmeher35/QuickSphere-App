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
  Pending:   { color: '#F59E0B', bg: '#FFFBEB', icon: '⏳' },
  Accepted:  { color: '#3B82F6', bg: '#EFF6FF', icon: '✓'  },
  Active:    { color: '#8B5CF6', bg: '#F5F3FF', icon: '🔧' },
  Completed: { color: '#10B981', bg: '#ECFDF5', icon: '✔'  },
  Paid:      { color: '#059669', bg: '#D1FAE5', icon: '💳' },
  Rejected:  { color: '#EF4444', bg: '#FEF2F2', icon: '✕'  },
  Cancelled: { color: '#EF4444', bg: '#FEF2F2', icon: '✕'  },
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
  row: { flexDirection: 'row', gap: 12, marginBottom: 4 },
  rail: { alignItems: 'center', width: 32 },
  dot: {
    width: 32, height: 32, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center',
  },
  icon: { fontSize: 13, color: '#fff' },
  line: { width: 2, flex: 1, minHeight: 20, marginVertical: 3 },
  bubble: {
    flex: 1,
    backgroundColor: '#FAFAFA', borderRadius: 12,
    borderLeftWidth: 3,
    paddingHorizontal: 14, paddingVertical: 10, marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  status: { fontWeight: '700', fontSize: 14 },
  time: { color: '#6B7280', fontSize: 12, marginTop: 2 },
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
    backgroundColor: '#FFFFFF', borderRadius: 24,
    padding: 20, marginHorizontal: 16, marginBottom: 16,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOpacity: 0.08, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  title: {
    fontSize: 12, fontWeight: '800', color: '#94A3B8',
    textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 16,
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
              <View style={[s.statusNotice, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A', marginBottom: 16 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#92400E' }]}>⏳ Awaiting Provider</Text>
                <Text style={[s.statusNoticeText, { color: '#B45309' }]}>The provider needs to accept your booking.</Text>
              </View>
              <TouchableOpacity
                onPress={handleCancelRequest}
                disabled={cancelling}
                activeOpacity={0.8}
                style={[s.reviewBtn, { borderColor: '#FECACA', backgroundColor: '#FEF2F2' }]}
              >
                <Text style={{ fontSize: 18 }}>🗑️</Text>
                <Text style={{ fontWeight: '800', color: '#DC2626', fontSize: 16 }}>
                  {cancelling ? 'Cancelling...' : 'Cancel Request'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {isAccepted && (
            <View style={[s.statusNotice, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
              <Text style={[s.statusNoticeTitle, { color: '#1E40AF' }]}>✅ Booking Accepted</Text>
              <Text style={[s.statusNoticeText, { color: '#1D4ED8' }]}>The provider has accepted the job and will arrive at the scheduled time.</Text>
            </View>
          )}

          {isActive && (
            <View style={[s.statusNotice, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}>
              <Text style={[s.statusNoticeTitle, { color: '#5B21B6' }]}>🔧 Work in Progress</Text>
              <Text style={[s.statusNoticeText, { color: '#6D28D9' }]}>The provider is currently delivering the service. Payment will be unlocked after they complete the work.</Text>
            </View>
          )}

          {canPay && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', marginBottom: 16 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#065F46' }]}>🏁 Work Completed</Text>
                <Text style={[s.statusNoticeText, { color: '#059669' }]}>The provider has finished the work. Please complete the payment.</Text>
              </View>
              <TouchableOpacity
                onPress={handlePay}
                disabled={paying}
                activeOpacity={0.88}
                style={s.payOuter}
              >
                <LinearGradient
                  colors={paying ? ['#93C5FD', '#93C5FD'] : ['#2563EB', '#1D4ED8']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={s.payBtn}
                >
                  <Text style={{ fontSize: 18 }}>💳</Text>
                  <Text style={s.payBtnText}>
                    {paying ? 'Processing…' : `Pay ₹${booking?.price ?? ''}`}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          )}

          {booking?.status === 'Rejected' && (
            <View style={[s.statusNotice, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
              <Text style={[s.statusNoticeTitle, { color: '#991B1B' }]}>❌ Booking Declined</Text>
              <Text style={[s.statusNoticeText, { color: '#DC2626' }]}>The provider could not accept your booking.</Text>
            </View>
          )}

          {canReview && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0', marginBottom: 16 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#334155' }]}>💳 Payment Received</Text>
                <Text style={[s.statusNoticeText, { color: '#475569' }]}>Thank you! Your payment is complete. You may now leave a review.</Text>
              </View>
              <TouchableOpacity
                onPress={() => navigation.navigate('Review', { bookingId: bookingId })}
                activeOpacity={0.8}
                style={s.reviewBtn}
              >
                <Text style={{ fontSize: 18 }}>⭐</Text>
                <Text style={s.reviewBtnText}>Rate this service</Text>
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
  root: { flex: 1, backgroundColor: '#F8FAFC' },

  back: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 52 : 36,
    left: 16,
    zIndex: 99,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  backText: { color: '#fff', fontSize: 26, lineHeight: 30, marginTop: -2 },

  heroRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: 16, paddingTop: 18, paddingBottom: 8, gap: 12,
  },
  name: {
    fontSize: 24, fontWeight: '900', color: '#0F172A', lineHeight: 30, letterSpacing: -0.5,
  },
  category: { fontSize: 13, color: '#64748B', marginTop: 4, fontWeight: '600' },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, marginTop: 4,
    borderWidth: 1, borderColor: '#F1F5F9'
  },
  badgeIcon: { fontSize: 13 },
  badgeText: { fontSize: 13, fontWeight: '800' },

  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceMeta: { fontSize: 12, color: '#94A3B8', fontWeight: '700', marginBottom: 2 },
  price: {
    fontSize: 32, fontWeight: '900', color: '#0F172A', letterSpacing: -1,
  },
  idWrap: { alignItems: 'flex-end' },
  idLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '700' },
  idVal: { fontSize: 14, fontWeight: '800', color: '#1E293B', letterSpacing: 1, marginTop: 2 },

  provRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarShadow: {
    shadowColor: '#000', shadowOpacity: 0.1,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 4,
  },
  avatar: { width: 54, height: 54, borderRadius: 27 },
  avatarFallback: { backgroundColor: '#DBEAFE', justifyContent: 'center', alignItems: 'center' },
  avatarLetter: { fontSize: 22, fontWeight: '800', color: '#2563EB' },
  provName: { fontSize: 16, fontWeight: '700', color: '#111827' },
  provLoc: { fontSize: 13, color: '#6B7280', marginTop: 3 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  star: { color: '#F59E0B', fontSize: 14 },
  ratingVal: { fontWeight: '700', color: '#374151', fontSize: 13 },

  inclRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  inclDot: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center',
  },
  inclIcon: { fontSize: 11, color: '#059669', fontWeight: '800' },
  inclText: { fontSize: 14, color: '#1E293B', fontWeight: '600', flex: 1 },

  ctaWrap: { paddingHorizontal: 16, gap: 12, marginBottom: 8 },
  ctaColumn: { width: '100%' },
  statusNotice: { padding: 16, borderRadius: 16, borderWidth: 1 },
  statusNoticeTitle: { fontWeight: '900', fontSize: 15, marginBottom: 4 },
  statusNoticeText: { fontWeight: '600', fontSize: 13, lineHeight: 18 },
  payOuter: {
    borderRadius: 16, overflow: 'hidden',
    shadowColor: '#2563EB', shadowOpacity: 0.3, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  payBtn: {
    paddingVertical: 18, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#0F172A', // Changed to deep slate for uniform premium look
  },
  payBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 17, letterSpacing: 0.5 },

  reviewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18, borderRadius: 16,
    borderWidth: 1.5, borderColor: '#FDE68A', backgroundColor: '#FFFBEB',
  },
  reviewBtnText: { fontWeight: '800', color: '#B45309', fontSize: 16 },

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