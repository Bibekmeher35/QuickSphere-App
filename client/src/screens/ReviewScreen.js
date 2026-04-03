import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View, TouchableOpacity } from 'react-native';

import { api } from '../api/api';

function Star({ active, label, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.star, active && styles.starActive]}>
      <Text style={[styles.starText, active && styles.starTextActive]}>★</Text>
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
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>Rate Your Service</Text>
          <Text style={styles.subtitle}>Your feedback helps us improve our network of professionals.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Overall Rating</Text>
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} active={n <= rating} label={String(n)} onPress={() => setRating(n)} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Detailed Feedback</Text>
          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Tell us what you loved about the service..."
            placeholderTextColor="#94A3B8"
            style={styles.input}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity 
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]} 
          onPress={submit} 
          disabled={loading}
          activeOpacity={0.8}
        >
          <Text style={styles.submitBtnText}>{loading ? 'Submitting...' : 'Submit Review'}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const PURPLE = '#4A1D96';
const PURPLE_LIGHT = '#EDE9F7';
const ORANGE = '#D4540F';

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F8F6FB', padding: 24, paddingTop: 32 },
  
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24,
    borderWidth: 1, borderColor: '#E8E4EF',
  },

  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F2937', letterSpacing: -0.3, marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#6B7280', fontWeight: '500', textAlign: 'center', lineHeight: 22 },

  section: { marginBottom: 28 },
  label: { fontSize: 12, fontWeight: '800', color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },

  starRow: { flexDirection: 'row', gap: 12 },
  star: { 
    width: 48, height: 48, borderRadius: 12, 
    borderWidth: 1, borderColor: '#E8E4EF', 
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8F6FB' 
  },
  starActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  starText: { fontSize: 24, color: '#D1D5DB' },
  starTextActive: { color: '#FFFFFF' },

  input: { 
    borderWidth: 1, borderColor: '#E8E4EF', borderRadius: 12, 
    padding: 16, minHeight: 140, backgroundColor: '#F8F6FB',
    fontSize: 15, color: '#1F2937', lineHeight: 24, fontWeight: '500'
  },

  submitBtn: {
    backgroundColor: ORANGE, paddingVertical: 18, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginTop: 16,
    shadowColor: ORANGE, shadowOpacity: 0.25, shadowRadius: 8, elevation: 5,
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800', letterSpacing: 0.3 },

  cancelBtn: { paddingVertical: 18, alignItems: 'center', marginTop: 4 },
  cancelText: { fontSize: 15, color: '#6B7280', fontWeight: '800' }
});

