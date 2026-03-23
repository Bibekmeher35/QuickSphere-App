import React, { useMemo, useState } from 'react';
import { Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '../context/AuthContext';

export default function AuthScreen({ navigation }) {
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const title = useMemo(() => (mode === 'login' ? 'Login' : 'Create Account'), [mode]);

  async function onSubmit() {
    try {
      setLoading(true);
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ name, email, phone, password });
      }
      navigation.reset({ index: 0, routes: [{ name: 'Category' }] });
    } catch (e) {
      Alert.alert('Auth failed', e?.response?.data?.error || 'Please try again');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {mode === 'register' ? (
        <>
          <TextInput placeholder="Full name" value={name} onChangeText={setName} style={styles.input} />
          <TextInput placeholder="Phone (optional)" value={phone} onChangeText={setPhone} style={styles.input} />
        </>
      ) : null}

      <TextInput placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" style={styles.input} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />

      <View style={styles.buttonRow}>
        <Button title="Login" onPress={() => setMode('login')} disabled={mode === 'login'} />
        <Button title="Register" onPress={() => setMode('register')} disabled={mode === 'register'} />
      </View>

      <View style={{ height: 12 }} />
      <Button title={loading ? 'Please wait...' : title} onPress={onSubmit} disabled={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

