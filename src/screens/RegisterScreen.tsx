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
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../navigation/AuthNavigator';
import { useAppDispatch, useAppSelector } from '../store';
import { registerAsync } from '../store/slices/authSlice';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import { Colors, Spacing, BorderRadius } from '../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

const { height } = Dimensions.get('window');

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const authError = useAppSelector(state => state.auth.error);
  const authLoading = useAppSelector(state => state.auth.loading);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Partial<typeof form> & { form?: string }>({});

  const set = (field: keyof typeof form) => (val: string) =>
    setForm(f => ({ ...f, [field]: val }));

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (!form.name.trim()) e.name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email address is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.phone.trim()) e.phone = 'Mobile contact is required';
    if (!form.password) e.password = 'Passcode is required';
    else if (form.password.length < 4) e.password = 'Min 4 characters required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await dispatch(registerAsync(form));
      if (result.type === registerAsync.fulfilled.type) {
        setErrors({});
      } else if (result.payload) {
        setErrors(prev => ({ ...prev, form: result.payload as string }));
      }
    } catch (err) {
      setErrors(prev => ({ ...prev, form: 'Registration failed. Please try again.' }));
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

        {/* Background decorative orbs */}
        <View style={[styles.orb, styles.orb1]} pointerEvents="none" />
        <View style={[styles.orb, styles.orb2]} pointerEvents="none" />

        {/* Back nav */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Login</Text>
        </TouchableOpacity>

        {/* Brand micro header */}
        <View style={styles.microHeader}>
          <Text style={styles.microTitle}>
            CROWD<Text style={{ color: Colors.primaryLight }}>ALERT</Text>
          </Text>
          <Text style={styles.microSub}>Create your safety operator account</Text>
        </View>

        {/* Form card */}
        <View style={styles.formCard}>
          <View style={styles.cardGlowLine} />
          <View style={styles.stepBadge}>
            <Text style={styles.stepText}>📋 REGISTRATION FORM</Text>
          </View>

          <AppInput
            label="Full Name"
            value={form.name}
            onChangeText={set('name')}
            placeholder="e.g. Alex Johnson"
            icon="account-circle-outline"
            error={errors.name}
          />
          <AppInput
            label="Email Address"
            value={form.email}
            onChangeText={set('email')}
            placeholder="your@email.com"
            keyboardType="email-address"
            icon="email-outline"
            error={errors.email}
          />
          <AppInput
            label="Mobile Number"
            value={form.phone}
            onChangeText={set('phone')}
            placeholder="+1 (555) 000-0000"
            keyboardType="phone-pad"
            icon="phone-outline"
            error={errors.phone}
          />
          <AppInput
            label="Passcode"
            value={form.password}
            onChangeText={set('password')}
            placeholder="Create a passcode"
            secureTextEntry
            icon="lock-outline"
            error={errors.password}
          />

          {/* Terms checkbox row */}
          <View style={styles.termsRow}>
            <View style={styles.checkBox}>
              <Text style={styles.checkmark}>✓</Text>
            </View>
            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text style={styles.termsLink}>Terms of Service</Text>
              {' & '}
              <Text style={styles.termsLink}>Privacy Policy</Text>
            </Text>
          </View>

          {errors.form || authError ? (
            <View style={styles.formErrorBox}>
              <Text style={styles.formErrorText}>⚠ {errors.form || authError}</Text>
            </View>
          ) : null}

          <AppButton
            label="CREATE ACCOUNT"
            onPress={handleRegister}
            loading={loading || authLoading}
            fullWidth
            variant="primary"
            style={styles.registerBtn}
          />
        </View>

        {/* Login link */}
        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Sign In →</Text>
          </TouchableOpacity>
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
  orb: { position: 'absolute', borderRadius: 9999 },
  orb1: {
    width: 250,
    height: 250,
    backgroundColor: 'rgba(41, 121, 255, 0.05)',
    top: -60,
    right: -60,
  },
  orb2: {
    width: 200,
    height: 200,
    backgroundColor: 'rgba(0, 230, 118, 0.04)',
    top: height * 0.5,
    left: -50,
  },
  backBtn: { marginBottom: Spacing.lg },
  backText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryLight,
  },
  microHeader: { marginBottom: Spacing.xl, gap: 4 },
  microTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
    color: Colors.white,
  },
  microSub: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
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
    backgroundColor: Colors.safe,
    opacity: 0.4,
  },
  stepBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.safeBg,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: `${Colors.safe}30`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: Spacing.lg,
  },
  stepText: {
    fontSize: 9,
    fontWeight: '900',
    color: Colors.safe,
    letterSpacing: 1.5,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: { fontSize: 12, color: Colors.white, fontWeight: '900' },
  termsText: { flex: 1, fontSize: 11, color: Colors.textMuted, fontWeight: '500' },
  termsLink: { color: Colors.primaryLight, fontWeight: '700' },
  formErrorBox: {
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: '#ff6b6b',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    marginBottom: Spacing.md,
  },
  formErrorText: {
    color: '#ff6b6b',
    fontSize: 12,
    fontWeight: '700',
  },
  registerBtn: { marginTop: 4 },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  loginLink: { fontSize: 13, fontWeight: '900', color: Colors.primaryLight },
});

export default RegisterScreen;
