import React, {
  useMemo,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import {
  Animated,
  Dimensions,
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
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "../context/AuthContext";

const { width, height } = Dimensions.get("window");

// ── Icon primitives (no extra lib needed) ──────────────────────────────────
const EyeIcon = ({ visible }) => (
  <View style={iconStyles.wrap}>
    <View style={[iconStyles.eye, !visible && iconStyles.eyeSlash]} />
    {!visible && <View style={iconStyles.slashLine} />}
  </View>
);

const iconStyles = StyleSheet.create({
  wrap: {
    width: 20,
    height: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  eye: {
    width: 18,
    height: 12,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#8B929E",
  },
  eyeSlash: { opacity: 0.4 },
  slashLine: {
    position: "absolute",
    width: 22,
    height: 2,
    backgroundColor: "#8B929E",
    borderRadius: 1,
    transform: [{ rotate: "-45deg" }],
  },
});

// ── Floating label input ────────────────────────────────────────────────────
const FloatInput = React.memo(function FloatInput({
  label,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  rightElement,
  returnKeyType,
  onSubmitEditing,
  blurOnSubmit,
  inputRef,
}) {
  const [focused, setFocused] = useState(false);
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: focused || !!value ? 1 : 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  }, [focused, value, anim]);

  const labelTranslateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });
  const labelScale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.75],
  });

  const labelColor = focused ? "#2563EB" : value ? "#6B7280" : "#9CA3AF";

  return (
    <View style={[floatStyles.container, focused && floatStyles.focused]}>
      <Animated.Text
        style={[
          floatStyles.label,
          { color: labelColor, transform: [{ translateY: labelTranslateY }, { scale: labelScale }] },
        ]}
      >
        {label}
      </Animated.Text>
      <View style={floatStyles.row}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize || "none"}
          autoCorrect={false}
          spellCheck={false}
          returnKeyType={returnKeyType || "done"}
          onSubmitEditing={onSubmitEditing}
          blurOnSubmit={blurOnSubmit !== undefined ? blurOnSubmit : true}
          style={floatStyles.input}
          selectionColor="#2563EB"
        />
        {rightElement && <View style={floatStyles.right}>{rightElement}</View>}
      </View>
    </View>
  );
});

const floatStyles = StyleSheet.create({
  container: {
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 4,
    backgroundColor: "#FAFAFA",
    minHeight: 62,
    justifyContent: "center",
  },
  focused: {
    borderColor: "#2563EB",
    backgroundColor: "#fff",
    shadowColor: "#2563EB",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  label: {
    position: "absolute",
    left: 16,
    top: 0,
    transformOrigin: "top left",
    fontFamily: Platform.OS === "ios" ? "SF Pro Text" : "sans-serif",
    letterSpacing: 0.1,
    fontSize: 15,
  },
  row: { flexDirection: "row", alignItems: "center", paddingTop: 14 },
  input: {
    flex: 1,
    fontSize: 15,
    color: "#111827",
    paddingVertical: 4,
    fontFamily: Platform.OS === "ios" ? "SF Pro Text" : "sans-serif",
  },
  right: { paddingLeft: 8 },
});

// ── Main screen ─────────────────────────────────────────────────────────────
export default function AuthScreen({ navigation }) {
  console.log("Rendering AuthScreen");
  const { login, register } = useAuth();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState("");

  // Input refs for keyboard "next" navigation
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const confirmPasswordRef = useRef(null);

  // Slide animation between login / register
  const slideAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Entry animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.stagger(120, [
      Animated.spring(headerAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 60,
        friction: 8,
      }),
      Animated.spring(cardAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 60,
        friction: 8,
      }),
    ]).start();
  }, []);

  const switchMode = useCallback(
    (next) => {
      if (next === mode) return;
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }).start(() => {
        setMode(next);
        setFormError("");
        setName("");
        setEmail("");
        setPhone("");
        setPassword("");
        setConfirmPassword("");
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      });
    },
    [mode, fadeAnim],
  );

  const triggerShake = useCallback(() => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 6,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -6,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, [shakeAnim]);

  const onSubmit = useCallback(async () => {
    setFormError("");
    setLoading(true);
    // Trim inputs so stray spaces (from paste/autocorrect) don't cause auth failures
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    const trimmedName = name.trim();
    try {
      if (mode === "login") {
        if (!trimmedEmail || !trimmedPassword) {
          setFormError("Email and password are required.");
          triggerShake();
          setLoading(false);
          return;
        }
        await login({ email: trimmedEmail, password: trimmedPassword, role: "customer" });
      } else {
        if (!trimmedName || !trimmedEmail || !trimmedPassword) {
          setFormError("Name, email, and password are required.");
          triggerShake();
          setLoading(false);
          return;
        }
        if (trimmedPassword !== confirmPassword.trim()) {
          setFormError("Passwords do not match.");
          triggerShake();
          setLoading(false);
          return;
        }
        await register({ name: trimmedName, email: trimmedEmail, phone: phone.trim(), password: trimmedPassword });
      }
      // Only navigate after successful auth
      navigation.reset({ index: 0, routes: [{ name: "Category" }] });
    } catch (e) {
      setFormError(
        e?.response?.data?.error || "Invalid credentials. Please try again.",
      );
      triggerShake();
    } finally {
      setLoading(false);
    }
  }, [
    mode,
    email,
    password,
    name,
    phone,
    confirmPassword,
    login,
    register,
    triggerShake,
    navigation,
  ]);

  const isLogin = mode === "login";

  const toggleShowPassword = useCallback(() => setShowPassword((v) => !v), []);
  const toggleShowConfirmPassword = useCallback(
    () => setShowConfirmPassword((v) => !v),
    [],
  );

  const passwordElement = useMemo(
    () => (
      <Pressable onPress={toggleShowPassword} hitSlop={8}>
        <EyeIcon visible={showPassword} />
      </Pressable>
    ),
    [showPassword, toggleShowPassword],
  );

  const confirmPasswordElement = useMemo(
    () => (
      <Pressable onPress={toggleShowConfirmPassword} hitSlop={8}>
        <EyeIcon visible={showConfirmPassword} />
      </Pressable>
    ),
    [showConfirmPassword, toggleShowConfirmPassword],
  );

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" />

      {/* Background gradient */}
      <LinearGradient
        colors={["#0F172A", "#1E3A5F", "#0F172A"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative circles */}
      <View style={[styles.blob, styles.blob1]} />
      <View style={[styles.blob, styles.blob2]} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={20}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View
            style={[
              styles.header,
              {
                opacity: headerAnim,
                transform: [
                  {
                    translateY: headerAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [-24, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            {/* Logo mark */}
            <View style={styles.logoWrap}>
              <LinearGradient
                colors={["#3B82F6", "#2563EB"]}
                style={styles.logoGrad}
              >
                <View style={styles.logoInner} />
              </LinearGradient>
            </View>
            <Text style={styles.appName}>QuickSphere</Text>
            <Text style={styles.tagline}>
              Customer app · Book trusted local services
            </Text>
          </Animated.View>

          {/* Card */}
          <Animated.View
            style={[
              styles.card,
              {
                opacity: cardAnim,
                transform: [
                  {
                    translateY: cardAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [32, 0],
                    }),
                  },
                  { translateX: shakeAnim },
                ],
              },
            ]}
          >
            {/* Tab switcher */}
            <View style={styles.tabs}>
              {["login", "register"].map((t) => (
                <TouchableOpacity
                  key={t}
                  style={styles.tab}
                  onPress={() => switchMode(t)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[styles.tabText, mode === t && styles.tabTextActive]}
                  >
                    {t === "login" ? "Sign In" : "Create Account"}
                  </Text>
                  {mode === t && <View style={styles.tabIndicator} />}
                </TouchableOpacity>
              ))}
            </View>

            {/* Fields */}
            <Animated.View style={{ opacity: fadeAnim, gap: 14 }}>
              {!isLogin && (
                <>
                  <FloatInput
                    label="Full Name"
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="words"
                    inputRef={nameRef}
                    returnKeyType="next"
                    onSubmitEditing={() => phoneRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                  <FloatInput
                    label="Phone (optional)"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    inputRef={phoneRef}
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    blurOnSubmit={false}
                  />
                </>
              )}

              <FloatInput
                label="Email address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                inputRef={emailRef}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                blurOnSubmit={false}
              />

              <FloatInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                rightElement={passwordElement}
                inputRef={passwordRef}
                returnKeyType={isLogin ? "done" : "next"}
                onSubmitEditing={isLogin ? onSubmit : () => confirmPasswordRef.current?.focus()}
                blurOnSubmit={isLogin}
              />

              {!isLogin && (
                <FloatInput
                  label="Confirm Password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  rightElement={confirmPasswordElement}
                  inputRef={confirmPasswordRef}
                  returnKeyType="done"
                  onSubmitEditing={onSubmit}
                />
              )}

              {/* Error */}
              {formError ? (
                <View style={styles.errorWrap}>
                  <View style={styles.errorDot} />
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              ) : null}

              {/* Forgot password */}
              {isLogin && (
                <TouchableOpacity style={styles.forgotWrap} activeOpacity={0.6}>
                  <Text style={styles.forgotText}>Forgot password?</Text>
                </TouchableOpacity>
              )}

              {/* CTA */}
              <TouchableOpacity
                onPress={onSubmit}
                disabled={loading}
                activeOpacity={0.88}
                style={styles.ctaWrap}
              >
                <LinearGradient
                  colors={
                    loading ? ["#93C5FD", "#93C5FD"] : ["#2563EB", "#1D4ED8"]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.cta}
                >
                  <Text style={styles.ctaText}>
                    {loading
                      ? "Please wait…"
                      : isLogin
                        ? "Sign In"
                        : "Create Account"}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerLabel}>or continue with</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Social row */}
              <View style={styles.socialRow}>
                {["G", "f", "in"].map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={styles.socialBtn}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.socialIcon}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Bottom switch */}
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>
                  {isLogin
                    ? "Don't have an account? "
                    : "Already have an account? "}
                </Text>
                <TouchableOpacity
                  onPress={() => switchMode(isLogin ? "register" : "login")}
                  activeOpacity={0.7}
                >
                  <Text style={styles.switchLink}>
                    {isLogin ? "Sign up" : "Sign in"}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>

          {/* Terms */}
          <Text style={styles.terms}>
            By continuing you agree to our{" "}
            <Text style={styles.termsLink}>Terms of Service</Text> &amp;{" "}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0F172A" },

  // Decorative blobs
  blob: { position: "absolute", borderRadius: 999 },
  blob1: {
    width: 280,
    height: 280,
    top: -60,
    right: -80,
    backgroundColor: "#2563EB",
    opacity: 0.15,
  },
  blob2: {
    width: 200,
    height: 200,
    bottom: 60,
    left: -60,
    backgroundColor: "#0EA5E9",
    opacity: 0.1,
  },

  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: Platform.OS === "ios" ? 64 : 48,
    paddingBottom: 32,
    gap: 28,
  },

  // Header
  header: { alignItems: "center", gap: 8 },
  logoWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    marginBottom: 4,
    shadowColor: "#2563EB",
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  logoGrad: {
    flex: 1,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  logoInner: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: "#fff",
  },
  appName: {
    fontSize: 26,
    fontWeight: "800",
    color: "#F8FAFC",
    letterSpacing: 0.5,
    fontFamily:
      Platform.OS === "ios" ? "SF Pro Display" : "sans-serif-condensed",
  },
  tagline: {
    fontSize: 13,
    color: "#94A3B8",
    letterSpacing: 0.3,
  },

  // Card
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },

  // Tabs
  tabs: { flexDirection: "row", marginBottom: 24, gap: 4 },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingBottom: 10,
    position: "relative",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#9CA3AF",
    letterSpacing: 0.2,
  },
  tabTextActive: {
    color: "#1E293B",
    fontWeight: "700",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 0,
    height: 2.5,
    width: "60%",
    backgroundColor: "#2563EB",
    borderRadius: 2,
  },

  // Error
  errorWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginTop: -2,
  },
  errorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#DC2626",
  },
  errorText: {
    flex: 1,
    color: "#DC2626",
    fontSize: 13,
    fontWeight: "500",
  },

  // Forgot
  forgotWrap: { alignSelf: "flex-end", marginTop: -4 },
  forgotText: { fontSize: 13, color: "#2563EB", fontWeight: "600" },

  // CTA
  ctaWrap: {
    borderRadius: 14,
    overflow: "hidden",
    shadowColor: "#2563EB",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    marginTop: 4,
  },
  cta: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },

  // Divider
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 4,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#F1F5F9" },
  dividerLabel: { fontSize: 12, color: "#94A3B8", fontWeight: "500" },

  // Social
  socialRow: { flexDirection: "row", justifyContent: "center", gap: 14 },
  socialBtn: {
    width: 50,
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },
  socialIcon: { fontSize: 16, fontWeight: "800", color: "#374151" },

  // Switch
  switchRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  switchLabel: { fontSize: 14, color: "#6B7280" },
  switchLink: { fontSize: 14, color: "#2563EB", fontWeight: "700" },

  // Terms
  terms: {
    textAlign: "center",
    fontSize: 12,
    color: "#475569",
    lineHeight: 18,
  },
  termsLink: { color: "#94A3B8", textDecorationLine: "underline" },
});
