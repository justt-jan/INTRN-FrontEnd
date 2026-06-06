import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Pressable,
  SafeAreaView,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  ActivityIndicator,
  AccessibilityInfo,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Rect } from 'react-native-svg';
import { useFonts, Jost_700Bold, Jost_500Medium } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import * as SecureStore from 'expo-secure-store';
import { authSignup, authGoogle, authMe } from '../../services/api';

// Complete Google Auth Session initialization
WebBrowser.maybeCompleteAuthSession();

export default function Register() {
  const router = useRouter();

  // Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeToPrivacy, setAgreeToPrivacy] = useState(false);

  // Loading & Error States
  const [formLoading, setFormLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [googleError, setGoogleError] = useState('');

  // Field-specific validation errors
  const [fullNameError, setFullNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [privacyError, setPrivacyError] = useState('');

  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);

  // Load custom typography with Expo Google Fonts
  const [fontsLoaded] = useFonts({
    Jost_700Bold,
    Jost_500Medium,
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_700Bold,
  });

  const fonts = {
    jostBold: fontsLoaded ? 'Jost_700Bold' : (Platform.OS === 'ios' ? 'Avenir-Heavy' : 'sans-serif-condensed'),
    jostMedium: fontsLoaded ? 'Jost_500Medium' : (Platform.OS === 'ios' ? 'Avenir' : 'sans-serif'),
    cairoRegular: fontsLoaded ? 'Cairo_400Regular' : (Platform.OS === 'ios' ? 'Helvetica' : 'sans-serif'),
    cairoMedium: fontsLoaded ? 'Cairo_500Medium' : (Platform.OS === 'ios' ? 'Helvetica-Bold' : 'sans-serif-medium'),
    cairoBold: fontsLoaded ? 'Cairo_700Bold' : (Platform.OS === 'ios' ? 'Helvetica-Bold' : 'sans-serif-bold'),
  };

  // Accessibility prefers-reduced-motion check
  useEffect(() => {
    const checkReduceMotion = async () => {
      try {
        const isEnabled = await AccessibilityInfo.isReduceMotionEnabled();
        setReduceMotionEnabled(isEnabled);
      } catch (e) {
        console.warn('Failed to check reduced motion setting', e);
      }
    };
    checkReduceMotion();

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (isEnabled) => setReduceMotionEnabled(isEnabled)
    );

    return () => subscription.remove();
  }, []);

  // Google OAuth Auth Request Setup
const [request, response, promptAsync] = Google.useAuthRequest({
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS,
  androidClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID || 'placeholder',
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB,
});

  // Watch Google response
  useEffect(() => {
    if (response?.type === 'success' && response.authentication?.idToken) {
      handleGoogleAuth(response.authentication.idToken);
    } else if (response?.type === 'error') {
      setGoogleError('Google sign-in failed. Please try again.');
    }
  }, [response]);

  const handleGoogleAuth = async (idToken: string) => {
    setGoogleLoading(true);
    setGoogleError('');
    try {
      const data = await authGoogle(idToken);
      if (data.access_token) {
        await SecureStore.setItemAsync('auth_token', data.access_token);
        
        // Check academic_level to decide next screen
        let academicLevel = data.academic_level;
        if (academicLevel === undefined) {
          try {
            const profile = await authMe(data.access_token);
            academicLevel = profile.academic_level;
          } catch (meErr) {
            academicLevel = null;
          }
        }

        if (!academicLevel) {
          router.replace('/onboarding/q1');
        } else {
          router.replace('/(tabs)');
        }
      } else {
        setGoogleError('Google sign-in failed. Please try again.');
      }
    } catch (err: any) {
      console.error(err);
      setGoogleError('Google sign-in failed. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailSignUp = async () => {
    setFullNameError('');
    setEmailError('');
    setPasswordError('');
    setPrivacyError('');
    setFormError('');

    // Validations
    let isValid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName.trim()) {
      setFullNameError('Full Name is required');
      isValid = false;
    }

    if (!email.trim()) {
      setEmailError('Email Address is required');
      isValid = false;
    } else if (!emailRegex.test(email.trim())) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      isValid = false;
    }

    if (!agreeToPrivacy) {
      setPrivacyError('You must agree to the Privacy Policy');
      isValid = false;
    }

    if (!isValid) return;

    setFormLoading(true);
    try {
      // NOTE: 'fullName' is stored locally in state and is not sent to the backend
      // since the current POST /auth/signup endpoint schema only expects email and password.
      console.log('Attempting registration...');//temporary
      const data = await authSignup(email.trim(), password);
      console.log('Got response:', JSON.stringify(data));//temporary
      
      if (data.access_token) {
        await SecureStore.setItemAsync('auth_token', data.access_token);
        router.replace('/onboarding/q1');
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } catch (err: any) {
        console.log('Registration failed:', err?.message);//temporary
  console.log('Response:', JSON.stringify(err?.response?.data));//temporary
  console.log('Status:', err?.response?.status);//temporary
      if (err.response) {
        if (err.response.status === 400) {
          setFormError(err.response.data.message || 'Registration failed. Bad request.');
        } else {
          setFormError('Something went wrong. Please try again.');
        }
      } else {
        setFormError('Something went wrong. Please try again.');
      }
    } finally {
      setFormLoading(false);
    }
  };

  const isSignupDisabled = formLoading || googleLoading;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo container placed at top-start */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Svg width={43} height={32} viewBox="0 0 160 120" accessibilityLabel="Intrn Suitcase Logo">
                <Path
                  d="M 60,30 L 60,20 C 60,15 65,10 70,10 L 90,10 C 95,10 100,15 100,20 L 100,30"
                  stroke="#402821"
                  strokeWidth="6"
                  fill="none"
                />
                <Rect
                  x={15}
                  y={30}
                  width={130}
                  height={80}
                  rx={12}
                  fill="#402821"
                />
                <Rect x={42} y={30} width={10} height={80} fill="#926E57" />
                <Rect x={108} y={30} width={10} height={80} fill="#926E57" />
                <Rect x={72} y={28} width={16} height={10} rx={2} fill="#926E57" />
              </Svg>
            </View>
          </View>

          {/* Heading block */}
          <View style={styles.titleBlock}>
            <Text style={[styles.title, { fontFamily: fonts.jostBold }]}>
              Create Account
            </Text>
            <Text style={[styles.subtitle, { fontFamily: fonts.cairoRegular }]}>
              Find your first internship.
            </Text>
          </View>

          {/* Form fields */}
          <View style={styles.form}>
            {/* Full Name field */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { fontFamily: fonts.cairoMedium }]}>
                Full Name
              </Text>
              <TextInput
                style={[styles.input, { fontFamily: fonts.cairoRegular }]}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Jana M"
                placeholderTextColor="#926E57"
                autoCapitalize="words"
                autoCorrect={false}
                accessibilityLabel="Full Name input"
              />
              {fullNameError ? (
                <Text style={[styles.inlineError, { fontFamily: fonts.cairoRegular }]}>
                  {fullNameError}
                </Text>
              ) : null}
            </View>

            {/* Email Address field */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { fontFamily: fonts.cairoMedium }]}>
                Email Address
              </Text>
              <TextInput
                style={[styles.input, { fontFamily: fonts.cairoRegular }]}
                value={email}
                onChangeText={setEmail}
                placeholder="johndoe@gmail.com"
                placeholderTextColor="#926E57"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Email Address input"
              />
              {emailError ? (
                <Text style={[styles.inlineError, { fontFamily: fonts.cairoRegular }]}>
                  {emailError}
                </Text>
              ) : null}
            </View>

            {/* Password field */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { fontFamily: fonts.cairoMedium }]}>
                Password
              </Text>
              <TextInput
                style={[styles.input, { fontFamily: fonts.cairoRegular }]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#926E57"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                accessibilityLabel="Password input"
              />
              {passwordError ? (
                <Text style={[styles.inlineError, { fontFamily: fonts.cairoRegular }]}>
                  {passwordError}
                </Text>
              ) : null}
            </View>

            {/* Checkbox block */}
            <View style={styles.checkboxWrapper}>
              <Pressable
                onPress={() => setAgreeToPrivacy(!agreeToPrivacy)}
                style={[styles.checkbox, agreeToPrivacy && styles.checkboxChecked]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: agreeToPrivacy }}
                accessibilityLabel="Agree to Privacy Policy"
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                {agreeToPrivacy && (
                  <Svg width={12} height={12} viewBox="0 0 24 24">
                    <Path
                      d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
                      fill="#F2F1EE"
                      stroke="#F2F1EE"
                      strokeWidth={1}
                    />
                  </Svg>
                )}
              </Pressable>
              
              <Text style={[styles.checkboxLabel, { fontFamily: fonts.cairoRegular }]}>
                I agree with the{' '}
                <Text
                  style={styles.linkText}
                  onPress={() => console.log('Navigate to Privacy Policy')}
                >
                  Privacy Policy
                </Text>
              </Text>
            </View>
            {privacyError ? (
              <Text style={[styles.inlineError, { fontFamily: fonts.cairoRegular }]}>
                {privacyError}
              </Text>
            ) : null}

            {/* Form submission error */}
            {formError ? (
              <Text style={[styles.formError, { fontFamily: fonts.cairoRegular }]}>
                {formError}
              </Text>
            ) : null}

            {/* Primary Sign Up CTA */}
            <Pressable
              onPress={handleEmailSignUp}
              disabled={isSignupDisabled}
              accessibilityRole="button"
              accessibilityLabel="Sign Up"
              style={({ pressed }) => [
                styles.submitButton,
                isSignupDisabled && styles.submitButtonDisabled,
                pressed && !reduceMotionEnabled && styles.buttonPressed,
              ]}
            >
              {formLoading ? (
                <ActivityIndicator size="small" color="#F2F1EE" />
              ) : (
                <Text style={[styles.submitButtonText, { fontFamily: fonts.jostBold }]}>
                  Sign Up
                </Text>
              )}
            </Pressable>
          </View>

          {/* Social Row Divider */}
          <View style={styles.dividerBlock}>
            <View style={styles.dividerLine} />
            <Text style={[styles.dividerText, { fontFamily: fonts.cairoRegular }]}>
              Or sign up with
            </Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Button */}
          <View style={styles.socialBlock}>
            <Pressable
              onPress={() => promptAsync()}
              disabled={isSignupDisabled}
              accessibilityRole="button"
              accessibilityLabel="Sign up with Google"
              style={({ pressed }) => [
                styles.googleButton,
                isSignupDisabled && styles.googleButtonDisabled,
                pressed && !reduceMotionEnabled && styles.buttonPressed,
              ]}
            >
              {googleLoading ? (
                <ActivityIndicator size="small" color="#783719" />
              ) : (
                <Svg width={24} height={24} viewBox="0 0 24 24">
                  <Path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <Path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <Path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    fill="#FBBC05"
                  />
                  <Path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </Svg>
              )}
            </Pressable>
            {googleError ? (
              <Text style={[styles.inlineError, { fontFamily: fonts.cairoRegular, textAlign: 'center', marginTop: 8 }]}>
                {googleError}
              </Text>
            ) : null}
          </View>

          {/* Bottom Screen Navigation Link */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { fontFamily: fonts.cairoRegular }]}>
              Already have an account?{' '}
              <Text
                style={styles.footerLink}
                onPress={() => router.push('/auth/login')}
              >
                Log in
              </Text>
            </Text>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1EE', // Everyday surface
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'flex-start',
    marginTop: 10,
    marginBottom: 20,
  },
  logoContainer: {
    height: 32,
    justifyContent: 'center',
  },
  titleBlock: {
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    color: '#402821', // text-primary
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: '#926E57', // Decorative color
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: '#402821',
  },
  input: {
    backgroundColor: '#F2F1EE',
    borderRadius: 8,
    height: 48,
    paddingHorizontal: 14,
    color: '#402821',
    fontSize: 14,
  },
  inlineError: {
    fontSize: 12,
    color: '#C0392B',
  },
  formError: {
    fontSize: 13,
    color: '#C0392B',
    textAlign: 'center',
  },
  checkboxWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#926E57',
    backgroundColor: '#F2F1EE',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#783719',
    borderColor: '#783719',
  },
  checkboxLabel: {
    fontSize: 12,
    color: '#402821',
    flex: 1,
  },
  linkText: {
    color: '#783719',
    textDecorationLine: 'underline',
  },
  submitButton: {
    backgroundColor: '#783719',
    borderRadius: 10,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 15,
    color: '#F2F1EE',
  },
  buttonPressed: {
    opacity: 0.85,
  },
  dividerBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
    gap: 8,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#926E57',
    opacity: 0.3,
  },
  dividerText: {
    fontSize: 12,
    color: '#926E57',
  },
  socialBlock: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleButton: {
    width: 52,
    height: 52,
    borderWidth: 1,
    borderColor: '#926E57',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F1EE',
  },
  googleButtonDisabled: {
    opacity: 0.5,
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 10,
  },
  footerText: {
    fontSize: 13,
    color: '#402821',
  },
  footerLink: {
    color: '#783719',
    textDecorationLine: 'underline',
  },
});
