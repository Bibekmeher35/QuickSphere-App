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
  Linking,
} from 'react-native';
import AnimatedPressable from '../components/AnimatedPressable';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRazorpay } from '@codearcade/expo-razorpay';
import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const IMAGE_HEIGHT = 300;

const PURPLE       = '#4A1D96';
const PURPLE_DARK  = '#371272';
const PURPLE_LIGHT = '#EDE9F7';
const PURPLE_MID   = '#6B3FA0';
const ORANGE       = '#D4540F';

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  Pending:   { color: ORANGE,    bg: '#FFF5EB', icon: 'time-outline' },
  Accepted:  { color: ORANGE,    bg: '#FFF5EB', icon: 'checkmark-outline' },
  Active:    { color: PURPLE,    bg: PURPLE_LIGHT, icon: 'construct-outline' },
  Completed: { color: '#374151', bg: '#F3F4F6', icon: 'checkmark-done-outline' },
  Paid:      { color: '#059669', bg: '#ECFDF5', icon: 'card-outline' },
  Rejected:  { color: '#DC2626', bg: '#FEF2F2', icon: 'close-outline' },
  Cancelled: { color: '#DC2626', bg: '#FEF2F2', icon: 'close-outline' },
};

// ─── IMAGE CAROUSEL ───────────────────────────────────────────────────────────
function ServiceImageCarousel({ images = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  const tiles = images.length
    ? images
    : [
        { placeholder: true, label: 'Service Photo 1', color: PURPLE_LIGHT },
        { placeholder: true, label: 'Service Photo 2', color: '#FCE7F3' },
        { placeholder: true, label: 'Service Photo 3', color: '#D1FAE5' },
      ];

  return (
    <View style={crs.wrap}>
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
            <Image source={{ uri: item.uri }} style={crs.image} resizeMode="cover" />
          ) : (
            <View style={[crs.placeholder, { backgroundColor: item.color }]}>
              <View style={crs.camIcon}>
                <Ionicons name="camera-outline" size={30} color={PURPLE_MID} />
              </View>
              <Text style={crs.label}>{item.label}</Text>
              <Text style={crs.sub}>Pass images={'{'}booking.serviceId.images{'}'}</Text>
            </View>
          )
        }
      />
      {/* Dot indicators */}
      <View style={crs.dots}>
        {tiles.map((_, i) => {
          const w = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: [6, 20, 6],
            extrapolate: 'clamp',
          });
          const bg = scrollX.interpolate({
            inputRange: [(i - 1) * width, i * width, (i + 1) * width],
            outputRange: ['rgba(255,255,255,0.4)', 'rgba(255,255,255,1)', 'rgba(255,255,255,0.4)'],
            extrapolate: 'clamp',
          });
          return (
            <Animated.View key={i} style={[crs.dot, { width: w, backgroundColor: bg }]} />
          );
        })}
      </View>
      {/* Bottom fade */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.4)']}
        style={crs.fade}
        pointerEvents="none"
      />
    </View>
  );
}

const crs = StyleSheet.create({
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
  dot: { width: 6, height: 6, borderRadius: 3 },
  fade: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 },
});

// ─── TIMELINE STEP ────────────────────────────────────────────────────────────
function TimelineStep({ item, isLast }) {
  const cfg = STATUS_CONFIG[item.status] || { color: '#6B7280', bg: '#F9FAFB', icon: 'ellipse-outline' };
  return (
    <View style={tl.row}>
      <View style={tl.rail}>
        <View style={[tl.dot, { backgroundColor: cfg.color }]}>
          <Ionicons name={cfg.icon} size={14} color="#FFFFFF" />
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
    width: 28, height: 28, borderRadius: 8,
    justifyContent: 'center', alignItems: 'center', backgroundColor: PURPLE,
  },
  line: { width: 2, flex: 1, minHeight: 16, marginVertical: 4, backgroundColor: '#E5E7EB' },
  bubble: {
    flex: 1,
    backgroundColor: '#FFFFFF', borderRadius: 10,
    borderWidth: 1, borderColor: '#E8E4EF',
    borderLeftWidth: 4, borderLeftColor: PURPLE,
    paddingHorizontal: 16, paddingVertical: 12, marginBottom: 12,
  },
  status: { fontWeight: '800', fontSize: 14, color: PURPLE },
  time: { color: '#6B7280', fontSize: 12, marginTop: 4, fontWeight: '500' },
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
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 20, marginHorizontal: 20, marginBottom: 16,
    borderWidth: 1, borderColor: '#E8E4EF',
  },
  title: {
    fontSize: 12, fontWeight: '800', color: '#9CA3AF',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14,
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
  const [calling, setCalling] = useState(false);
  const [virtualNumber, setVirtualNumber] = useState(null);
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

  const canPay = booking?.status === 'Completed';
  const canReview = booking?.status === 'Paid';
  const isAccepted = booking?.status === 'Accepted';
  const isActive = booking?.status === 'Active';
  const isPending = booking?.status === 'Pending';

  const timeline = useMemo(() => {
    return [...(booking?.timeline || [])].sort((a, b) => new Date(a.at) - new Date(b.at));
  }, [booking]);

  const cfg = STATUS_CONFIG[booking?.status] || { color: '#6B7280', bg: '#F9FAFB', icon: 'time-outline' };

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
        return Alert.alert('Platform Not Supported', 'Paying via Razorpay in this app is currently not supported on the web platform. Please use the mobile app.');
      }

      openCheckout(
        {
          key: keyId, amount, currency, order_id: orderId,
          name: 'QuickSphere', description: 'Service booking payment',
          prefill: { name: user?.name || '', email: user?.email || '', contact: user?.phone || '' },
          notes: { bookingId: String(bookingId) },
          theme: { color: PURPLE },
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
    }
  }

  async function handleCall() {
    if (!bookingId) return;
    try {
      setCalling(true);
      // Fetch or use cached virtual number
      let num = virtualNumber;
      if (!num) {
        const resp = await api.get(`/api/calls/${bookingId}`);
        num = resp.data.virtualNumber;
        setVirtualNumber(num);
      }
      
      if (num) {
        Linking.openURL(`tel:${num}`);
      } else {
        Alert.alert('Not Available', 'Anonymized calling is not available for this booking yet.');
      }
    } catch (e) {
      Alert.alert('Call Failed', 'Could not initiate anonymized call. Provider might not have accepted yet.');
    } finally {
      setCalling(false);
    }
  }

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* Floating back button */}
      <Pressable onPress={() => navigation.goBack()} style={s.back} hitSlop={12}>
        <Ionicons name="chevron-back" size={22} color="#1F2937" />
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
            <Ionicons name={cfg.icon} size={14} color={cfg.color} />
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
                  ? <Text style={s.provLoc}><Ionicons name="location-outline" size={14} color={PURPLE_MID} /> {booking.providerId.locationText}</Text>
                  : null}
                {booking.providerId.rating
                  ? (
                    <View style={s.ratingRow}>
                      <Ionicons name="star" size={14} color="#F59E0B" />
                      <Text style={s.ratingVal}>{booking.providerId.rating}</Text>
                    </View>
                  ) : null}
              </View>
              {(isAccepted || isActive) && (
                <TouchableOpacity 
                  onPress={handleCall} 
                  disabled={calling}
                  style={s.callIconBtn}
                >
                  <Ionicons name="call" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              )}
            </View>
            {(isAccepted || isActive) && (
              <View style={s.contactRow}>
                <Ionicons name="phone-portrait-outline" size={16} color="#4B5563" />
                <Text style={s.contactLabel}>Contact Provider</Text>
                <Text style={s.contactVal}>{virtualNumber || 'XXXXXXXXXX'}</Text>
              </View>
            )}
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
              <View style={s.inclDot}>
                <Ionicons name="checkmark" size={14} color={PURPLE} />
              </View>
              <Text style={s.inclText}>{item.text}</Text>
            </View>
          ))}
        </SCard>

        {/* ── CTA ── */}
        <View style={s.ctaWrap}>
          {isPending && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: PURPLE_LIGHT, borderColor: PURPLE, borderWidth: 1, marginBottom: 14 }]}>
                <Text style={[s.statusNoticeTitle, { color: PURPLE }]}>
                  <Ionicons name="time-outline" size={16} /> Awaiting Provider
                </Text>
                <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider needs to accept your booking.</Text>
              </View>
              <AnimatedPressable
                onPress={handleCancelRequest}
                disabled={cancelling}
                haptic="error"
                scaleTo={0.96}
                style={[s.reviewBtn, { borderColor: '#FECACA', backgroundColor: '#FFFFFF' }]}
              >
                <Ionicons name="trash-outline" size={18} color="#DC2626" />
                <Text style={{ fontWeight: '700', color: '#DC2626', fontSize: 15 }}>
                  {cancelling ? 'Cancelling...' : 'Cancel Request'}
                </Text>
              </AnimatedPressable>
            </View>
          )}

          {isAccepted && (
            <View style={[s.statusNotice, { backgroundColor: '#FFF5EB', borderColor: ORANGE }]}>
              <Text style={[s.statusNoticeTitle, { color: ORANGE }]}>
                <Ionicons name="checkmark-circle" size={16} /> Booking Accepted
              </Text>
              <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider has accepted the job and will arrive at the scheduled time.</Text>
            </View>
          )}

          {isActive && (
            <View style={[s.statusNotice, { backgroundColor: PURPLE_LIGHT, borderColor: PURPLE }]}>
              <Text style={[s.statusNoticeTitle, { color: PURPLE }]}>
                <Ionicons name="construct" size={16} /> Work in Progress
              </Text>
              <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider is currently delivering the service. Payment will be unlocked after they complete the work.</Text>
            </View>
          )}

          {canPay && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: '#ECFDF5', borderColor: '#059669', borderWidth: 1, marginBottom: 14 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#059669' }]}>
                  <Ionicons name="checkmark-done" size={16} /> Work Completed
                </Text>
                <Text style={[s.statusNoticeText, { color: '#374151' }]}>The provider has finished the work. Please complete the payment.</Text>
              </View>
              <AnimatedPressable
                onPress={handlePay}
                disabled={paying}
                haptic="success"
                scaleTo={0.96}
                style={s.payOuter}
              >
                <View style={s.payBtn}>
                  <Ionicons name="card" size={20} color="#FFFFFF" />
                  <Text style={s.payBtnText}>
                    {paying ? 'Processing…' : `Pay ₹${booking?.price ?? ''}`}
                  </Text>
                </View>
              </AnimatedPressable>
            </View>
          )}

          {booking?.status === 'Rejected' && (
            <View style={[s.statusNotice, { backgroundColor: '#FEF2F2', borderColor: '#DC2626', borderWidth: 1 }]}>
              <Text style={[s.statusNoticeTitle, { color: '#DC2626' }]}>
                <Ionicons name="close-circle" size={16} /> Booking Declined
              </Text>
              <Text style={[s.statusNoticeText, { color: '#7F1D1D' }]}>The provider could not accept your booking.</Text>
            </View>
          )}

          {canReview && (
            <View style={s.ctaColumn}>
              <View style={[s.statusNotice, { backgroundColor: '#ECFDF5', borderColor: '#059669', marginBottom: 14 }]}>
                <Text style={[s.statusNoticeTitle, { color: '#059669' }]}>
                  <Ionicons name="card" size={16} /> Payment Received
                </Text>
                <Text style={[s.statusNoticeText, { color: '#374151' }]}>Thank you! Your payment is complete. You may now leave a review.</Text>
              </View>
              <AnimatedPressable
                onPress={() => navigation.navigate('Review', { bookingId: bookingId })}
                scaleTo={0.96}
                style={[s.reviewBtn, { backgroundColor: ORANGE, borderColor: ORANGE }]}
              >
                <Ionicons name="star" size={18} color="#FFFFFF" />
                <Text style={[s.reviewBtnText, { color: '#FFFFFF' }]}>Rate this service</Text>
              </AnimatedPressable>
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
  root: { flex: 1, backgroundColor: '#F8F6FB' },

  back: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 52 : 36,
    left: 20,
    zIndex: 99,
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, elevation: 4,
  },

  heroRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12, gap: 12,
  },
  name: {
    fontSize: 24, fontWeight: '800', color: '#1F2937', lineHeight: 30, letterSpacing: -0.3,
  },
  category: { fontSize: 14, color: '#6B7280', marginTop: 4, fontWeight: '600' },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginTop: 4,
    borderWidth: 1, borderColor: '#E8E4EF'
  },
  badgeText: { fontSize: 13, fontWeight: '800' },

  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  priceMeta: { fontSize: 12, color: '#6B7280', fontWeight: '700', marginBottom: 2 },
  price: {
    fontSize: 32, fontWeight: '800', color: '#1F2937', letterSpacing: -1,
  },
  idWrap: { alignItems: 'flex-end' },
  idLabel: { fontSize: 11, color: '#6B7280', fontWeight: '700' },
  idVal: { fontSize: 14, fontWeight: '800', color: PURPLE, letterSpacing: 1, marginTop: 2 },

  provRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatarShadow: {},
  avatar: { width: 52, height: 52, borderRadius: 14, backgroundColor: PURPLE_LIGHT, justifyContent: 'center', alignItems: 'center' },
  avatarFallback: { backgroundColor: PURPLE_LIGHT },
  avatarLetter: { fontSize: 20, fontWeight: '800', color: PURPLE },
  provName: { fontSize: 17, fontWeight: '800', color: '#1F2937' },
  provLoc: { fontSize: 13, color: '#4B5563', marginTop: 4, fontWeight: '500' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  ratingVal: { fontWeight: '700', color: '#374151', fontSize: 14 },
  
  callIconBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: PURPLE,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: PURPLE, shadowOpacity: 0.3, shadowRadius: 6, elevation: 4,
  },
  
  contactRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginTop: 14, paddingTop: 14,
    borderTopWidth: 1, borderTopColor: '#F3F4F6'
  },
  contactLabel: { fontSize: 13, color: '#6B7280', fontWeight: '700', flex: 1 },
  contactVal: { fontSize: 14, fontWeight: '800', color: PURPLE, letterSpacing: 1.5, paddingRight: 4 },

  inclRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  inclDot: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: PURPLE_LIGHT, justifyContent: 'center', alignItems: 'center',
  },
  inclText: { fontSize: 14, color: '#374151', fontWeight: '600', flex: 1 },

  ctaWrap: { paddingHorizontal: 20, gap: 12, marginBottom: 12 },
  ctaColumn: { width: '100%' },
  statusNotice: { padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#E8E4EF' },
  statusNoticeTitle: { fontWeight: '800', fontSize: 15, marginBottom: 4 },
  statusNoticeText: { fontWeight: '500', fontSize: 13, lineHeight: 20 },
  payOuter: {
    borderRadius: 12, overflow: 'hidden',
    shadowColor: ORANGE, shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  payBtn: {
    paddingVertical: 16, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: ORANGE,
  },
  payBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 16, letterSpacing: 0.3 },

  reviewBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 16, borderRadius: 12,
    borderWidth: 1, borderColor: '#E8E4EF', backgroundColor: '#FFFFFF',
  },
  reviewBtnText: { fontWeight: '800', color: '#1F2937', fontSize: 15 },

  histLink: { paddingVertical: 16, alignItems: 'center' },
  histLinkText: { fontSize: 13, color: PURPLE, fontWeight: '600' },

  muted: { color: '#9CA3AF', fontSize: 14 },
});