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

// ── Simple stable input ─────────────────────────────────────────────────────
function SimpleInput({
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  inputRef,
  returnKeyType,
  onSubmitEditing,
}) {
  return (
    <TextInput
      ref={inputRef}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#9CA3AF"
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize || "none"}
      autoCorrect={false}
      returnKeyType={returnKeyType || "done"}
      onSubmitEditing={onSubmitEditing}
      blurOnSubmit={false}
      style={{
        borderWidth: 1.2,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 14,
        fontSize: 15,
        color: "#111827",
        backgroundColor: "#fff",
      }}
    />
  );
}

// ── Main screen ─────────────────────────────────────────────────────────────
export default function AuthScreen() {
  const auth = useAuth();
  const login = auth.login;
  const register = auth.register;

  const formRef = useRef({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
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
      setMode(next);
      setFormError("");
      formRef.current = {
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
      };
      setForm({ ...formRef.current });
    },
    [mode],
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
    const trimmedEmail = form.email.trim().toLowerCase();
    const trimmedPassword = form.password.trim();
    const trimmedName = form.name.trim();
    try {
      if (mode === "login") {
        if (!trimmedEmail || !trimmedPassword) {
          setFormError("Email and password are required.");
          triggerShake();
          setLoading(false);
          return;
        }
        await login({
          email: trimmedEmail,
          password: trimmedPassword,
          role: "customer",
        });
      } else {
        if (!trimmedName || !trimmedEmail || !trimmedPassword) {
          setFormError("Name, email, and password are required.");
          triggerShake();
          setLoading(false);
          return;
        }
        if (trimmedPassword !== form.confirmPassword.trim()) {
          setFormError("Passwords do not match.");
          triggerShake();
          setLoading(false);
          return;
        }
        await register({
          name: trimmedName,
          email: trimmedEmail,
          phone: form.phone.trim(),
          password: trimmedPassword,
        });
      }
    } catch (e) {
      setFormError(
        e?.response?.data?.error ||
          e?.message ||
          "Something went wrong. Please try again.",
      );
      triggerShake();
      setLoading(false);
    }
  }, [mode, form, login, register, triggerShake]);

  const isLogin = mode === "login";

  // Stable handler for input change to prevent focus loss on rerender
  const handleChange = useCallback((field, value) => {
    formRef.current[field] = value;
    setForm({ ...formRef.current });
  }, []);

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
        keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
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
            <View style={{ gap: 14 }}>
              {!isLogin && (
                <>
                  <SimpleInput
                    placeholder="Full Name"
                    value={form.name}
                    onChangeText={(v) => handleChange("name", v)}
                    autoCapitalize="words"
                    inputRef={nameRef}
                    returnKeyType="next"
                    onSubmitEditing={() => phoneRef.current?.focus()}
                  />
                  <SimpleInput
                    placeholder="Phone (optional)"
                    value={form.phone}
                    onChangeText={(v) => handleChange("phone", v)}
                    keyboardType="phone-pad"
                    inputRef={phoneRef}
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                  />
                </>
              )}

              <SimpleInput
                placeholder="Email address"
                value={form.email}
                onChangeText={(v) => handleChange("email", v)}
                keyboardType="email-address"
                inputRef={emailRef}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />

              <SimpleInput
                placeholder="Password"
                value={form.password}
                onChangeText={(v) => handleChange("password", v)}
                secureTextEntry={!showPassword}
                inputRef={passwordRef}
                returnKeyType={isLogin ? "done" : "next"}
                onSubmitEditing={() =>
                  isLogin ? onSubmit() : confirmPasswordRef.current?.focus()
                }
              />

              {!isLogin && (
                <SimpleInput
                  placeholder="Confirm Password"
                  value={form.confirmPassword}
                  onChangeText={(v) => handleChange("confirmPassword", v)}
                  secureTextEntry={!showConfirmPassword}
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
            </View>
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
    fontFamily: Platform.OS === "ios" ? "SF Pro Display" : undefined,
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
