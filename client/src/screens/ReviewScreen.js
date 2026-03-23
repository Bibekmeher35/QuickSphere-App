import React, { useState } from 'react';
import { Alert, Button, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { api } from '../api/api';

function Star({ active, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.star, active ? styles.starActive : null]}>
      <Text style={[styles.starText, active ? styles.starTextActive : null]}>{label}</Text>
    </Pressable>
  );
}

export default function ReviewScreen({ route, navigation }) {
  const { bookingId } = route.params || {};

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    try {
      setLoading(true);
      await api.post('/api/reviews', { bookingId, rating, comment });
      Alert.alert('Review submitted', 'Thanks for your feedback!');
      navigation.navigate('BookingDetail', { bookingId });
    } catch (e) {
      Alert.alert('Review failed', e?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Leave a review</Text>

      <Text style={styles.label}>Rating</Text>
      <View style={styles.starRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} active={n <= rating} label={String(n)} onPress={() => setRating(n)} />
        ))}
      </View>

      <Text style={styles.label}>Comment (optional)</Text>
      <TextInput
        value={comment}
        onChangeText={setComment}
        placeholder="Share your experience"
        style={styles.input}
        multiline
        numberOfLines={4}
      />

      <View style={{ height: 16 }} />
      <Button title={loading ? 'Submitting...' : 'Submit review'} onPress={submit} disabled={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '800' },
  label: { fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 12, padding: 12, minHeight: 90, backgroundColor: '#fff' },
  starRow: { flexDirection: 'row', gap: 10 },
  star: { width: 38, height: 38, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  starActive: { backgroundColor: '#111', borderColor: '#111' },
  starText: { fontWeight: '900', color: '#111' },
  starTextActive: { color: '#fff' },
});

