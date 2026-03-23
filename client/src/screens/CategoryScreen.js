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

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.title}>Categories</Text>
        <View style={styles.actionsRow}>
          <Pressable onPress={() => navigation.navigate('BookingHistory')} style={styles.smallBtn}>
            <Text style={styles.smallBtnText}>History</Text>
          </Pressable>
          <Pressable
            onPress={async () => {
              await logout();
              navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
            }}
            style={styles.smallBtn}
          >
            <Text style={styles.smallBtnText}>Logout</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => String(item)}
        refreshing={loading}
        onRefresh={() => setLoading(true)}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => navigation.navigate('ServiceList', { category: item })}
          >
            <Text style={styles.cardTitle}>{String(item).toUpperCase()}</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>{loading ? 'Loading...' : 'No categories found'}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700' },
  actionsRow: { flexDirection: 'row', gap: 8 },
  smallBtn: { paddingVertical: 8, paddingHorizontal: 10, backgroundColor: '#f2f2f2', borderRadius: 10 },
  smallBtnText: { fontWeight: '600' },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#e5e5e5', backgroundColor: '#fff' },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  emptyText: { marginTop: 20, color: '#666' },
});

