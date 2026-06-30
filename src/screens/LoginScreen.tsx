import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/AuthNavigator';
import { useAppDispatch, useAppSelector } from '../store';
import { loginAsync } from '../store/slices/authSlice';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { Colors, Spacing, BorderRadius } from '../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const { width, height } = Dimensions.get('window');

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const authError = useAppSelector(state => state.auth.error);
  const authLoading = useAppSelector(state => state.auth.loading);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Security passcode is required';
    else if (password.length < 4) e.password = 'Passcode must be min 4 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await dispatch(loginAsync({ email, password }));
      if (result.type === loginAsync.fulfilled.type) {
        setErrors({});
      } else if (result.payload) {
        setErrors(prev => ({ ...prev, form: result.payload as string }));
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, form: 'Login failed. Please try again.' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}>

        {/* ── Decorative neon grid lines ── */}
        <View style={styles.gridOverlay} pointerEvents="none">
          {Array.from({ length: 10 }).map((_, i) => (
            <View key={i} style={[styles.gridLine, { top: (height / 10) * i }]} />
          ))}
        </View>

        {/* ── Glow orbs background ── */}
        <View style={[styles.orb, styles.orb1]} pointerEvents="none" />
        <View style={[styles.orb, styles.orb2]} pointerEvents="none" />

        {/* ── Brand header ── */}
        <View style={styles.headerArea}>
          {/* Pulsing shield icon with multi-ring glow */}
          <View style={styles.shieldWrapper}>
            <View style={styles.shieldRing3} />
            <View style={styles.shieldRing2} />
            <View style={styles.shieldRing1} />
            <View style={[styles.shieldCore, { backgroundColor: '#FFFFFF', borderColor: 'rgba(255,255,255,0.8)' }]}>
              <Image
                source={require('../assets/logo.png')}
                style={{ width: 50, height: 50, borderRadius: 25 }}
                resizeMode="contain"
              />
            </View>
          </View>

          <Text style={styles.brandTitle}>
            CROWD<Text style={{ color: Colors.primaryLight }}>ALERT</Text>
          </Text>
          <View style={styles.subtextRow}>
            <View style={styles.subtextDot} />
            <Text style={styles.subtext}>INTELLIGENT SAFETY CONSOLE</Text>
            <View style={styles.subtextDot} />
          </View>
        </View>

        {/* ── Glassmorphic form card ── */}
        <View style={styles.formCard}>
          {/* Card top border glow line */}
          <View style={styles.cardGlowLine} />

          <View style={styles.formHeader}>
            <View style={styles.formBadge}>
              <Text style={styles.formBadgeText}>⚡ SECURE ACCESS</Text>
            </View>
            <Text style={styles.formTitle}>OPERATOR LOGIN</Text>
            <Text style={styles.formSubtitle}>
              Authenticate your credentials to enter the safety console.
            </Text>
          </View>

          <AppInput
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            keyboardType="email-address"
            icon="email-outline"
            error={errors.email}
          />

          <AppInput
            label="Passcode"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your passcode"
            secureTextEntry
            icon="lock-outline"
            error={errors.password}
          />

          <TouchableOpacity style={styles.forgotRow}>
            <Text style={styles.forgotText}>Forgot passcode?</Text>
          </TouchableOpacity>

          {(errors.form || authError) ? (
            <View style={styles.formErrorBox}>
              <Text style={styles.formErrorText}>⚠ {errors.form || authError}</Text>
              {(errors.form || authError)?.includes('create an account') && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('Register')}
                  style={styles.errorRegisterBtn}>
                  <Text style={styles.errorRegisterText}>→ Create Account Now</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : null}

          <AppButton
            label="SIGN IN"
            onPress={handleLogin}
            loading={loading || authLoading}
            fullWidth
            variant="primary"
            style={styles.loginBtn}
          />

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social hint (mock) */}
          <View style={styles.socialRow}>
            {['🔷 Google', '🍎 Apple', '🐦 Twitter'].map(s => (
              <TouchableOpacity key={s} style={styles.socialBtn}>
                <Text style={styles.socialText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Register link ── */}
        <View style={styles.registerRow}>
          <Text style={styles.registerText}>New to CrowdAlert? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerLink}>Create Account →</Text>
          </TouchableOpacity>
        </View>

        {/* ── Bottom secured notice ── */}
        <View style={styles.secureRow}>
          <Text style={styles.secureLock}>🔐</Text>
          <Text style={styles.secureNotice}>
            End-to-end encrypted · Secured by CrowdAlert Systems
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: Colors.background },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 52,
    paddingBottom: 48,
  },

  // Background decor
  gridOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
  },
  gridLine: {
    position: 'absolute',
    left: 0, right: 0,
    height: 1,
    backgroundColor: 'rgba(0, 229, 255, 0.04)',
  },
  orb: {
    position: 'absolute',
    borderRadius: 9999,
  },
  orb1: {
    width: 280,
    height: 280,
    backgroundColor: 'rgba(41, 121, 255, 0.06)',
    top: -80,
    right: -80,
  },
  orb2: {
    width: 220,
    height: 220,
    backgroundColor: 'rgba(170, 0, 255, 0.05)',
    top: height * 0.35,
    left: -60,
  },

  // Header / brand
  headerArea: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  shieldWrapper: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  shieldRing3: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.06)',
  },
  shieldRing2: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 229, 255, 0.12)',
  },
  shieldRing1: {
    position: 'absolute',
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 2,
    borderColor: 'rgba(0, 229, 255, 0.22)',
  },
  shieldCore: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 229, 255, 0.1)',
    borderWidth: 2,
    borderColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primaryLight,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 14,
    elevation: 8,
  },
  shieldEmoji: { fontSize: 26 },
  brandTitle: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 5,
    color: Colors.white,
    marginBottom: 6,
  },
  subtextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subtextDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primaryLight,
    opacity: 0.5,
  },
  subtext: {
    fontSize: 9,
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 2.5,
  },

  // Form card
  formCard: {
    backgroundColor: 'rgba(12, 21, 38, 0.85)',
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    shadowColor: Colors.primaryLight,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  cardGlowLine: {
    position: 'absolute',
    top: 0,
    left: '10%',
    right: '10%',
    height: 1.5,
    backgroundColor: Colors.primaryLight,
    opacity: 0.4,
    borderRadius: 1,
  },
  formHeader: {
    marginBottom: Spacing.lg,
  },
  formBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0, 229, 255, 0.08)',
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 10,
  },
  formBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 1.5,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: 2,
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },

  // Forgot
  forgotRow: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: Spacing.md,
  },
  forgotText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryLight,
  },

  // Form error
  formErrorBox: {
    backgroundColor: Colors.dangerBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 23, 68, 0.25)',
    marginBottom: Spacing.md,
  },
  formErrorText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.dangerLight,
    lineHeight: 18,
  },
  errorRegisterBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  errorRegisterText: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.primaryLight,
    letterSpacing: 0.5,
  },

  loginBtn: { marginTop: 4 },

  // Divider
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginVertical: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
  },

  // Social
  socialRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  socialBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: 'rgba(22, 34, 64, 0.4)',
  },
  socialText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textSecondary,
  },

  // Register
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  registerText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  registerLink: {
    fontSize: 13,
    fontWeight: '900',
    color: Colors.primaryLight,
  },

  // Secure notice
  secureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secureLock: { fontSize: 13 },
  secureNotice: {
    fontSize: 10,
    color: Colors.textMuted,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
});

export default LoginScreen;
