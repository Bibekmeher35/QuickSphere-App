import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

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
      {/* Premium Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{String(category || '').toUpperCase()} SERVICES</Text>
        <Text style={styles.subtitle}>Select a service to see available providers</Text>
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
  container: { flex: 1, backgroundColor: '#F8FAFC' },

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
  title: { fontSize: 24, fontWeight: '900', color: '#0F172A', letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: '#64748B', fontWeight: '500', marginTop: 4, letterSpacing: 0.2 },

  // List Items
  listContent: { padding: 16, paddingBottom: 40, gap: 14 },
  card: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, 
    borderRadius: 20, 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#64748B', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4 
  },
  cardPressed: { backgroundColor: '#F8FAFC', transform: [{ scale: 0.98 }] },
  
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
  iconWrap: { 
    width: 52, height: 52, borderRadius: 16, 
    backgroundColor: '#F8FAFC', 
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#F1F5F9'
  },
  icon: { fontSize: 24 },
  
  infoWrap: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B', marginBottom: 6, paddingRight: 10 },
  
  pricePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#ECFDF5', 
    paddingHorizontal: 10, paddingVertical: 4, 
    borderRadius: 8,
    borderWidth: 1, borderColor: '#A7F3D0'
  },
  priceText: { fontSize: 12, color: '#059669', fontWeight: '800' },

  selectBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1, borderColor: '#DBEAFE'
  },
  selectBtnText: { color: '#2563EB', fontWeight: '800', fontSize: 13 },

  // Empty State
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIcon: { fontSize: 48, opacity: 0.5 },
  emptyTitle: { fontSize: 16, color: '#94A3B8', fontWeight: '600' },
});

