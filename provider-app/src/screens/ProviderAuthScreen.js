import React, { useState } from 'react';
import {
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '../context/AuthContext';

export default function ProviderAuthScreen({ navigation }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skills, setSkills] = useState('electrician, plumber');
  const [locationText, setLocationText] = useState('XYZ College');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showCf, setShowCf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  async function onSubmit() {
    setErr('');
    setLoading(true);
    try {
      if (mode === 'login') {
        if (!email.trim() || !password) {
          setErr('Email and password are required.');
          return;
        }
        await login({ email, password });
      } else {
        if (!name.trim() || !email.trim() || !password || !locationText.trim()) {
          setErr('Name, email, password, and work area are required.');
          return;
        }
        if (password !== confirm) {
          setErr('Passwords do not match.');
          return;
        }
        await register({
          name,
          email,
          phone,
          password,
          skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
          locationText: locationText.trim(),
        });
      }
      navigation.reset({ index: 0, routes: [{ name: 'ProviderBookings' }] });
    } catch (e) {
      setErr(e?.response?.data?.error || 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Provider</Text>
      <Text style={styles.sub}>Sign in or register as a service provider</Text>

      <View style={styles.tabs}>
        <Pressable style={[styles.tab, mode === 'login' && styles.tabOn]} onPress={() => { setMode('login'); setErr(''); }}>
          <Text style={[styles.tabText, mode === 'login' && styles.tabTextOn]}>Login</Text>
        </Pressable>
        <Pressable style={[styles.tab, mode === 'register' && styles.tabOn]} onPress={() => { setMode('register'); setErr(''); }}>
          <Text style={[styles.tabText, mode === 'register' && styles.tabTextOn]}>Register</Text>
        </Pressable>
      </View>

      {mode === 'register' ? (
        <>
          <TextInput placeholder="Full name" value={name} onChangeText={setName} style={styles.input} />
          <TextInput placeholder="Phone (optional)" value={phone} onChangeText={setPhone} style={styles.input} keyboardType="phone-pad" />
          <TextInput
            placeholder="Skills (comma-separated, e.g. electrician, plumber)"
            value={skills}
            onChangeText={setSkills}
            style={styles.input}
          />
          <TextInput placeholder="Service area / location" value={locationText} onChangeText={setLocationText} style={styles.input} />
        </>
      ) : null}

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <View style={styles.row}>
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          style={[styles.input, styles.flex]}
          secureTextEntry={!showPw}
        />
        <Pressable style={styles.eye} onPress={() => setShowPw(!showPw)}>
          <Text style={styles.eyeText}>{showPw ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>

      {mode === 'register' ? (
        <View style={styles.row}>
          <TextInput
            placeholder="Confirm password"
            value={confirm}
            onChangeText={setConfirm}
            style={[styles.input, styles.flex]}
            secureTextEntry={!showCf}
          />
          <Pressable style={styles.eye} onPress={() => setShowCf(!showCf)}>
            <Text style={styles.eyeText}>{showCf ? 'Hide' : 'Show'}</Text>
          </Pressable>
        </View>
      ) : null}

      {err ? <Text style={styles.err}>{err}</Text> : null}

      <Button title={loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create provider account'} onPress={onSubmit} disabled={loading} />

      <Text style={styles.note}>New providers require admin approval before customers can book you.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingTop: 48, gap: 12, backgroundColor: '#fff', flexGrow: 1 },
  title: { fontSize: 28, fontWeight: '900', color: '#0f172a' },
  sub: { fontSize: 14, color: '#64748b', marginBottom: 8 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0', alignItems: 'center' },
  tabOn: { backgroundColor: '#0f766e', borderColor: '#0f766e' },
  tabText: { fontWeight: '700', color: '#334155' },
  tabTextOn: { color: '#fff' },
  input: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: '#f8fafc',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  eye: { paddingHorizontal: 12, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  eyeText: { fontWeight: '800', fontSize: 12 },
  err: { color: '#b91c1c', fontWeight: '700' },
  note: { fontSize: 12, color: '#94a3b8', marginTop: 8 },
});
