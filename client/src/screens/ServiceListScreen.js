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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{String(category || '').toUpperCase()} Services</Text>

      <FlatList
        data={services}
        keyExtractor={(item) => String(item._id)}
        refreshing={loading}
        onRefresh={() => setLoading(true)}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              navigation.navigate('BookService', {
                serviceId: item._id,
                category: item.category,
                serviceName: item.name,
              })
            }
          >
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>From ₹{item.basePrice}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>{loading ? 'Loading...' : 'No services found'}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#e5e5e5', backgroundColor: '#fff' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  cardMeta: { marginTop: 6, color: '#444' },
  emptyText: { marginTop: 20, color: '#666' },
});

