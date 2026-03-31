import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { api } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function CategoryScreen({ navigation }) {
  const { logout } = useAuth();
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
    return () => {
      mounted = false;
    };
  }, []);

  const getCategoryIcon = (name) => {
    const n = String(name).toLowerCase();
    if (n.includes('clean')) return '🧹';
    if (n.includes('repair') || n.includes('fix')) return '🔧';
    if (n.includes('electric')) return '⚡';
    if (n.includes('plumb')) return '🚰';
    if (n.includes('paint')) return '🎨';
    if (n.includes('beauty') || n.includes('salon') || n.includes('hair')) return '✂️';
    if (n.includes('move') || n.includes('pack')) return '📦';
    return '✨'; // Default sleek spark
  };

  return (
    <View style={styles.container}>
      {/* Premium Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Services</Text>
          <View style={styles.actionsRow}>
            <Pressable 
              onPress={() => navigation.navigate('BookingHistory')} 
              style={({ pressed }) => [styles.pillBtn, pressed && styles.pillBtnPressed]}
            >
              <Text style={styles.pillBtnText}>History</Text>
            </Pressable>
            <Pressable
              onPress={async () => {
                await logout();
                navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
              }}
              style={({ pressed }) => [styles.pillBtnOutlined, pressed && styles.pillBtnPressed]}
            >
              <Text style={styles.pillBtnOutlinedText}>Logout</Text>
            </Pressable>
          </View>
        </View>
        <Text style={styles.subtitle}>What do you need help with today?</Text>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => String(item)}
        refreshing={loading}
        onRefresh={() => setLoading(true)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() => navigation.navigate('ServiceList', { category: item })}
          >
            <View style={styles.cardLeft}>
              <View style={styles.iconWrap}>
                <Text style={styles.icon}>{getCategoryIcon(item)}</Text>
              </View>
              <Text style={styles.cardTitle}>{String(item)}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>{loading ? 'Loading Services...' : 'No Categories Found'}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fdfdfd' },

  // Header 
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 24, 
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontSize: 28, fontWeight: '800', color: '#0F172A', letterSpacing: -0.5 },
  subtitle: { fontSize: 14, color: '#64748B', fontWeight: '500', letterSpacing: 0.2 },

  // Action Buttons
  actionsRow: { flexDirection: 'row', gap: 8 },
  pillBtn: { 
    paddingVertical: 8, paddingHorizontal: 14, 
    backgroundColor: '#EFF6FF', borderRadius: 12,
    borderWidth: 1, borderColor: '#DBEAFE'
  },
  pillBtnText: { color: '#2563EB', fontWeight: '700', fontSize: 13 },
  pillBtnOutlined: {
    paddingVertical: 8, paddingHorizontal: 14, 
    backgroundColor: '#FFFFFF', borderRadius: 12,
    borderWidth: 1, borderColor: '#E2E8F0'
  },
  pillBtnOutlinedText: { color: '#64748B', fontWeight: '700', fontSize: 13 },
  pillBtnPressed: { transform: [{ scale: 0.95 }], opacity: 0.8 },

  // List Items
  listContent: { padding: 16, paddingBottom: 40, gap: 12 },
  card: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, 
    borderRadius: 20, 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 
  },
  cardPressed: { backgroundColor: '#F8FAFC', transform: [{ scale: 0.98 }] },
  
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconWrap: { 
    width: 46, height: 46, borderRadius: 14, 
    backgroundColor: '#F8FAFC', 
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#F1F5F9'
  },
  icon: { fontSize: 22 },
  cardTitle: { fontSize: 17, fontWeight: '700', color: '#1E293B', textTransform: 'capitalize' },
  chevron: { fontSize: 24, color: '#CBD5E1', fontWeight: '300', marginTop: -2 },

  // Empty State
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 16, color: '#94A3B8', fontWeight: '600' },
});

