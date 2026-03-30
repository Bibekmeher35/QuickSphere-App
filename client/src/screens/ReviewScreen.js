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
  container: { flexGrow: 1, backgroundColor: '#F8FAFC', padding: 16, paddingTop: 32 },
  
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24,
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 3 
  },

  header: { alignItems: 'center', marginBottom: 32 },
  title: { fontSize: 24, fontWeight: '900', color: '#0F172A', letterSpacing: -0.5, marginBottom: 8 },
  subtitle: { fontSize: 13, color: '#64748B', fontWeight: '500', textAlign: 'center', lineHeight: 20 },

  section: { marginBottom: 24 },
  label: { fontSize: 12, fontWeight: '800', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 },

  starRow: { flexDirection: 'row', gap: 12 },
  star: { 
    width: 48, height: 48, borderRadius: 16, 
    borderWidth: 1, borderColor: '#E2E8F0', 
    alignItems: 'center', justifyContent: 'center', backgroundColor: '#F8FAFC' 
  },
  starActive: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
  starText: { fontSize: 24, color: '#CBD5E1' },
  starTextActive: { color: '#F59E0B' },

  input: { 
    borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 16, 
    padding: 16, minHeight: 120, backgroundColor: '#F8FAFC',
    fontSize: 15, color: '#0F172A', lineHeight: 22
  },

  submitBtn: {
    backgroundColor: '#0F172A', paddingVertical: 18, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', marginTop: 10,
    shadowColor: '#0F172A', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },

  cancelBtn: { paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  cancelText: { fontSize: 14, color: '#94A3B8', fontWeight: '700' }
});

