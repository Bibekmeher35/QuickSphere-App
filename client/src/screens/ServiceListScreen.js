import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { api } from '../api/api';

export default function ServiceListScreen({ route, navigation }) {
  const { category } = route.params || {};

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        const resp = await api.get('/api/services', { params: { category } });
        if (!mounted) return;
        setServices(resp.data.services || []);
      } catch (e) {
        Alert.alert('Failed to load services', e?.response?.data?.error || 'Please try again');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [category]);

  // Helper to get nice icons per service name
  const getServiceIcon = (name) => {
    const n = String(name).toLowerCase();
    if (n.includes('ac ') || n.includes('air')) return '❄️';
    if (n.includes('wash') || n.includes('clean')) return '🧼';
    if (n.includes('install')) return '🛠️';
    if (n.includes('repair')) return '🔧';
    if (n.includes('paint')) return '🖌️';
    if (n.includes('massage') || n.includes('spa')) return '💆‍♂️';
    return '✨';
  };

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>‹</Text>
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>
            {String(category || '').toUpperCase()} SERVICES
          </Text>
          <Text style={styles.subtitle}>Select a service to see providers</Text>
        </View>
      </View>

      <FlatList
        data={services}
        keyExtractor={(item) => String(item._id)}
        refreshing={loading}
        onRefresh={() => setLoading(true)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            onPress={() =>
              navigation.navigate('BookService', {
                serviceId: item._id,
                category: item.category,
                serviceName: item.name,
              })
            }
          >
            <View style={styles.cardLeft}>
              <View style={styles.iconWrap}>
                <Text style={styles.icon}>{getServiceIcon(item.name)}</Text>
              </View>
              <View style={styles.infoWrap}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <View style={styles.pricePill}>
                  <Text style={styles.priceText}>Starts at ₹{item.basePrice}</Text>
                </View>
              </View>
            </View>
            <View style={styles.selectBtn}>
              <Text style={styles.selectBtnText}>Add</Text>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>{loading ? 'Loading...' : 'No services found'}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  backBtnText: { fontSize: 26, color: '#000000', lineHeight: 30, marginTop: -2 },
  headerText: { flex: 1 },
  title: { fontSize: 20, fontWeight: '900', color: '#000000', letterSpacing: -0.3 },
  subtitle: { fontSize: 14, color: '#6B7280', fontWeight: '500', marginTop: 3 },

  // List Items
  listContent: { padding: 24, paddingBottom: 40, gap: 16 },
  card: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 20, 
    borderRadius: 12, 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1.5, borderColor: '#E5E7EB',
  },
  cardPressed: { backgroundColor: '#F9FAFB', transform: [{ scale: 0.98 }] },
  
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 16 },
  iconWrap: { 
    width: 48, height: 48, borderRadius: 12, 
    backgroundColor: '#F3F4F6', 
    alignItems: 'center', justifyContent: 'center',
  },
  icon: { fontSize: 24 },
  
  infoWrap: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#000000', marginBottom: 6, paddingRight: 10 },
  
  pricePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6', 
    paddingHorizontal: 10, paddingVertical: 4, 
    borderRadius: 6,
  },
  priceText: { fontSize: 13, color: '#000000', fontWeight: '700' },

  selectBtn: {
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 8,
  },
  selectBtnText: { color: '#F97316', fontWeight: '900', fontSize: 14 },

  // Empty State
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 16, color: '#9CA3AF', fontWeight: '700' },
});

