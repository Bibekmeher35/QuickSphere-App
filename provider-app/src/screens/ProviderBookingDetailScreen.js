import React, { useEffect, useState } from 'react';
import {
  Alert, ScrollView, StyleSheet, Text,
  TouchableOpacity, View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { api } from '../api/api';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Completed', 'Paid'];

const STATUS_COLORS = {
  Pending:   '#F97316',
  Confirmed: '#3B82F6',
  Completed: '#22C55E',
  Paid:      '#10B981',
  Rejected:  '#EF4444',
};

function Timeline({ status }) {
  if (status === 'Rejected') return (
    <View style={tl.wrap}>
      <View style={[tl.step, { backgroundColor: '#FEF2F2' }]}>
        <View style={[tl.dot, { backgroundColor: '#EF4444' }]} />
        <Text style={[tl.label, { color: '#B91C1C' }]}>Rejected</Text>
      </View>
    </View>
  );

  const idx = STATUS_STEPS.indexOf(status);
  return (
    <View style={tl.wrap}>
      {STATUS_STEPS.map((step, i) => {
        const done = i <= idx;
        const active = i === idx;
        return (
          <React.Fragment key={step}>
            <View style={[tl.step, done && tl.stepDone, active && tl.stepActive]}>
              <View style={[tl.dot, { backgroundColor: done ? STATUS_COLORS[step] : '#CBD5E1' }]} />
              <Text style={[tl.label, done && tl.labelDone]}>{step}</Text>
            </View>
            {i < STATUS_STEPS.length - 1 && (
              <View style={[tl.line, i < idx && tl.lineDone]} />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
}
const tl = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  step: {
    alignItems: 'center', gap: 4, flex: 1,
    paddingVertical: 8, borderRadius: 10,
  },
  stepDone: { backgroundColor: '#f0fdf4' },
  stepActive: { backgroundColor: '#ecfdf5' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  label: { fontSize: 10, fontWeight: '600', color: '#94a3b8' },
  labelDone: { color: '#0f766e' },
  line: { height: 2, width: 8, backgroundColor: '#e2e8f0', marginBottom: 14 },
  lineDone: { backgroundColor: '#0d9488' },
});

function ActionButton({ title, onPress, color = '#0f766e', outline = false }) {
  if (outline) {
    return (
      <TouchableOpacity style={[ab.btn, ab.outline, { borderColor: color }]} onPress={onPress} activeOpacity={0.8}>
        <Text style={[ab.text, { color }]}>{title}</Text>
      </TouchableOpacity>
    );
  }
  return (
    <TouchableOpacity style={ab.btnWrap} onPress={onPress} activeOpacity={0.85}>
      <LinearGradient colors={[color, color + 'CC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={ab.btn}>
        <Text style={[ab.text, { color: '#fff' }]}>{title}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}
const ab = StyleSheet.create({
  btnWrap: { borderRadius: 14, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 6, elevation: 3 },
  btn: { paddingVertical: 14, borderRadius: 14, alignItems: 'center' },
  outline: { borderWidth: 2, backgroundColor: 'transparent' },
  text: { fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
});

export default function ProviderBookingDetailScreen({ route, navigation }) {
  const { bookingId } = route.params || {};
  const [booking, setBooking] = useState(null);

  async function load() {
    const list = await api.get('/api/provider/bookings');
    const b = (list.data.bookings || []).find(x => String(x._id) === String(bookingId));
    setBooking(b || null);
  }

  useEffect(() => { load(); }, [bookingId]);

  async function act(path, label) {
    try {
      await api.post(path);
      Alert.alert('✅ ' + label, 'Booking updated successfully.');
      await load();
    } catch (e) {
      Alert.alert('Error', e?.response?.data?.error || 'Action failed');
    }
  }

  if (!booking) {
    return (
      <View style={s.center}>
        <Text style={s.loadingText}>Loading booking…</Text>
      </View>
    );
  }

  const st = booking.status;
  const accentColor = STATUS_COLORS[st] || '#0f766e';

  return (
    <ScrollView contentContainerStyle={s.container} showsVerticalScrollIndicator={false}>
      {/* Service header */}
      <View style={[s.serviceHeader, { borderLeftColor: accentColor }]}>
        <Text style={s.serviceName}>{booking.serviceId?.name || 'Service'}</Text>
        <View style={[s.statusPill, { backgroundColor: accentColor + '20' }]}>
          <View style={[s.statusDot, { backgroundColor: accentColor }]} />
          <Text style={[s.statusText, { color: accentColor }]}>{st}</Text>
        </View>
      </View>

      {/* Timeline */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Booking Progress</Text>
        <Timeline status={st} />
      </View>

      {/* Customer info */}
      <View style={s.section}>
        <Text style={s.sectionTitle}>Customer Details</Text>
        <View style={s.infoCard}>
          <View style={s.infoRow}>
            <Text style={s.infoIcon}>👤</Text>
            <View>
              <Text style={s.infoLabel}>Name</Text>
              <Text style={s.infoVal}>{booking.userId?.name || '—'}</Text>
            </View>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoIcon}>✉️</Text>
            <View>
              <Text style={s.infoLabel}>Email</Text>
              <Text style={s.infoVal}>{booking.userId?.email || '—'}</Text>
            </View>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoIcon}>📅</Text>
            <View>
              <Text style={s.infoLabel}>Scheduled</Text>
              <Text style={s.infoVal}>{new Date(booking.scheduledAt).toLocaleString()}</Text>
            </View>
          </View>
          <View style={s.infoRow}>
            <Text style={s.infoIcon}>💰</Text>
            <View>
              <Text style={s.infoLabel}>Amount</Text>
              <Text style={[s.infoVal, s.priceVal]}>₹{booking.price}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={s.actions}>
        {st === 'Pending' && (
          <>
            <ActionButton title="✅ Accept Job" onPress={() => act(`/api/provider/bookings/${bookingId}/accept`, 'Accepted')} color="#0f766e" />
            <ActionButton title="✗ Reject Job" onPress={() => act(`/api/provider/bookings/${bookingId}/reject`, 'Rejected')} color="#DC2626" outline />
          </>
        )}
        {st === 'Confirmed' && (
          <ActionButton title="🏁 Mark as Completed" onPress={() => act(`/api/provider/bookings/${bookingId}/complete`, 'Completed')} color="#0f766e" />
        )}
        {st === 'Rejected' && <Text style={s.note}>You rejected this booking.</Text>}
        {st === 'Paid' && (
          <Text style={s.note}>
            {'✅ Paid — customer may leave a review.'}
            {booking.paidAt ? `\nPaid on ${new Date(booking.paidAt).toLocaleString()}` : ''}
            {booking.razorpay?.paymentId ? `\nPayment ref: ${booking.razorpay.paymentId}` : ''}
          </Text>
        )}
        {st === 'Completed' && <Text style={s.note}>⏳ Waiting for customer to complete payment.</Text>}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0fdfa' },
  loadingText: { color: '#64748b', fontSize: 15 },
  container: { padding: 16, paddingBottom: 40, gap: 16, backgroundColor: '#f0fdfa' },
  serviceHeader: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    borderLeftWidth: 4, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  serviceName: { fontSize: 20, fontWeight: '900', color: '#0f172a', flex: 1 },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontSize: 12, fontWeight: '700' },
  section: { gap: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#64748b', letterSpacing: 0.5, textTransform: 'uppercase' },
  infoCard: {
    backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 14,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoIcon: { fontSize: 18, width: 24 },
  infoLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' },
  infoVal: { fontSize: 14, color: '#1e293b', fontWeight: '600', marginTop: 2 },
  priceVal: { color: '#0f766e', fontSize: 16, fontWeight: '900' },
  actions: { gap: 10 },
  note: { textAlign: 'center', color: '#64748b', fontSize: 14, padding: 16, backgroundColor: '#fff', borderRadius: 12 },
});
