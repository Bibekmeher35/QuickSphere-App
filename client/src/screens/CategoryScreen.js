import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import AnimatedPressable from '../components/AnimatedPressable';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api/api';
import { getCategoryImage } from '../utils/categoryImages';

const PURPLE       = '#4A1D96';
const PURPLE_LIGHT = '#EDE9F7';
const PURPLE_MID   = '#6B3FA0';
const ORANGE       = '#D4540F';

export default function CategoryScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const resp = await api.get('/api/services');
        if (!mounted) return;
        setCategories(resp.data.categories || []);
      } catch (e) {
        Alert.alert('Failed to load categories', e?.response?.data?.error || 'Please try again');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);



  const canGoBack = navigation.canGoBack();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {canGoBack && (
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <Ionicons name="chevron-back" size={22} color={PURPLE} />
            </TouchableOpacity>
          )}
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>All Services</Text>
            <Text style={styles.subtitle}>{categories.length} categories available</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => String(item)}
        refreshing={loading}
        onRefresh={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setLoading(true);
        }}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <AnimatedPressable
            style={styles.card}
            scaleTo={0.92}
            haptic="medium"
            onPress={() => navigation.navigate('ServiceList', { category: item })}
          >
            <View style={styles.iconWrap}>
              <Image source={getCategoryImage(item)} style={styles.catImage} resizeMode="cover" />
            </View>
            <Text style={styles.cardTitle}>{String(item)}</Text>
            <Text style={styles.cardArrow}>→</Text>
          </AnimatedPressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="search" size={40} color="#9CA3AF" style={{ marginBottom: 12, opacity: 0.6 }} />
            <Text style={styles.emptyTitle}>{loading ? 'Loading Services...' : 'No Categories Found'}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6FB' },

  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECF5',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: PURPLE_LIGHT,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTextWrap: { flex: 1 },
  title: { fontSize: 24, fontWeight: '800', color: '#1F2937', letterSpacing: -0.3 },
  subtitle: { fontSize: 14, color: '#6B7280', fontWeight: '500', marginTop: 2 },

  listContent: { padding: 16, paddingBottom: 40, gap: 14 },
  columnWrapper: { gap: 14 },
  card: {
    flex: 1,
    aspectRatio: 0.95,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E8E4EF',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
    gap: 8,
  },
  iconWrap: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: PURPLE_LIGHT,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: PURPLE, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
    overflow: 'hidden',
  },
  catImage: {
    width: 60, height: 60,
    borderRadius: 30,
  },
  cardTitle: {
    fontSize: 15, fontWeight: '800', color: '#1F2937',
    textTransform: 'capitalize', textAlign: 'center', lineHeight: 19,
  },
  cardArrow: { fontSize: 14, color: ORANGE, fontWeight: '800' },

  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyTitle: { fontSize: 16, color: '#9CA3AF', fontWeight: '700' },
});
