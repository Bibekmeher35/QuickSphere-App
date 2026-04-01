import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

// ─── Category icon map ────────────────────────────────────────────────────────
const CATEGORY_ICONS = {
  plumbing: '🔧', electrical: '⚡', cleaning: '🧹', carpentry: '🪚',
  painting: '🎨', appliance: '🛠️', shifting: '📦', pest: '🐜',
  beauty: '💇', tutoring: '📚', default: '🔨',
};

const getCategoryIcon = (cat = '') =>
  CATEGORY_ICONS[cat.toLowerCase()] || CATEGORY_ICONS.default;

// ─── Trust badges ─────────────────────────────────────────────────────────────
const BADGES = [
  { icon: '✅', label: 'Verified Pros' },
  { icon: '🛡️', label: 'Insured Work' },
  { icon: '💬', label: 'Live Support' },
];

// ─── Slot helpers ─────────────────────────────────────────────────────────────
function generateSlots() {
  const now = new Date();
  return [0, 1, 2, 3, 4, 5].map((addHours) => {
    const d = new Date(now);
    d.setHours(d.getHours() + addHours + 1);
    d.setMinutes(0, 0, 0);
    return d;
  });
}

function fmtDay(d) {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

function fmtTime(d) {
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

// ─── Animated fade-in wrapper ─────────────────────────────────────────────────
function FadeIn({ delay = 0, children, style }) {
  const anim = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(18)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.timing(anim, { toValue: 1, duration: 380, delay, useNativeDriver: true }),
      Animated.timing(slide, { toValue: 0, duration: 380, delay, useNativeDriver: true }),
    ]).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: anim, transform: [{ translateY: slide }] }]}>
      {children}
    </Animated.View>
  );
}

// ─── Section card wrapper ─────────────────────────────────────────────────────
function SectionCard({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ─── Main screen ──────────────────────────────────────────────────────────────
export default function BookServiceScreen({ route, navigation }) {
  // Read service params directly from route.params every time.
  // These are guaranteed to be present because MapSelectionScreen passes them back.
  const serviceId = route.params?.serviceId || null;
  const category = route.params?.category || '';
  const serviceName = route.params?.serviceName || '';

  const [locationText, setLocationText] = useState(
    () => route.params?.selectedAddress || 'XYZ College'
  );
  const [locationFocused, setLocationFocused] = useState(false);
  const [mapCoords, setMapCoords] = useState(
    () => route.params?.selectedCoords || null
  );

  const [note, setNote] = useState('');
  const [noteFocused, setNoteFocused] = useState(false);

  // Sync location when map returns new values (handles re-renders)
  useEffect(() => {
    if (route.params?.selectedAddress) {
      setLocationText(route.params.selectedAddress);
    }
    if (route.params?.selectedCoords) {
      setMapCoords(route.params.selectedCoords);
    }
  }, [route.params?.selectedAddress, route.params?.selectedCoords]);

  const slots = useMemo(generateSlots, []);
  const [selectedSlot, setSelectedSlot] = useState(slots[0]?.toISOString() || null);

  const catIcon = getCategoryIcon(category);
  const catLabel = category ? String(category).toUpperCase() : 'SERVICE';

  // Group slots by day
  const slotsByDay = useMemo(() => {
    const map = {};
    slots.forEach((d) => {
      const key = fmtDay(d);
      if (!map[key]) map[key] = [];
      map[key].push(d);
    });
    return Object.entries(map);
  }, [slots]);

  function handleBook() {
    if (!serviceId) return Alert.alert('Error', 'Missing service information.');
    if (!locationText.trim()) return Alert.alert('Location Required', 'Please enter your location.');
    if (!selectedSlot) return Alert.alert('Time Required', 'Please select a time slot.');
    navigation.navigate('ProviderList', {
      serviceId,
      locationText: locationText.trim(),
      coordinates: mapCoords,
      scheduledAt: selectedSlot,
      note: note.trim(),
    });
  }

  return (
    <View style={styles.root}>
      {/* ── Top hero banner ── */}
      <View style={styles.hero}>
        <View style={styles.heroRow}>
          <View style={styles.heroIconWrap}>
            <Text style={styles.heroIcon}>{catIcon}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.heroCategory}>{catLabel}</Text>
            <Text style={styles.heroTitle} numberOfLines={2}>
              {serviceName || 'Book a Service'}
            </Text>
          </View>
        </View>

        {/* Trust badges */}
        <View style={styles.badgesRow}>
          {BADGES.map((b) => (
            <View key={b.label} style={styles.badge}>
              <Text style={styles.badgeIcon}>{b.icon}</Text>
              <Text style={styles.badgeLabel}>{b.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Location ── */}
        <FadeIn delay={80}>
          <SectionCard>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>📍</Text>
              <Text style={styles.sectionTitle}>Your Location</Text>
            </View>
            <View style={[styles.inputWrap, locationFocused && styles.inputWrapFocused]}>
              <Text style={styles.inputPinIcon}>🏠</Text>
              <TextInput
                style={styles.input}
                value={locationText}
                onChangeText={setLocationText}
                onFocus={() => setLocationFocused(true)}
                onBlur={() => setLocationFocused(false)}
                placeholder="Enter area, building or landmark…"
                placeholderTextColor="#BDBDBD"
                returnKeyType="done"
              />
              {locationText.length > 0 && (
                <TouchableOpacity onPress={() => setLocationText('')}>
                  <Text style={styles.clearIcon}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity 
              style={styles.openMapBtn} 
              onPress={() => navigation.navigate('MapSelectionScreen', {
                returnTo: 'BookService',
                serviceId,
                category,
                serviceName,
              })}
              activeOpacity={0.7}
            >
              <Text style={styles.openMapIcon}>🗺️</Text>
              <Text style={styles.openMapText}>Choose location on Map</Text>
            </TouchableOpacity>

            <Text style={styles.locationHint}>
              🔵 Providers near this location will be shown
            </Text>
          </SectionCard>
        </FadeIn>

        {/* ── Time slot picker ── */}
        <FadeIn delay={160}>
          <SectionCard>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>🕐</Text>
              <Text style={styles.sectionTitle}>Preferred Time</Text>
            </View>

            {slotsByDay.map(([day, daySlots]) => (
              <View key={day} style={styles.dayGroup}>
                <Text style={styles.dayLabel}>{day}</Text>
                <View style={styles.slotRow}>
                  {daySlots.map((d) => {
                    const iso = d.toISOString();
                    const active = iso === selectedSlot;
                    return (
                      <Pressable
                        key={iso}
                        onPress={() => setSelectedSlot(iso)}
                        style={({ pressed }) => [
                          styles.slot,
                          active && styles.slotActive,
                          pressed && !active && styles.slotPressed,
                        ]}
                      >
                        <Text style={[styles.slotTime, active && styles.slotTimeActive]}>
                          {fmtTime(d)}
                        </Text>
                        {active && <Text style={styles.slotTick}>✓</Text>}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}

            {selectedSlot && (
              <View style={styles.selectedSummary}>
                <Text style={styles.selectedSummaryText}>
                  📅 Slot: {fmtDay(new Date(selectedSlot))}, {fmtTime(new Date(selectedSlot))}
                </Text>
              </View>
            )}
          </SectionCard>
        </FadeIn>

        {/* ── Special instructions ── */}
        <FadeIn delay={240}>
          <SectionCard>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIcon}>📝</Text>
              <Text style={styles.sectionTitle}>Special Instructions</Text>
              <Text style={styles.optionalTag}>optional</Text>
            </View>
            <View style={[styles.inputWrap, styles.noteWrap, noteFocused && styles.inputWrapFocused]}>
              <TextInput
                style={[styles.input, styles.noteInput]}
                value={note}
                onChangeText={setNote}
                onFocus={() => setNoteFocused(true)}
                onBlur={() => setNoteFocused(false)}
                placeholder="Describe the issue, floor number, gate instructions…"
                placeholderTextColor="#BDBDBD"
                multiline
                numberOfLines={3}
                returnKeyType="default"
              />
            </View>
          </SectionCard>
        </FadeIn>

        {/* ── What happens next ── */}
        <FadeIn delay={320}>
          <View style={styles.howItWorks}>
            <Text style={styles.howTitle}>How it works</Text>
            {[
              { step: '1', text: 'Browse verified providers near you.' },
              { step: '2', text: 'Pick the best match & confirm booking.' },
              { step: '3', text: 'Pro arrives at your selected time.' },
            ].map(({ step, text }) => (
              <View key={step} style={styles.howRow}>
                <View style={styles.howBullet}>
                  <Text style={styles.howBulletText}>{step}</Text>
                </View>
                <Text style={styles.howText}>{text}</Text>
              </View>
            ))}
          </View>
        </FadeIn>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Sticky CTA ── */}
      <View style={styles.ctaBar}>
        <View style={styles.ctaInfo}>
          <Text style={styles.ctaLabel}>Booking for</Text>
          <Text style={styles.ctaService} numberOfLines={1}>
            {serviceName || 'Service'}
          </Text>
        </View>
        <TouchableOpacity style={styles.ctaBtn} onPress={handleBook} activeOpacity={0.85}>
          <Text style={styles.ctaBtnText}>Find Providers →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const BRAND = '#000000';
const BRAND_LIGHT = '#F3F4F6';
const BRAND_DARK = '#000000';

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F3F4F6' },

  // Hero
  hero: {
    backgroundColor: '#000000',
    paddingTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  heroIconWrap: {
    width: 44, height: 44, borderRadius: 10,
    backgroundColor: '#1F2937', alignItems: 'center', justifyContent: 'center',
  },
  heroIcon: { fontSize: 24 },
  heroCategory: { fontSize: 12, color: '#D1D5DB', fontWeight: '700', letterSpacing: 1, marginBottom: 2 },
  heroTitle: { fontSize: 20, fontWeight: '900', color: '#FFFFFF', lineHeight: 24 },

  badgesRow: { flexDirection: 'row', gap: 8 },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#1F2937', borderRadius: 6,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  badgeIcon: { fontSize: 12 },
  badgeLabel: { fontSize: 12, color: '#E5E7EB', fontWeight: '700' },

  // Scroll
  scrollContent: { paddingBottom: 100 },

  // Section card (Edge-to-Edge)
  card: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 6,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 8 },
  sectionIcon: { fontSize: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '900', color: '#000000', flex: 1, letterSpacing: -0.2 },
  optionalTag: {
    fontSize: 10, color: '#6B7280', fontWeight: '800',
    backgroundColor: '#F3F4F6', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2, textTransform: 'uppercase'
  },

  // Location input (Borderless, subtle gray)
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F3F4F6', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  inputWrapFocused: { backgroundColor: '#E5E7EB' },
  inputPinIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, fontSize: 15, color: '#000000', padding: 0, fontWeight: '600' },
  clearIcon: { fontSize: 14, color: '#9CA3AF', paddingLeft: 8 },
  
  openMapBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFFFFF', borderRadius: 10, paddingVertical: 12,
    marginTop: 12, borderWidth: 1.5, borderColor: '#E5E7EB'
  },
  openMapIcon: { fontSize: 16, marginRight: 6 },
  openMapText: { fontSize: 14, color: '#000000', fontWeight: '800' },
  locationHint: { fontSize: 12, color: '#6B7280', marginTop: 12, fontWeight: '600', textAlign: 'center' },

  // Note
  noteWrap: { alignItems: 'flex-start' },
  noteInput: { height: 64, textAlignVertical: 'top', paddingTop: 2 },

  // Slots
  dayGroup: { marginBottom: 12 },
  dayLabel: {
    fontSize: 12, fontWeight: '900', color: '#4B5563',
    letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase',
  },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 10, paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  slotActive: { backgroundColor: '#F97316' },
  slotPressed: { backgroundColor: '#FFF7ED' },
  slotTime: { fontSize: 14, fontWeight: '800', color: '#000000' },
  slotTimeActive: { color: '#FFFFFF' },
  slotTick: { fontSize: 11, color: '#FFFFFF', fontWeight: '900' },

  selectedSummary: {
    marginTop: 8, backgroundColor: '#F9FAFB',
    borderRadius: 10, padding: 12,
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  selectedSummaryText: { fontSize: 13, color: '#000000', fontWeight: '800' },

  // How it works
  howItWorks: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingBottom: 24,
  },
  howTitle: { fontSize: 16, fontWeight: '900', color: '#000000', marginBottom: 12, letterSpacing: -0.2 },
  howRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  howBullet: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: '#FFF7ED', alignItems: 'center', justifyContent: 'center',
  },
  howBulletText: { fontSize: 13, fontWeight: '900', color: '#F97316' },
  howText: { fontSize: 14, color: '#4B5563', fontWeight: '700', flex: 1, lineHeight: 20 },

  // CTA bar
  ctaBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 20, paddingVertical: 12,
    paddingBottom: 24,
    borderTopWidth: 1.5, borderTopColor: '#E5E7EB',
    gap: 12,
  },
  ctaInfo: { flex: 1 },
  ctaLabel: { fontSize: 12, color: '#6B7280', fontWeight: '700' },
  ctaService: { fontSize: 15, fontWeight: '900', color: '#000000', marginTop: 2 },
  ctaBtn: {
    backgroundColor: '#F97316', borderRadius: 10,
    paddingHorizontal: 20, paddingVertical: 14,
    shadowColor: "#F97316", shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  ctaBtnText: { fontSize: 15, fontWeight: '900', color: '#fff' },
});