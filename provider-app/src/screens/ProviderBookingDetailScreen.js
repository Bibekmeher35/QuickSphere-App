import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Alert, Modal, ScrollView, StyleSheet, Text,
  TouchableOpacity, View, ActivityIndicator, Pressable, Animated, Linking
} from 'react-native';
import * as Location from 'expo-location';
import Mapbox from '@rnmapbox/maps';
import { api } from '../api/api';

const MAPBOX_TOKEN = "pk.eyJ1IjoiYmliZWszNSIsImEiOiJjbW5kYXE3OG4xN2pwMm9yNmRxYTQ5bXFyIn0.KKLzyHx3hrAJRPtfo5dqsw";
Mapbox.setAccessToken(MAPBOX_TOKEN);

// ─── Status configuration ─────────────────────────────────────────────────────
const STATUS_STEPS = ['Pending', 'Accepted', 'Active', 'Completed', 'Paid'];

const STATUS_CONFIG = {
  Pending:   { color: '#F59E0B', bg: '#FFFBEB', icon: '⏳', label: 'Awaiting Your Response' },
  Accepted:  { color: '#3B82F6', bg: '#EFF6FF', icon: '✓',  label: 'Job Accepted — Start work when ready' },
  Active:    { color: '#8B5CF6', bg: '#F5F3FF', icon: '🔧', label: 'Work in Progress — Deliver service' },
  Completed: { color: '#22C55E', bg: '#F0FDF4', icon: '🏁', label: 'Work Done — Awaiting Payment' },
  Paid:      { color: '#059669', bg: '#ECFDF5', icon: '💳', label: 'Payment Received' },
  Rejected:  { color: '#EF4444', bg: '#FEF2F2', icon: '✕',  label: 'Job Declined' },
};

// ─── Inline Confirm Modal ─────────────────────────────────────────────────────
function ConfirmModal({ visible, message, onConfirm, onCancel, confirmLabel, confirmColor, loading }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <View style={cm.overlay}>
        <View style={cm.card}>
          <Text style={cm.message}>{message}</Text>
          <View style={cm.row}>
            <Pressable style={cm.cancelBtn} onPress={onCancel} disabled={loading}>
              <Text style={cm.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={[cm.confirmBtn, { backgroundColor: confirmColor || '#0F172A' }]}
              onPress={onConfirm}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color="#fff" size="small" />
                : <Text style={cm.confirmText}>{confirmLabel || 'Confirm'}</Text>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const cm = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: '#fff', borderRadius: 20, padding: 24,
    width: '85%', maxWidth: 360,
    shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, elevation: 12,
  },
  message: { fontSize: 16, fontWeight: '700', color: '#0F172A', textAlign: 'center', lineHeight: 24, marginBottom: 20 },
  row: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    backgroundColor: '#F1F5F9', alignItems: 'center',
  },
  cancelText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  confirmBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', minHeight: 48,
  },
  confirmText: { fontSize: 15, fontWeight: '800', color: '#fff' },
});

// ─── Success Toast ────────────────────────────────────────────────────────────
function Toast({ message }) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[toast.wrap, { opacity }]}>
      <Text style={toast.text}>{message}</Text>
    </Animated.View>
  );
}
const toast = StyleSheet.create({
  wrap: {
    position: 'absolute', bottom: 24, alignSelf: 'center',
    backgroundColor: '#0F172A', paddingHorizontal: 20, paddingVertical: 12,
    borderRadius: 30, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, elevation: 8,
  },
  text: { color: '#fff', fontWeight: '700', fontSize: 14 },
});

// ─── Timeline component ──────────────────────────────────────────────────────
function ProgressTimeline({ status }) {
  if (status === 'Rejected') {
    return (
      <View style={tl.container}>
        <View style={[tl.stepWrap, { flex: 1 }]}>
          <View style={[tl.dot, { backgroundColor: '#EF4444' }]}>
            <Text style={tl.dotIcon}>✕</Text>
          </View>
          <Text style={[tl.stepLabel, { color: '#B91C1C', fontWeight: '800' }]}>Rejected</Text>
        </View>
      </View>
    );
  }
  const currentIdx = STATUS_STEPS.indexOf(status);
  return (
    <View style={tl.container}>
      {STATUS_STEPS.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        const cfg = STATUS_CONFIG[step];
        return (
          <React.Fragment key={step}>
            <View style={[tl.stepWrap, active && tl.stepActive]}>
              <View style={[tl.dot, { backgroundColor: done ? cfg.color : '#E2E8F0' }, active && { width: 36, height: 36, borderRadius: 18 }]}>
                {done && <Text style={tl.dotIcon}>{cfg.icon}</Text>}
              </View>
              <Text style={[tl.stepLabel, done && { color: '#0F172A', fontWeight: '700' }, active && { fontWeight: '800' }]}>{step}</Text>
            </View>
            {i < STATUS_STEPS.length - 1 && <View style={[tl.line, i < currentIdx && tl.lineDone]} />}
          </React.Fragment>
        );
      })}
    </View>
  );
}
const tl = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  stepWrap: { alignItems: 'center', gap: 6, flex: 1, paddingVertical: 8, borderRadius: 12 },
  stepActive: { backgroundColor: '#F8FAFC' },
  dot: { width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  dotIcon: { fontSize: 12, color: '#FFFFFF' },
  stepLabel: { fontSize: 10, fontWeight: '600', color: '#94A3B8', textAlign: 'center' },
  line: { height: 2, width: 12, backgroundColor: '#E2E8F0', marginBottom: 18 },
  lineDone: { backgroundColor: '#059669' },
});

// ─── Info Row ─────────────────────────────────────────────────────────────────
function InfoRow({ icon, label, value, valueStyle }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoVal, valueStyle]}>{value}</Text>
      </View>
    </View>
  );
}

// ─── Section Card ─────────────────────────────────────────────────────────────
function SectionCard({ title, children }) {
  return (
    <View style={styles.section}>
      {title && <Text style={styles.sectionTitle}>{title}</Text>}
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProviderBookingDetailScreen({ route, navigation }) {
  const { bookingId } = route.params || {};
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [acting, setActing] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const toastKey = useRef(0);

  // ── Confirm dialog state ──────────────────────────────────────────────────
  // ── Confirm dialog state ──────────────────────────────────────────────────
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null); // { message, action }

  // Map Routing State
  const [routeGeoJSON, setRouteGeoJSON] = useState(null);
  const [providerLoc, setProviderLoc] = useState(null);
  const [mapBounds, setMapBounds] = useState(null);

  // ── Load single booking via dedicated endpoint ────────────────────────────
  const loadBooking = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/api/provider/bookings/${bookingId}`);
      setBooking(res.data.booking || null);
    } catch (e) {
      setError(e?.response?.data?.error || 'Failed to load booking. Check your connection.');
      setBooking(null);
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  // Handle route fetching when booking is loaded and is accepted/active
  useEffect(() => {
    if (!booking?.serviceLocation?.coordinates || booking.serviceLocation.coordinates.length !== 2) return;
    const st = booking.status;
    if (st === 'Pending') return; // Don't fetch location before acceptance

    let mounted = true;
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;
        
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (!mounted) return;
        
        const provCoords = [loc.coords.longitude, loc.coords.latitude];
        setProviderLoc(provCoords);

        const custCoords = booking.serviceLocation.coordinates;
        
        // Calculate bounding box so both pins fit
        const minLng = Math.min(provCoords[0], custCoords[0]);
        const maxLng = Math.max(provCoords[0], custCoords[0]);
        const minLat = Math.min(provCoords[1], custCoords[1]);
        const maxLat = Math.max(provCoords[1], custCoords[1]);
        setMapBounds({
          ne: [maxLng, maxLat],
          sw: [minLng, minLat],
        });

        // Fetch driving directions from Mapbox
        const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${provCoords[0]},${provCoords[1]};${custCoords[0]},${custCoords[1]}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;
        const res = await fetch(url);
        const json = await res.json();
        
        if (json.routes && json.routes.length > 0) {
          setRouteGeoJSON(json.routes[0].geometry);
        }
      } catch (e) {
        console.warn("Could not fetch route:", e);
      }
    })();
    return () => { mounted = false; };
  }, [booking]);

  useEffect(() => { loadBooking(); }, [loadBooking]);

  // ── Show toast helper ─────────────────────────────────────────────────────
  const showToast = useCallback((msg) => {
    toastKey.current += 1;
    setToastMsg({ msg, key: toastKey.current });
    setTimeout(() => setToastMsg(null), 2500);
  }, []);

  // ── Trigger confirm dialog ────────────────────────────────────────────────
  const requestAction = useCallback((path, message, label, color) => {
    setConfirmConfig({ path, message, label, color });
    setConfirmVisible(true);
  }, []);

  // ── Execute confirmed action ──────────────────────────────────────────────
  const executeAction = useCallback(async () => {
    if (!confirmConfig) return;
    setConfirmVisible(false);
    setActing(true);
    try {
      await api.post(confirmConfig.path);
      showToast(`✅ ${confirmConfig.label}`);
      await loadBooking();
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.error || 'Action failed. Try again.');
    } finally {
      setActing(false);
    }
  }, [confirmConfig, loadBooking, showToast]);

  // ── Render states ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0d9488" />
        <Text style={styles.loadingText}>Loading job details...</Text>
      </View>
    );
  }

  if (error || !booking) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>Could not load booking</Text>
        <Text style={styles.errorSubtitle}>{error || 'Booking not found.'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={load}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const st = booking.status;
  const cfg = STATUS_CONFIG[st] || STATUS_CONFIG.Pending;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* ── Back button ── */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>‹  Back to Jobs</Text>
        </TouchableOpacity>

        {/* ── Service Header ── */}
        <View style={[styles.heroCard, { borderLeftColor: cfg.color }]}>
          <View style={styles.heroTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.serviceName}>{booking.serviceId?.name || 'Service'}</Text>
              {booking.serviceId?.category && (
                <Text style={styles.serviceCategory}>{booking.serviceId.category}</Text>
              )}
            </View>
            <View style={[styles.statusPill, { backgroundColor: cfg.bg, borderColor: cfg.color + '30' }]}>
              <Text style={styles.statusIcon}>{cfg.icon}</Text>
              <Text style={[styles.statusText, { color: cfg.color }]}>{st}</Text>
            </View>
          </View>
          <View style={[styles.statusMsg, { backgroundColor: cfg.bg }]}>
            <Text style={[styles.statusMsgText, { color: cfg.color }]}>{cfg.label}</Text>
          </View>
        </View>

        {/* ── Progress Timeline ── */}
        <SectionCard title="Job Progress">
          <ProgressTimeline status={st} />
        </SectionCard>

        {/* ── Customer Info ── */}
        <SectionCard title="Customer Details">
          <View style={styles.customerHeader}>
            <View style={styles.customerAvatar}>
              <Text style={styles.customerInitial}>
                {(booking.userId?.name || 'C').charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>{booking.userId?.name || 'Customer'}</Text>
              <Text style={styles.customerEmail}>{booking.userId?.email || '—'}</Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <InfoRow icon="📅" label="Scheduled" value={
            booking.scheduledAt ? new Date(booking.scheduledAt).toLocaleString('en-IN', {
              weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
              hour: '2-digit', minute: '2-digit',
            }) : '—'
          } />
          <InfoRow icon="💰" label="Amount" value={`₹${booking.price}`} valueStyle={styles.priceVal} />
          {booking.userId?.phone && (
            <InfoRow icon="📱" label="Phone" value={booking.userId.phone} />
          )}
        </SectionCard>

        {/* ── Service Location (Only visible after acceptance) ── */}
        {st !== 'Pending' && booking.serviceLocation && (
          <SectionCard title="Service Location">
            {booking.serviceLocation.coordinates && booking.serviceLocation.coordinates.length === 2 && (
              <View style={styles.mapPreviewContainer}>
                <Mapbox.MapView
                  style={styles.mapPreview}
                  scrollEnabled={false}
                  zoomEnabled={false}
                  pitchEnabled={false}
                  rotateEnabled={false}
                  logoEnabled={false}
                  attributionEnabled={false}
                >
                  <Mapbox.Camera
                    defaultSettings={{
                      centerCoordinate: booking.serviceLocation.coordinates,
                      zoomLevel: 14,
                    }}
                    bounds={mapBounds ? {
                      ne: mapBounds.ne,
                      sw: mapBounds.sw,
                      paddingLeft: 40, paddingRight: 40, paddingTop: 40, paddingBottom: 40
                    } : undefined}
                    animationDuration={1500}
                  />

                  {providerLoc && (
                    <Mapbox.PointAnnotation id="provider-loc" coordinate={providerLoc}>
                      <View style={styles.provDot}>
                        <View style={styles.provDotInner} />
                      </View>
                    </Mapbox.PointAnnotation>
                  )}

                  {routeGeoJSON && (
                    <Mapbox.ShapeSource id="routeSource" shape={routeGeoJSON}>
                      <Mapbox.LineLayer
                        id="routeFill"
                        style={{
                          lineColor: '#0d9488',
                          lineWidth: 5,
                          lineCap: 'round',
                          lineJoin: 'round',
                        }}
                      />
                    </Mapbox.ShapeSource>
                  )}

                  <Mapbox.PointAnnotation
                    id="customer-loc"
                    coordinate={booking.serviceLocation.coordinates}
                  >
                    <View style={styles.minimapPin}>
                      <Text style={styles.minimapPinIcon}>📍</Text>
                    </View>
                  </Mapbox.PointAnnotation>
                </Mapbox.MapView>
              </View>
            )}

            <View style={styles.addressDisplayRow}>
              <Text style={styles.addressDisplayIcon}>📍</Text>
              <Text style={styles.addressDisplayText}>
                {booking.serviceLocation.address || 'Location provided'}
              </Text>
            </View>

            {(booking.serviceLocation.coordinates?.length === 2 || booking.serviceLocation.address) && (
              <TouchableOpacity
                style={styles.mapBtn}
                onPress={() => {
                  let url = '';
                  if (booking.serviceLocation.coordinates && booking.serviceLocation.coordinates.length === 2) {
                    const [lng, lat] = booking.serviceLocation.coordinates;
                    url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
                  } else if (booking.serviceLocation.address) {
                    const encodedQuery = encodeURIComponent(booking.serviceLocation.address);
                    url = `https://www.google.com/maps/search/?api=1&query=${encodedQuery}`;
                  }
                  
                  if (url) {
                    Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open maps app.'));
                  }
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.mapBtnIcon}>🧭</Text>
                <Text style={styles.mapBtnText}>
                  {booking.serviceLocation.coordinates?.length === 2 ? "Get Directions" : "Search in Maps"}
                </Text>
              </TouchableOpacity>
            )}
          </SectionCard>
        )}

        {/* ── Payment Info ── */}
        {(st === 'Paid' || st === 'Completed') && (
          <SectionCard title="Payment Status">
            {st === 'Paid' ? (
              <>
                <View style={styles.paymentSuccess}>
                  <Text style={styles.paymentSuccessIcon}>💳</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.paymentSuccessTitle}>Payment Received</Text>
                    {booking.paidAt && (
                      <Text style={styles.paymentSuccessDate}>
                        {new Date(booking.paidAt).toLocaleString('en-IN')}
                      </Text>
                    )}
                    {booking.razorpay?.paymentId && (
                      <Text style={styles.paymentRef}>Ref: {booking.razorpay.paymentId}</Text>
                    )}
                  </View>
                </View>
                <View style={styles.reviewNote}>
                  <Text style={styles.reviewNoteIcon}>⭐</Text>
                  <Text style={styles.reviewNoteText}>Customer may leave a review for this job.</Text>
                </View>
              </>
            ) : (
              <View style={styles.awaitingPayment}>
                <Text style={styles.awaitingIcon}>⏳</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.awaitingTitle}>Awaiting Customer Payment</Text>
                  <Text style={styles.awaitingSubtitle}>
                    You've completed the work. The customer needs to pay ₹{booking.price} to finalize.
                  </Text>
                </View>
              </View>
            )}
          </SectionCard>
        )}

        {/* ── Booking ID ── */}
        <View style={styles.idRow}>
          <Text style={styles.idLabel}>Booking ID</Text>
          <Text style={styles.idVal}>#{String(bookingId).slice(-8).toUpperCase()}</Text>
        </View>

        {/* ── Action Buttons ── */}
        <View style={styles.actions}>
          {st === 'Pending' && (
            <>
              <TouchableOpacity
                style={[styles.actionBtn, styles.acceptBtn, acting && styles.actionBtnDisabled]}
                onPress={() => requestAction(
                  `/api/provider/bookings/${bookingId}/accept`,
                  'Accept this booking?',
                  'Job Accepted',
                  '#059669',
                )}
                disabled={acting}
                activeOpacity={0.85}
              >
                {acting
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <><Text style={styles.actionBtnIcon}>✅</Text><Text style={styles.actionBtnText}>Accept Job</Text></>}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.rejectBtn, acting && styles.actionBtnDisabled]}
                onPress={() => requestAction(
                  `/api/provider/bookings/${bookingId}/reject`,
                  'Are you sure you want to decline this booking?',
                  'Job Declined',
                  '#DC2626',
                )}
                disabled={acting}
                activeOpacity={0.85}
              >
                <Text style={styles.rejectBtnText}>✕  Decline</Text>
              </TouchableOpacity>
            </>
          )}

          {st === 'Accepted' && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.startBtn, acting && styles.actionBtnDisabled]}
              onPress={() => requestAction(
                `/api/provider/bookings/${bookingId}/start`,
                'Start working on this job?',
                'Started Work',
                '#4F46E5',
              )}
              disabled={acting}
              activeOpacity={0.85}
            >
              {acting
                ? <ActivityIndicator color="#fff" size="small" />
                : <><Text style={styles.actionBtnIcon}>🔧</Text><Text style={styles.actionBtnText}>Start Work</Text></>}
            </TouchableOpacity>
          )}

          {st === 'Active' && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.completeBtn, acting && styles.actionBtnDisabled]}
              onPress={() => requestAction(
                `/api/provider/bookings/${bookingId}/complete`,
                'Mark this job as completed?',
                'Work Completed',
                '#059669',
              )}
              disabled={acting}
              activeOpacity={0.85}
            >
              {acting
                ? <ActivityIndicator color="#fff" size="small" />
                : <><Text style={styles.actionBtnIcon}>🏁</Text><Text style={styles.actionBtnText}>Mark Work as Completed</Text></>}
            </TouchableOpacity>
          )}

          {st === 'Rejected' && (
            <View style={styles.rejectedNote}>
              <Text style={styles.rejectedIcon}>✕</Text>
              <Text style={styles.rejectedText}>You declined this job. No further action needed.</Text>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Inline Confirm Modal (replaces nested Alert.alert) ── */}
      <ConfirmModal
        visible={confirmVisible}
        message={confirmConfig?.message}
        confirmLabel={confirmConfig?.label}
        confirmColor={confirmConfig?.color}
        loading={acting}
        onConfirm={executeAction}
        onCancel={() => setConfirmVisible(false)}
      />

      {/* ── Toast notification ── */}
      {toastMsg && <Toast key={toastMsg.key} message={toastMsg.msg} />}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB', gap: 12, padding: 24 },
  loadingText: { color: '#64748B', fontSize: 15, fontWeight: '600' },
  errorIcon: { fontSize: 40 },
  errorTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  errorSubtitle: { fontSize: 13, color: '#64748B', textAlign: 'center' },
  retryBtn: {
    marginTop: 8, backgroundColor: '#0d9488', paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  backBtn: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 8, paddingHorizontal: 4, marginBottom: 4,
  },
  backBtnText: { fontSize: 16, fontWeight: '700', color: '#0d9488' },

  container: { padding: 16, paddingBottom: 40, gap: 16, backgroundColor: '#F9FAFB' },

  heroCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18,
    borderLeftWidth: 4, borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOpacity: 0.08, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  serviceName: { fontSize: 22, fontWeight: '900', color: '#0F172A', letterSpacing: -0.3 },
  serviceCategory: { fontSize: 13, color: '#64748B', fontWeight: '600', marginTop: 4, textTransform: 'capitalize' },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1,
  },
  statusIcon: { fontSize: 12 },
  statusText: { fontSize: 12, fontWeight: '800' },
  statusMsg: { marginTop: 14, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 10, alignItems: 'center' },
  statusMsgText: { fontSize: 13, fontWeight: '700' },

  section: { gap: 8 },
  sectionTitle: { fontSize: 12, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1 },
  sectionCard: {
    backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOpacity: 0.06, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },

  customerHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 4 },
  customerAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#DBEAFE',
  },
  customerInitial: { fontSize: 18, fontWeight: '800', color: '#2563EB' },
  customerName: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  customerEmail: { fontSize: 13, color: '#64748B', fontWeight: '500', marginTop: 2 },
  infoDivider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 14 },

  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  infoIcon: { fontSize: 18, width: 24, textAlign: 'center' },
  infoLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  infoVal: { fontSize: 15, color: '#1E293B', fontWeight: '600', marginTop: 2 },
  priceVal: { color: '#059669', fontSize: 20, fontWeight: '900' },

  paymentSuccess: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#ECFDF5', padding: 14, borderRadius: 14, marginBottom: 12,
  },
  paymentSuccessIcon: { fontSize: 24 },
  paymentSuccessTitle: { fontSize: 15, fontWeight: '800', color: '#065F46' },
  paymentSuccessDate: { fontSize: 12, color: '#059669', fontWeight: '500', marginTop: 2 },
  paymentRef: { fontSize: 11, color: '#6EE7B7', fontWeight: '600', marginTop: 4 },

  reviewNote: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFFBEB', padding: 12, borderRadius: 12,
  },
  reviewNoteIcon: { fontSize: 16 },
  reviewNoteText: { fontSize: 13, color: '#B45309', fontWeight: '600', flex: 1 },

  awaitingPayment: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#FFFBEB', padding: 14, borderRadius: 14,
  },
  awaitingIcon: { fontSize: 24 },
  awaitingTitle: { fontSize: 15, fontWeight: '800', color: '#92400E' },
  awaitingSubtitle: { fontSize: 12, color: '#B45309', fontWeight: '500', marginTop: 2, lineHeight: 18 },

  idRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#F8FAFC', padding: 14, borderRadius: 12,
    borderWidth: 1, borderColor: '#F1F5F9',
  },
  idLabel: { fontSize: 12, color: '#94A3B8', fontWeight: '700' },
  idVal: { fontSize: 14, fontWeight: '800', color: '#475569', letterSpacing: 1 },

  actions: { gap: 12 },
  actionBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 16, borderRadius: 16, gap: 10, minHeight: 56,
  },
  actionBtnDisabled: { opacity: 0.6 },
  acceptBtn: {
    backgroundColor: '#0d9488',
    shadowColor: '#0d9488', shadowOpacity: 0.25, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  actionBtnIcon: { fontSize: 16 },
  actionBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },

  rejectBtn: { borderWidth: 1.5, borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' },
  rejectBtnText: { color: '#DC2626', fontSize: 15, fontWeight: '800' },

  startBtn: {
    backgroundColor: '#0d9488',
    shadowColor: '#0d9488', shadowOpacity: 0.25, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },

  completeBtn: {
    backgroundColor: '#059669',
    shadowColor: '#059669', shadowOpacity: 0.25, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },

  rejectedNote: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 16, backgroundColor: '#FEF2F2', borderRadius: 14,
  },
  rejectedIcon: { fontSize: 16, color: '#EF4444' },
  rejectedText: { fontSize: 14, color: '#B91C1C', fontWeight: '600', flex: 1 },

  // Map & Location
  mapPreviewContainer: {
    height: 140,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  mapPreview: { flex: 1 },
  minimapPin: { alignItems: 'center', justifyContent: 'center', paddingBottom: 24 },
  minimapPinIcon: { fontSize: 28, textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 4 },
  
  provDot: {
    width: 24, height: 24, borderRadius: 12, backgroundColor: 'rgba(13, 148, 136, 0.3)',
    justifyContent: 'center', alignItems: 'center',
  },
  provDotInner: {
    width: 14, height: 14, borderRadius: 7, backgroundColor: '#0d9488',
    borderWidth: 2, borderColor: '#FFFFFF',
  },

  addressDisplayRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC',
    padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#F1F5F9',
    marginBottom: 12, gap: 10,
  },
  addressDisplayIcon: { fontSize: 16 },
  addressDisplayText: { fontSize: 14, color: '#334155', fontWeight: '600', flex: 1 },
  mapBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#0d9488', borderRadius: 12, paddingVertical: 14,
  },
  mapBtnIcon: { fontSize: 16, marginRight: 8 },
  mapBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
