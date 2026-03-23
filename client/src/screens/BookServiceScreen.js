import React, { useMemo, useState } from 'react';
import { Alert, Button, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

export default function BookServiceScreen({ route, navigation }) {
  const { serviceId, category, serviceName } = route.params || {};

  const [locationText, setLocationText] = useState('XYZ College');
  const slots = useMemo(() => {
    const now = new Date();
    // MVP: offer next 3 hours as selectable slots.
    return [1, 2, 3].map((addHours) => {
      const d = new Date(now);
      d.setHours(d.getHours() + addHours);
      d.setMinutes(0, 0, 0);
      return d;
    });
  }, []);

  const [selectedSlot, setSelectedSlot] = useState(slots[0]?.toISOString() || null);

  function fmtSlot(iso) {
    const d = new Date(iso);
    return d.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  }

  const priceHint = category ? '' : '';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{serviceName || 'Service'}</Text>
      <Text style={styles.subtitle}>{category ? String(category).toUpperCase() : ''}</Text>

      <Text style={styles.label}>Location</Text>
      <TextInput value={locationText} onChangeText={setLocationText} style={styles.input} />

      <Text style={styles.label}>Preferred time</Text>
      <View style={styles.slotGrid}>
        {slots.map((d) => {
          const iso = d.toISOString();
          const active = iso === selectedSlot;
          return (
            <Pressable
              key={iso}
              onPress={() => setSelectedSlot(iso)}
              style={[styles.slot, active ? styles.slotActive : null]}
            >
              <Text style={[styles.slotText, active ? styles.slotTextActive : null]}>{fmtSlot(iso)}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ height: 16 }} />
      <Button
        title="Find Providers"
        onPress={() => {
          if (!serviceId) return Alert.alert('Missing serviceId');
          if (!locationText.trim()) return Alert.alert('Enter a location');
          if (!selectedSlot) return Alert.alert('Select a time slot');
          navigation.navigate('ProviderList', {
            serviceId,
            locationText: locationText.trim(),
            scheduledAt: selectedSlot,
          });
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { color: '#444' },
  label: { fontWeight: '700', marginTop: 6 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12 },
  slotGrid: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  slot: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, borderColor: '#ddd', backgroundColor: '#fff' },
  slotActive: { borderColor: '#111', backgroundColor: '#111' },
  slotText: { fontWeight: '600', color: '#111' },
  slotTextActive: { color: '#fff' },
});

