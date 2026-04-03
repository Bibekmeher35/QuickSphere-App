import React, { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import PremiumLoader from '../components/PremiumLoader';

// ─── Theme ────────────────────────────────────────────────────────────────────
const TEAL     = '#0d9488';
const TEAL_MID = '#0f766e';
const TEAL_BG  = '#f0fdfa';

// ─── Eye icon ─────────────────────────────────────────────────────────────────
const EyeIcon = ({ visible }) => (
  <View style={icon.wrap}>
    <View style={[icon.eye, !visible && icon.dim]} />
    {!visible && <View style={icon.slash} />}
  </View>
);
const icon = StyleSheet.create({
  wrap:  { width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  eye:   { width: 18, height: 12, borderRadius: 9, borderWidth: 2, borderColor: '#9CA3AF' },
  dim:   { opacity: 0.4 },
  slash: {
    position: 'absolute', width: 22, height: 2,
    backgroundColor: '#9CA3AF', borderRadius: 1,
    transform: [{ rotate: '-45deg' }],
  },
});

// ─── Input field ──────────────────────────────────────────────────────────────
function Field({
  placeholder, value, onChangeText,
  secureTextEntry, keyboardType, autoCapitalize,
  inputRef, returnKeyType, onSubmitEditing, rightElement,
}) {
  return (
    <View style={s.field}>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize || 'none'}
        autoCorrect={false}
        returnKeyType={returnKeyType || 'done'}
        onSubmitEditing={onSubmitEditing}
        blurOnSubmit={false}
        style={s.fieldInput}
      />
      {rightElement && <View style={s.fieldRight}>{rightElement}</View>}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ProviderAuthScreen() {
  const navigation = useNavigation();
  const { login, register, forgotPassword } = useAuth();

  const [mode,         setMode]         = useState('login');
  const [name,         setName]         = useState('');
  const [email,        setEmail]        = useState('');
  const [phone,        setPhone]        = useState('');
  const [skills,       setSkills]       = useState('electrician, plumber');
  const [locationText, setLocationText] = useState('');
  const [password,     setPassword]     = useState('');
  const [confirm,      setConfirm]      = useState('');
  const [showPw,       setShowPw]       = useState(false);
  const [showCf,       setShowCf]       = useState(false);
  const [loading,      setLoading]      = useState(false);
  const [err,          setErr]          = useState('');

  const nameRef     = useRef(null);
  const phoneRef    = useRef(null);
  const skillsRef   = useRef(null);
  const locationRef = useRef(null);
  const emailRef    = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef  = useRef(null);

  // Shake animation for errors
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const shake = useCallback(() => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8,  duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 55, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 5,  duration: 45, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -5, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 35, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  // Mode fade
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const switchMode = useCallback((next) => {
    if (next === mode) return;
    Animated.timing(fadeAnim, { toValue: 0, duration: 110, useNativeDriver: true }).start(() => {
      setMode(next); setErr('');
      setName(''); setEmail(''); setPhone(''); setPassword(''); setConfirm('');
      Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    });
  }, [mode, fadeAnim]);

  const isLogin = mode === 'login';

  const handleForgot = useCallback(async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setErr("Enter your email to reset password.");
      shake();
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(trimmedEmail);
      setLoading(false);
      Alert.alert("OTP Sent", "Password reset code sent to your email.");
      navigation.navigate('OTP', { email: trimmedEmail, mode: 'reset' });
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to send reset code.");
      shake();
      setLoading(false);
    }
  }, [email, forgotPassword, navigation, shake]);

  const onSubmit = useCallback(async () => {
    setErr('');
    setLoading(true);
    const trimEmail = email.trim().toLowerCase();
    const trimPw    = password.trim();
    const trimName  = name.trim();
    const trimLoc   = locationText.trim();
    try {
      if (isLogin) {
        if (!trimEmail || !trimPw) {
          setErr('Email and password are required.'); shake(); setLoading(false); return;
        }
        await login({ email: trimEmail, password: trimPw });
      } else {
        if (!trimName || !trimEmail || !trimPw || !trimLoc) {
          setErr('Name, email, password and work area are required.'); shake(); setLoading(false); return;
        }
        if (trimPw !== confirm.trim()) {
          setErr('Passwords do not match.'); shake(); setLoading(false); return;
        }
        const res = await register({
          name: trimName, email: trimEmail, phone: phone.trim(),
          password: trimPw,
          skills: skills.split(',').map(sk => sk.trim()).filter(Boolean),
          locationText: trimLoc,
        });

        if (res?.status === 'VERIFICATION_REQUIRED') {
          setLoading(false);
          navigation.navigate('OTP', { email: trimEmail, mode: 'verify' });
          return;
        }
      }
    } catch (e) {
      if (e?.response?.data?.status === 'VERIFICATION_REQUIRED') {
        const mail = e.response.data.email || trimEmail;
        setLoading(false);
        navigation.navigate('OTP', { email: mail, mode: 'verify' });
        return;
      }
      setErr(e?.response?.data?.error || 'Something went wrong. Try again.');
      shake();
    } finally {
      setLoading(false);
    }
  }, [isLogin, email, password, name, locationText, confirm, phone, skills, login, register, shake, navigation]);

  const pwElement = useMemo(() => (
    <Pressable onPress={() => setShowPw(v => !v)} hitSlop={8}>
      <EyeIcon visible={showPw} />
    </Pressable>
  ), [showPw]);

  const cfElement = useMemo(() => (
    <Pressable onPress={() => setShowCf(v => !v)} hitSlop={8}>
      <EyeIcon visible={showCf} />
    </Pressable>
  ), [showCf]);

  return (
    <View style={s.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <PremiumLoader visible={loading} text={isLogin ? "Signing you in..." : "Registering provider..."} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={20}
      >
        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* ── Logo & Branding ── */}
          <View style={s.header}>
            <View style={s.logoCircle}>
              <Text style={s.logoEmoji}>🔧</Text>
            </View>
            <Text style={s.appName}>QuickSphere</Text>
            <Text style={s.tagline}>Provider Portal · Manage your jobs & earnings</Text>
          </View>

          {/* ── Auth Card ── */}
          <Animated.View style={[s.card, { transform: [{ translateX: shakeAnim }] }]}>

            {/* Tabs */}
            <View style={s.tabs}>
              {['login', 'register'].map(t => (
                <TouchableOpacity key={t} style={s.tab} onPress={() => switchMode(t)} activeOpacity={0.7}>
                  <Text style={[s.tabText, mode === t && s.tabTextActive]}>
                    {t === 'login' ? 'Sign In' : 'Register'}
                  </Text>
                  {mode === t && <View style={s.tabIndicator} />}
                </TouchableOpacity>
              ))}
            </View>

            {/* Fields */}
            <Animated.View style={{ opacity: fadeAnim, gap: 14 }}>
              {!isLogin && (
                <>
                  <Field placeholder="Full Name" value={name} onChangeText={setName}
                    autoCapitalize="words" inputRef={nameRef}
                    returnKeyType="next" onSubmitEditing={() => phoneRef.current?.focus()} />
                  <Field placeholder="Phone (optional)" value={phone} onChangeText={setPhone}
                    keyboardType="phone-pad" inputRef={phoneRef}
                    returnKeyType="next" onSubmitEditing={() => skillsRef.current?.focus()} />
                  <Field placeholder="Skills (e.g. electrician, plumber)" value={skills} onChangeText={setSkills}
                    inputRef={skillsRef}
                    returnKeyType="next" onSubmitEditing={() => locationRef.current?.focus()} />
                  <Field placeholder="Service area / city" value={locationText} onChangeText={setLocationText}
                    autoCapitalize="words" inputRef={locationRef}
                    returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} />
                </>
              )}

              <Field placeholder="Email address" value={email} onChangeText={setEmail}
                keyboardType="email-address" inputRef={emailRef}
                returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />

              <Field placeholder="Password" value={password} onChangeText={setPassword}
                secureTextEntry={!showPw} rightElement={pwElement} inputRef={passwordRef}
                returnKeyType={isLogin ? 'done' : 'next'}
                onSubmitEditing={isLogin ? onSubmit : () => confirmRef.current?.focus()} />

              {!isLogin && (
                <Field placeholder="Confirm Password" value={confirm} onChangeText={setConfirm}
                  secureTextEntry={!showCf} rightElement={cfElement} inputRef={confirmRef}
                  returnKeyType="done" onSubmitEditing={onSubmit} />
              )}

              {/* Error */}
              {!!err && (
                <View style={s.errWrap}>
                  <View style={s.errDot} />
                  <Text style={s.errText}>{err}</Text>
                </View>
              )}

              {isLogin && (
                <TouchableOpacity style={s.forgotWrap} activeOpacity={0.6} onPress={handleForgot}>
                  <Text style={s.forgotText}>Forgot password?</Text>
                </TouchableOpacity>
              )}

              {/* CTA */}
              <TouchableOpacity onPress={onSubmit} disabled={loading} activeOpacity={0.85} style={s.cta}>
                <Text style={s.ctaText}>
                  {loading ? 'Please wait…' : isLogin ? 'Sign In' : 'Create Provider Account'}
                </Text>
              </TouchableOpacity>

              {/* Switch */}
              <View style={s.switchRow}>
                <Text style={s.switchLabel}>
                  {isLogin ? "Don't have an account? " : 'Already registered? '}
                </Text>
                <TouchableOpacity onPress={() => switchMode(isLogin ? 'register' : 'login')} activeOpacity={0.7}>
                  <Text style={s.switchLink}>{isLogin ? 'Register' : 'Sign in'}</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>

          {!isLogin && (
            <Text style={s.note}>
              New providers require admin approval before customers can book you.
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root:   { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
    paddingBottom: 40,
    gap: 28,
  },

  // Header
  header:     { alignItems: 'center', gap: 10 },
  logoCircle: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: TEAL_BG,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#99f6e4',
    shadowColor: TEAL, shadowOpacity: 0.25, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
  logoEmoji: { fontSize: 32 },
  appName:   { fontSize: 28, fontWeight: '900', color: '#0F172A', letterSpacing: -0.5 },
  tagline:   { fontSize: 13, color: '#64748B', fontWeight: '600', textAlign: 'center' },

  // Card
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    gap: 0,
  },

  // Tabs
  tabs:          { flexDirection: 'row', marginBottom: 24, gap: 4 },
  tab:           { flex: 1, alignItems: 'center', paddingBottom: 10, position: 'relative' },
  tabText:       { fontSize: 15, fontWeight: '600', color: '#9CA3AF' },
  tabTextActive: { color: '#0F172A', fontWeight: '900' },
  tabIndicator:  {
    position: 'absolute', bottom: 0, height: 3,
    width: '60%', backgroundColor: TEAL, borderRadius: 2,
  },

  // Input field
  field: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10,
    paddingHorizontal: 14, backgroundColor: '#F9FAFB',
  },
  fieldInput: {
    flex: 1, paddingVertical: 14,
    fontSize: 15, color: '#111827', fontWeight: '500',
  },
  fieldRight: { marginLeft: 8 },

  // Error
  errWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FEF2F2', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, gap: 8,
  },
  errDot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: '#DC2626' },
  errText: { flex: 1, color: '#DC2626', fontSize: 13, fontWeight: '500' },
  
  // Forgot Password
  forgotWrap: { alignSelf: 'flex-end', marginTop: 4, marginBottom: 8 },
  forgotText: { fontSize: 13, color: TEAL, fontWeight: '800' },

  // CTA
  cta: {
    backgroundColor: TEAL,
    paddingVertical: 17, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: TEAL, shadowOpacity: 0.35, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 6,
    marginTop: 4,
  },
  ctaText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', letterSpacing: 0.3 },

  // Switch
  switchRow:   { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  switchLabel: { fontSize: 14, color: '#6B7280' },
  switchLink:  { fontSize: 14, color: TEAL, fontWeight: '800' },

  // Note
  note: { textAlign: 'center', fontSize: 12, color: '#94A3B8', lineHeight: 18 },
});
