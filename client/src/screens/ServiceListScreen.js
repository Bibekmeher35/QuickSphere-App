import React, { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import AnimatedPressable from '../components/AnimatedPressable';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../api/api';

const PURPLE       = '#4A1D96';
const PURPLE_LIGHT = '#EDE9F7';
const PURPLE_MID   = '#6B3FA0';
const ORANGE       = '#D4540F';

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

  const getServiceIcon = (name) => {
    const n = String(name).toLowerCase();
    if (n.includes('ac ') || n.includes('air')) return 'snow-outline';
    if (n.includes('wash') || n.includes('clean')) return 'sparkles-outline';
    if (n.includes('install')) return 'build-outline';
    if (n.includes('repair')) return 'hammer-outline';
    if (n.includes('paint')) return 'color-palette-outline';
    if (n.includes('massage') || n.includes('spa')) return 'flower-outline';
    return 'star-outline';
  };

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={22} color={PURPLE} />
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
        onRefresh={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setLoading(true);
        }}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <AnimatedPressable
            style={styles.card}
            scaleTo={0.96}
            haptic="medium"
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
                <Ionicons name={getServiceIcon(item.name)} size={22} color={PURPLE_MID} />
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
          </AnimatedPressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="search-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>{loading ? 'Loading...' : 'No services found'}</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F6FB' },

  // Header
  header: {
    backgroundColor: '#FFFFFF',
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0ECF5',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: PURPLE_LIGHT,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  headerText: { flex: 1 },
  title: { fontSize: 18, fontWeight: '800', color: '#1F2937', letterSpacing: -0.2 },
  subtitle: { fontSize: 13, color: '#6B7280', fontWeight: '500', marginTop: 3 },

  // List Items
  listContent: { padding: 20, paddingBottom: 40, gap: 12 },
  card: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 18, 
    borderRadius: 14, 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, borderColor: '#E8E4EF',
  },
  
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 14 },
  iconWrap: { 
    width: 46, height: 46, borderRadius: 12, 
    backgroundColor: PURPLE_LIGHT, 
    alignItems: 'center', justifyContent: 'center',
  },
  
  infoWrap: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 6, paddingRight: 10 },
  
  pricePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6', 
    paddingHorizontal: 10, paddingVertical: 4, 
    borderRadius: 6,
  },
  priceText: { fontSize: 13, color: '#374151', fontWeight: '700' },

  selectBtn: {
    backgroundColor: PURPLE_LIGHT,
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 10,
  },
  selectBtnText: { color: PURPLE, fontWeight: '800', fontSize: 14 },

  // Empty State
  emptyWrap: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyTitle: { fontSize: 16, color: '#9CA3AF', fontWeight: '700' },
});
