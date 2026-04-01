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

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#FFFFFF', padding: 24, paddingTop: 32 },
  
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 12, padding: 24,
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },

  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 26, fontWeight: '900', color: '#000000', letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#6B7280', fontWeight: '600', textAlign: 'center', lineHeight: 22 },

  section: { marginBottom: 28 },
  label: { fontSize: 13, fontWeight: '900', color: '#4B5563', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },

  starRow: { flexDirection: 'row', gap: 12 },
  star: { 
    width: 48, height: 48, borderRadius: 8, 
    borderWidth: 1.5, borderColor: '#E5E7EB', 
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9FAFB' 
  },
  starActive: { backgroundColor: '#F97316', borderColor: '#F97316' },
  starText: { fontSize: 24, color: '#D1D5DB' },
  starTextActive: { color: '#FFFFFF' },

  input: { 
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 8, 
    padding: 16, minHeight: 140, backgroundColor: '#F9FAFB',
    fontSize: 16, color: '#000000', lineHeight: 24, fontWeight: '600'
  },

  submitBtn: {
    backgroundColor: '#F97316', paddingVertical: 18, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', marginTop: 16,
    shadowColor: '#F97316', shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', letterSpacing: 0.5 },

  cancelBtn: { paddingVertical: 18, alignItems: 'center', marginTop: 4 },
  cancelText: { fontSize: 15, color: '#6B7280', fontWeight: '800' }
});

