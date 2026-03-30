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
              { step: '1', text: 'Browse verified providers near you' },
              { step: '2', text: 'Pick the best match & confirm booking' },
              { step: '3', text: 'Pro arrives at your selected time' },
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
const ORANGE = '#F97316';
const ORANGE_DARK = '#EA580C';
const GREEN = '#16A34A';


const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F5F0' },

  // Hero
  hero: {
    backgroundColor: '#1C1917',
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  heroRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  heroIconWrap: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: '#292524', alignItems: 'center', justifyContent: 'center',
  },
  heroIcon: { fontSize: 26 },
  heroCategory: { fontSize: 11, color: ORANGE, fontWeight: '700', letterSpacing: 1.5, marginBottom: 3 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: '#FAFAF9', lineHeight: 26 },

  badgesRow: { flexDirection: 'row', gap: 8 },
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#292524', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  badgeIcon: { fontSize: 11 },
  badgeLabel: { fontSize: 11, color: '#D6D3D1', fontWeight: '600' },

  // Scroll
  scrollContent: { padding: 14, gap: 14 },

  // Section card
  card: {
    backgroundColor: '#fff', borderRadius: 16,
    padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 },
  sectionIcon: { fontSize: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: '#1C1917', flex: 1 },
  optionalTag: {
    fontSize: 11, color: '#A8A29E', fontWeight: '600',
    backgroundColor: '#F5F5F4', borderRadius: 8,
    paddingHorizontal: 7, paddingVertical: 2,
  },

  // Location input
  inputWrap: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E7E5E4', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#FAFAF9',
  },
  inputWrapFocused: { borderColor: ORANGE, backgroundColor: '#FFFBF7' },
  inputPinIcon: { fontSize: 16, marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: '#1C1917', padding: 0 },
  clearIcon: { fontSize: 13, color: '#A8A29E', paddingLeft: 6 },
  
  openMapBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FFF7ED', borderRadius: 12, paddingVertical: 12,
    marginTop: 12, borderWidth: 1, borderColor: '#FED7AA'
  },
  openMapIcon: { fontSize: 16, marginRight: 6 },
  openMapText: { fontSize: 13, color: ORANGE_DARK, fontWeight: '700' },
  locationHint: { fontSize: 11, color: '#78716C', marginTop: 12, fontWeight: '500' },

  // Note
  noteWrap: { alignItems: 'flex-start' },
  noteInput: { height: 72, textAlignVertical: 'top', paddingTop: 2 },

  // Slots
  dayGroup: { marginBottom: 12 },
  dayLabel: {
    fontSize: 12, fontWeight: '700', color: '#78716C',
    letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase',
  },
  slotRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingVertical: 9, paddingHorizontal: 14,
    borderRadius: 10, borderWidth: 1.5, borderColor: '#E7E5E4',
    backgroundColor: '#FAFAF9',
  },
  slotActive: { borderColor: ORANGE, backgroundColor: '#FFF7ED' },
  slotPressed: { backgroundColor: '#F5F5F0' },
  slotTime: { fontSize: 13, fontWeight: '700', color: '#57534E' },
  slotTimeActive: { color: ORANGE_DARK },
  slotTick: { fontSize: 11, color: ORANGE, fontWeight: '900' },

  selectedSummary: {
    marginTop: 4, backgroundColor: '#FFF7ED',
    borderRadius: 8, padding: 10,
    borderLeftWidth: 3, borderLeftColor: ORANGE,
  },
  selectedSummaryText: { fontSize: 12, color: ORANGE_DARK, fontWeight: '600' },

  // How it works
  howItWorks: {
    backgroundColor: '#F0FDF4', borderRadius: 16,
    padding: 16, gap: 10,
    borderWidth: 1, borderColor: '#DCFCE7',
  },
  howTitle: { fontSize: 13, fontWeight: '800', color: GREEN, marginBottom: 4, letterSpacing: 0.3 },
  howRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  howBullet: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: GREEN, alignItems: 'center', justifyContent: 'center',
  },
  howBulletText: { fontSize: 12, fontWeight: '800', color: '#fff' },
  howText: { fontSize: 13, color: '#166534', fontWeight: '500', flex: 1 },

  // CTA bar
  ctaBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
    paddingBottom: 24,
    borderTopWidth: 1, borderTopColor: '#F5F5F4',
    shadowColor: '#000', shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08, shadowRadius: 8, elevation: 10,
    gap: 12,
  },
  ctaInfo: { flex: 1 },
  ctaLabel: { fontSize: 11, color: '#A8A29E', fontWeight: '600' },
  ctaService: { fontSize: 14, fontWeight: '800', color: '#1C1917' },
  ctaBtn: {
    backgroundColor: ORANGE, borderRadius: 12,
    paddingHorizontal: 20, paddingVertical: 14,
  },
  ctaBtnText: { fontSize: 14, fontWeight: '800', color: '#fff' },
});