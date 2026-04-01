import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api/api';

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

  const getCategoryIcon = (name) => {
    const n = String(name).toLowerCase();
    if (n.includes('clean')) return 'sparkles';
    if (n.includes('repair') || n.includes('fix')) return 'hammer';
    if (n.includes('electric')) return 'flash';
    if (n.includes('plumb')) return 'water';
    if (n.includes('paint')) return 'color-palette';
    if (n.includes('beauty') || n.includes('salon') || n.includes('hair')) return 'cut';
    if (n.includes('move') || n.includes('pack')) return 'cube';
    if (n.includes('ac') || n.includes('hvac') || n.includes('air')) return 'snow';
    if (n.includes('pest')) return 'bug';
    if (n.includes('garden') || n.includes('lawn')) return 'leaf';
    if (n.includes('security') || n.includes('cctv')) return 'lock-closed';
    return 'star';
  };

  const canGoBack = navigation.canGoBack();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {canGoBack && (
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <Text style={styles.backBtnText}>‹</Text>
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
        onRefresh={() => setLoading(true)}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => navigation.navigate('ServiceList', { category: item })}
          >
            <View style={styles.iconWrap}>
              <Ionicons name={getCategoryIcon(item)} size={28} color={AMBER} />
            </View>
            <Text style={styles.cardTitle}>{String(item)}</Text>
            <Text style={styles.cardArrow}>→</Text>
          </Pressable>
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

const AMBER = '#F97316';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },

  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { fontSize: 26, color: '#000000', lineHeight: 30, marginTop: -2 },
  headerTextWrap: { flex: 1 },
  title: { fontSize: 26, fontWeight: '900', color: '#000000', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#6B7280', fontWeight: '600', marginTop: 2 },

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
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    gap: 8,
  },
  cardPressed: { backgroundColor: '#FFF7ED', transform: [{ scale: 0.96 }] },
  iconWrap: {
    width: 60, height: 60, borderRadius: 30,
    backgroundColor: '#FFF7ED',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: AMBER, shadowOpacity: 0.12, shadowRadius: 8, elevation: 3,
  },
  icon: { fontSize: 30 },
  cardTitle: {
    fontSize: 15, fontWeight: '900', color: '#000000',
    textTransform: 'capitalize', textAlign: 'center', lineHeight: 19,
  },
  cardArrow: { fontSize: 14, color: AMBER, fontWeight: '900' },

  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 16, color: '#9CA3AF', fontWeight: '700' },
});
