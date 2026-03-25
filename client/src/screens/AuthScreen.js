import React, { useMemo, useState } from 'react';
import { Button, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useAuth } from '../context/AuthContext';

export default function AuthScreen({ navigation }) {
  const { login, register } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const title = useMemo(() => (mode === 'login' ? 'Login' : 'Create Account'), [mode]);

  async function onSubmit() {
    setFormError('');

    try {
      setLoading(true);
      if (mode === 'login') {
        if (!email.trim() || !password) {
          setFormError('Email and password are required.');
          return;
        }
        await login({ email, password });
      } else {
        if (!name.trim() || !email.trim() || !password) {
          setFormError('Name, email, and password are required.');
          return;
        }
        if (password !== confirmPassword) {
          setFormError('Confirm password does not match.');
          return;
        }
        await register({ name, email, phone, password });
      }
      navigation.reset({ index: 0, routes: [{ name: 'Category' }] });
    } catch (e) {
      setFormError(e?.response?.data?.error || 'Invalid credentials. Please try again.');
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

      <View style={styles.passwordRow}>
        <TextInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
          style={[styles.input, styles.passwordInput]}
        />
        <Pressable onPress={() => setShowPassword((v) => !v)} style={styles.showBtn}>
          <Text style={styles.showBtnText}>{showPassword ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </View>

      {mode === 'register' ? (
        <View style={styles.passwordRow}>
          <TextInput
            placeholder="Confirm password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            style={[styles.input, styles.passwordInput]}
          />
          <Pressable onPress={() => setShowConfirmPassword((v) => !v)} style={styles.showBtn}>
            <Text style={styles.showBtnText}>{showConfirmPassword ? 'Hide' : 'Show'}</Text>
          </Pressable>
        </View>
      ) : null}

      {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

      <View style={styles.buttonRow}>
        <Button
          title="Login"
          onPress={() => {
            setMode('login');
            setFormError('');
          }}
          disabled={mode === 'login'}
        />
        <Button
          title="Register"
          onPress={() => {
            setMode('register');
            setFormError('');
          }}
          disabled={mode === 'register'}
        />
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
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  passwordInput: {
    flex: 1,
    margin: 0,
  },
  showBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    backgroundColor: '#fff',
  },
  showBtnText: {
    fontWeight: '800',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  errorText: {
    color: '#b00020',
    fontWeight: '700',
    marginTop: -4,
  },
});

