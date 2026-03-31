import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

// ── Eye icon ────────────────────────────────────────────────────────────────
const EyeIcon = ({ visible }) => (
  <View style={iconS.wrap}>
    <View style={[iconS.eye, !visible && iconS.dim]} />
    {!visible && <View style={iconS.slash} />}
  </View>
);
const iconS = StyleSheet.create({
  wrap: { width: 20, height: 20, justifyContent: 'center', alignItems: 'center' },
  eye: { width: 18, height: 12, borderRadius: 9, borderWidth: 2, borderColor: '#8B929E' },
  dim: { opacity: 0.4 },
  slash: {
    position: 'absolute', width: 22, height: 2,
    backgroundColor: '#8B929E', borderRadius: 1,
    transform: [{ rotate: '-45deg' }],
  },
});

// ── Floating label input ────────────────────────────────────────────────────
const FloatInput = React.memo(function FloatInput({ label, value, onChangeText, secureTextEntry, keyboardType, autoCapitalize, rightElement, returnKeyType, onSubmitEditing, blurOnSubmit, inputRef }) {
  const renderCount = useRef(0);
  renderCount.current += 1;

  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;
  const [focused, setFocused] = useState(false);

  // Stable interpolation nodes — created once, never recreated
  const labelTranslateY = useRef(anim.interpolate({ inputRange: [0, 1], outputRange: [20, 4] })).current;
  const labelScale = useRef(anim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.75] })).current;
  const focusedAnim = useRef(new Animated.Value(0)).current;
  const labelColor = useRef(
    focusedAnim.interpolate({ inputRange: [0, 1], outputRange: ['#6B7280', '#0d9488'] })
  ).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: focused || !!value ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused, value]); // anim is a stable ref, not a dep

  useEffect(() => {
    Animated.timing(focusedAnim, {
      toValue: focused ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [focused]); // focusedAnim is a stable ref, not a dep

  const up = useCallback(() => setFocused(true), []);
  const down = useCallback(() => setFocused(false), []);

  return (
    <View style={[fS.box, focused && fS.boxFocused]}>
      <Animated.Text style={[fS.label, { color: labelColor, transform: [{ translateY: labelTranslateY }, { scale: labelScale }] }]}>
        {label}
      </Animated.Text>
      <View style={fS.row}>
        <TextInput
          ref={inputRef}
          value={value} onChangeText={onChangeText}
          onFocus={up} onBlur={down}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize || 'none'}
          autoCorrect={false}
          spellCheck={false}
          returnKeyType={returnKeyType || 'done'}
          onSubmitEditing={onSubmitEditing}
          blurOnSubmit={blurOnSubmit !== undefined ? blurOnSubmit : true}
          style={fS.input} selectionColor="#0d9488"
        />
        {rightElement && <View style={fS.right}>{rightElement}</View>}
      </View>
    </View>
  );
});
const fS = StyleSheet.create({
  box: {
    borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 14,
    paddingHorizontal: 16, paddingTop: 6, paddingBottom: 4,
    backgroundColor: '#FAFAFA', minHeight: 62, justifyContent: 'center',
  },
  boxFocused: {
    borderColor: '#0d9488', backgroundColor: '#fff',
    shadowColor: '#0d9488', shadowOpacity: 0.15, shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 }, elevation: 3,
  },
  label: { position: 'absolute', left: 16, top: 0, fontSize: 15, transformOrigin: 'top left' },
  row: { flexDirection: 'row', alignItems: 'center', paddingTop: 14 },
  input: { flex: 1, fontSize: 15, color: '#111827', paddingVertical: 4 },
  right: { paddingLeft: 8 },
});

// ── Main screen ─────────────────────────────────────────────────────────────
export default function ProviderAuthScreen({ navigation }) {
  console.log("Rendering ProviderAuthScreen");
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [skills, setSkills] = useState('electrician, plumber');
  const [locationText, setLocationText] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showCf, setShowCf] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  // Input refs for keyboard "next" navigation
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const skillsRef = useRef(null);
  const locationRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.spring(headerAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.spring(cardAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 8 }),
    ]).start();
  }, []);

  const switchMode = useCallback((next) => {
    if (next === mode) return;
    Animated.timing(fadeAnim, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      setMode(next); setErr('');
      setName(''); setEmail(''); setPhone(''); setPassword(''); setConfirm('');
      Animated.timing(fadeAnim, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    });
  }, [mode, fadeAnim]);

  const shake = useCallback(() => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  }, [shakeAnim]);

  const onSubmit = useCallback(async () => {
    setErr('');
    setLoading(true);
    // Trim inputs — stray spaces from paste/autocorrect cause auth failures
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedName = name.trim();
    try {
      if (mode === 'login') {
        if (!trimmedEmail || !trimmedPassword) {
          setErr('Email and password are required.');
          shake();
          setLoading(false);
          return;
        }
        await login({ email: trimmedEmail, password: trimmedPassword });
      } else {
        if (!trimmedName || !trimmedEmail || !trimmedPassword || !locationText.trim()) {
          setErr('Name, email, password, and work area are required.');
          shake();
          setLoading(false);
          return;
        }
        if (trimmedPassword !== confirm.trim()) {
          setErr('Passwords do not match.');
          shake();
          setLoading(false);
          return;
        }
        await register({
          name: trimmedName, email: trimmedEmail, phone: phone.trim(), password: trimmedPassword,
          skills: skills.split(',').map(s => s.trim()).filter(Boolean),
          locationText: locationText.trim(),
        });
      }
      // Navigation is handled automatically by RootNavigator based on the token state.
    } catch (e) {
      setErr(e?.response?.data?.error || 'Something went wrong. Try again.');
      shake();
    } finally {
      setLoading(false);
    }
  }, [mode, email, password, name, locationText, confirm, phone, skills, login, register, shake]);

  const isLogin = mode === 'login';

  const toggleShowPw = useCallback(() => setShowPw(v => !v), []);
  const toggleShowCf = useCallback(() => setShowCf(v => !v), []);

  const pwElement = useMemo(() => (
    <Pressable onPress={toggleShowPw} hitSlop={8}>
      <EyeIcon visible={showPw} />
    </Pressable>
  ), [showPw, toggleShowPw]);

  const cfElement = useMemo(() => (
    <Pressable onPress={toggleShowCf} hitSlop={8}>
      <EyeIcon visible={showCf} />
    </Pressable>
  ), [showCf, toggleShowCf]);

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#0F172A', '#134E4A', '#0F172A']}
        start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[s.blob, s.blob1]} />
      <View style={[s.blob, s.blob2]} />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={20}>
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <Animated.View style={[s.header, {
            opacity: headerAnim,
            transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }],
          }]}>
            <View style={s.logoWrap}>
              <LinearGradient colors={['#0d9488', '#0f766e']} style={s.logoGrad}>
                <View style={s.logoInner} />
              </LinearGradient>
            </View>
            <Text style={s.appName}>QuickSphere</Text>
            <Text style={s.tagline}>Provider Portal · Manage your jobs & earnings</Text>
          </Animated.View>

          {/* Card */}
          <Animated.View style={[s.card, {
            opacity: cardAnim,
            transform: [
              { translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [32, 0] }) },
              { translateX: shakeAnim },
            ],
          }]}>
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

            <Animated.View style={{ opacity: fadeAnim, gap: 14 }}>
              {!isLogin && (
                <>
                  <FloatInput label="Full Name" value={name} onChangeText={setName} autoCapitalize="words"
                    inputRef={nameRef} returnKeyType="next" onSubmitEditing={() => phoneRef.current?.focus()} blurOnSubmit={false} />
                  <FloatInput label="Phone (optional)" value={phone} onChangeText={setPhone} keyboardType="phone-pad"
                    inputRef={phoneRef} returnKeyType="next" onSubmitEditing={() => skillsRef.current?.focus()} blurOnSubmit={false} />
                  <FloatInput label="Skills (e.g. electrician, plumber)" value={skills} onChangeText={setSkills} autoCapitalize="none"
                    inputRef={skillsRef} returnKeyType="next" onSubmitEditing={() => locationRef.current?.focus()} blurOnSubmit={false} />
                  <FloatInput label="Service area / city" value={locationText} onChangeText={setLocationText} autoCapitalize="words"
                    inputRef={locationRef} returnKeyType="next" onSubmitEditing={() => emailRef.current?.focus()} blurOnSubmit={false} />
                </>
              )}

              <FloatInput label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address"
                inputRef={emailRef} returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} blurOnSubmit={false} />

              <FloatInput
                label="Password" value={password} onChangeText={setPassword}
                secureTextEntry={!showPw}
                rightElement={pwElement}
                inputRef={passwordRef}
                returnKeyType={isLogin ? 'done' : 'next'}
                onSubmitEditing={isLogin ? onSubmit : () => confirmRef.current?.focus()}
                blurOnSubmit={isLogin}
              />

              {!isLogin && (
                <FloatInput
                  label="Confirm Password" value={confirm} onChangeText={setConfirm}
                  secureTextEntry={!showCf}
                  rightElement={cfElement}
                  inputRef={confirmRef}
                  returnKeyType="done"
                  onSubmitEditing={onSubmit}
                />
              )}

              {err ? (
                <View style={s.errWrap}>
                  <View style={s.errDot} />
                  <Text style={s.errText}>{err}</Text>
                </View>
              ) : null}

              <TouchableOpacity onPress={onSubmit} disabled={loading} activeOpacity={0.88} style={s.ctaWrap}>
                <LinearGradient
                  colors={loading ? ['#5eead4', '#5eead4'] : ['#0d9488', '#0f766e']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={s.cta}
                >
                  <Text style={s.ctaText}>
                    {loading ? 'Please wait…' : isLogin ? 'Sign In' : 'Create Provider Account'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <View style={s.switchRow}>
                <Text style={s.switchLabel}>{isLogin ? "Don't have an account? " : 'Already registered? '}</Text>
                <TouchableOpacity onPress={() => switchMode(isLogin ? 'register' : 'login')} activeOpacity={0.7}>
                  <Text style={s.switchLink}>{isLogin ? 'Register' : 'Sign in'}</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>

          {!isLogin && (
            <Text style={s.note}>New providers require admin approval before customers can book you.</Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F172A' },
  blob: { position: 'absolute', borderRadius: 999 },
  blob1: { width: 280, height: 280, top: -60, right: -80, backgroundColor: '#0d9488', opacity: 0.15 },
  blob2: { width: 200, height: 200, bottom: 60, left: -60, backgroundColor: '#14b8a6', opacity: 0.1 },
  scroll: {
    flexGrow: 1, paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 64 : 48, paddingBottom: 32, gap: 28,
  },
  header: { alignItems: 'center', gap: 8 },
  logoWrap: {
    width: 56, height: 56, borderRadius: 16, marginBottom: 4,
    shadowColor: '#0d9488', shadowOpacity: 0.5, shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 }, elevation: 8,
  },
  logoGrad: { flex: 1, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  logoInner: { width: 22, height: 22, borderRadius: 6, borderWidth: 3, borderColor: '#fff' },
  appName: {
    fontSize: 26, fontWeight: '800', color: '#F8FAFC', letterSpacing: 0.5,
    fontFamily: Platform.OS === 'ios' ? 'SF Pro Display' : 'sans-serif-condensed',
  },
  tagline: { fontSize: 13, color: '#94A3B8', letterSpacing: 0.3 },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24,
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 30,
    shadowOffset: { width: 0, height: 10 }, elevation: 12,
  },
  tabs: { flexDirection: 'row', marginBottom: 24, gap: 4 },
  tab: { flex: 1, alignItems: 'center', paddingBottom: 10, position: 'relative' },
  tabText: { fontSize: 14, fontWeight: '500', color: '#9CA3AF', letterSpacing: 0.2 },
  tabTextActive: { color: '#1E293B', fontWeight: '700' },
  tabIndicator: {
    position: 'absolute', bottom: 0, height: 2.5,
    width: '60%', backgroundColor: '#0d9488', borderRadius: 2,
  },
  errWrap: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FEF2F2', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, gap: 8, marginTop: -2,
  },
  errDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#DC2626' },
  errText: { flex: 1, color: '#DC2626', fontSize: 13, fontWeight: '500' },
  ctaWrap: {
    borderRadius: 14, overflow: 'hidden',
    shadowColor: '#0d9488', shadowOpacity: 0.35, shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 }, elevation: 6, marginTop: 4,
  },
  cta: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center' },
  ctaText: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
  switchRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  switchLabel: { fontSize: 14, color: '#6B7280' },
  switchLink: { fontSize: 14, color: '#0d9488', fontWeight: '700' },
  note: { textAlign: 'center', fontSize: 12, color: '#64748b', lineHeight: 18 },
});
