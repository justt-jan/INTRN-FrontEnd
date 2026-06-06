import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  SafeAreaView,
  StatusBar,
  useWindowDimensions,
  Platform,
  AccessibilityInfo,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { useFonts, Jost_700Bold, Jost_500Medium } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';

export default function Index() {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);

  // Load custom typography with Expo Google Fonts
  const [fontsLoaded] = useFonts({
    Jost_700Bold,
    Jost_500Medium,
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_700Bold,
  });

  // Check Accessibility settings for prefers-reduced-motion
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

    // Listen to changes in Accessibility settings if supported
    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (isEnabled) => setReduceMotionEnabled(isEnabled)
    );

    return () => {
      subscription.remove();
    };
  }, []);

  // Set up font fallbacks for robustness if package fonts aren't active
  const fonts = {
    jostBold: fontsLoaded ? 'Jost_700Bold' : (Platform.OS === 'ios' ? 'Avenir-Heavy' : 'sans-serif-condensed'),
    jostMedium: fontsLoaded ? 'Jost_500Medium' : (Platform.OS === 'ios' ? 'Avenir' : 'sans-serif'),
    cairoRegular: fontsLoaded ? 'Cairo_400Regular' : (Platform.OS === 'ios' ? 'Helvetica' : 'sans-serif'),
    cairoMedium: fontsLoaded ? 'Cairo_500Medium' : (Platform.OS === 'ios' ? 'Helvetica-Bold' : 'sans-serif-medium'),
  };

  // Google Sign-In placeholder action
  const handleGoogleSignIn = () => {
    console.log('Sign in with Google pressed');
  };

  // Navigate to standard email login screen
  const handleEmailSignIn = () => {
    router.push('/auth/login');
  };

  // Navigate to account registration screen
  const handleRegister = () => {
    router.push('/auth/register');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#B59E7D" />

      {/* Main content wrapper to layout sections with equal spacing & RTL safety */}
      <View style={styles.content}>
        
        {/* 1. Logo block: Centered, upper third of the screen */}
        <View style={styles.logoBlock}>
          <View style={styles.suitcaseContainer}>
            {/* Inline SVG Suitcase Logo - Flat design, warm earthy tones */}
            <Svg width={160} height={120} viewBox="0 0 160 120" accessibilityLabel="Intrn Suitcase Logo">
              {/* Suitcase Handle */}
              <Path
                d="M 60,30 L 60,20 C 60,15 65,10 70,10 L 90,10 C 95,10 100,15 100,20 L 100,30"
                stroke="#402821"
                strokeWidth="6"
                fill="none"
              />
              {/* Suitcase Main Body */}
              <Rect
                x={15}
                y={30}
                width={130}
                height={80}
                rx={12}
                fill="#402821"
              />
              {/* Suitcase Decorative Straps (RTL-ready placing) */}
              <Rect x={42} y={30} width={10} height={80} fill="#926E57" />
              <Rect x={108} y={30} width={10} height={80} fill="#926E57" />
              {/* Top Latch */}
              <Rect x={72} y={28} width={16} height={10} rx={2} fill="#926E57" />
            </Svg>
            
            {/* "INTRN" Text overlayed inside the suitcase body for clean formatting */}
            <View style={styles.logoTextOverlay}>
              <Text style={[styles.logoText, { fontFamily: fonts.jostBold }]}>
                INTRN
              </Text>
            </View>
          </View>
          
          <Text style={[styles.tagline, { fontFamily: fonts.jostMedium }]}>
            Find Your In.
          </Text>
        </View>

        {/* 2. Auth Buttons: Three stacked, centered buttons with 32px horizontal padding */}
        <View style={styles.buttonBlock}>
          {/* Button 1: Google Sign-In */}
          <Pressable
            onPress={handleGoogleSignIn}
            accessibilityRole="button"
            accessibilityLabel="Sign in with Google"
            accessibilityHint="Logs in using your Google account"
            style={({ pressed }) => [
              styles.button,
              pressed && !reduceMotionEnabled && styles.buttonPressed,
            ]}
          >
            {/* Google Icon placed absolutely on the start edge for true centering of label */}
            <View style={styles.iconContainer}>
              <Svg width={20} height={20} viewBox="0 0 24 24">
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
            </View>
            <Text style={[styles.buttonLabel, { fontFamily: fonts.jostBold }]}>
              Sign in with Google
            </Text>
          </Pressable>

          {/* Button 3: Email Sign-In */}
          <Pressable
            onPress={handleEmailSignIn}
            accessibilityRole="button"
            accessibilityLabel="Continue with email"
            accessibilityHint="Navigates to the email and password login form"
            style={({ pressed }) => [
              styles.button,
              pressed && !reduceMotionEnabled && styles.buttonPressed,
            ]}
          >
            <Text style={[styles.buttonLabel, { fontFamily: fonts.jostBold }]}>
              Continue with email
            </Text>
          </Pressable>
        </View>

        {/* 3. Bottom Section: Registration Prompt and Tappable Link */}
        <View style={styles.bottomBlock}>
          <Text style={[styles.captionText, { fontFamily: fonts.cairoRegular }]}>
            Don't have an account yet?
          </Text>
          <Pressable
            onPress={handleRegister}
            accessibilityRole="link"
            accessibilityLabel="Sign up here"
            accessibilityHint="Navigates to the account creation form"
            hitSlop={{ top: 12, bottom: 12, left: 24, right: 24 }} // Touch target expansion (min 44x44px target)
            style={styles.linkPressable}
          >
            <Text style={[styles.linkText, { fontFamily: fonts.cairoMedium }]}>
              Sign up here
            </Text>
          </Pressable>
        </View>

      </View>

      {/* Decorative white wave background absolute positioned at bottom, bleeding off screen */}
      <View style={styles.waveContainer} pointerEvents="none">
        <Svg width={screenWidth} height={120} viewBox={`0 0 ${screenWidth} 120`} preserveAspectRatio="none">
          <Path
            d={`M0,50 C${screenWidth * 0.3},20 ${screenWidth * 0.75},80 ${screenWidth},40 L${screenWidth},120 L0,120 Z`}
            fill="#F2F1EE"
          />
        </Svg>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#B59E7D', // Custom warm sand splash/moment color
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 48,
  },
  // Upper third centering
  logoBlock: {
    alignItems: 'center',
    marginTop: 40,
  },
  suitcaseContainer: {
    width: 160,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoTextOverlay: {
    position: 'absolute',
    // Align with the suitcase center (vertical center is around y=70 of 120)
    top: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 22,
    color: '#F2F1EE', // Cream/white contrast text on dark brown suitcase
    letterSpacing: 2,
  },
  tagline: {
    fontSize: 18,
    color: '#402821', // text-primary
    marginTop: 16,
    textAlign: 'center',
  },
  // Auth buttons container with 32px horizontal margins (RTL start/end supported)
  buttonBlock: {
    paddingHorizontal: 32,
    marginVertical: 24,
    gap: 16, // Native flex gap supported in React Native 0.71+
  },
  button: {
    backgroundColor: '#F2F1EE',
    borderWidth: 1,
    borderColor: '#926E57', // Decorative color
    borderRadius: 14,
    height: 52, // Confirmed touch target height > 44px
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  buttonPressed: {
    opacity: 0.85,
    backgroundColor: '#E8E7E4',
  },
  iconContainer: {
    position: 'absolute',
    start: 20, // RTL-friendly left spacing
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonLabel: {
    fontSize: 13, // Scale CTA
    color: '#402821', // text-primary
    textAlign: 'center',
  },
  // Bottom block centered text and registration link
  bottomBlock: {
    alignItems: 'center',
    marginBottom: 20,
    zIndex: 10, // Ensure links remain clickable above absolute wave
  },
  captionText: {
    fontSize: 12, // Scale caption
    color: '#402821', // text-primary
    textAlign: 'center',
    marginBottom: 6,
  },
  linkPressable: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6, // Ensures minimum 44px touch height with hitSlop
  },
  linkText: {
    fontSize: 13,
    color: '#783719', // Primary link text
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  // Decorative curved bottom wave SVG container
  waveContainer: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    zIndex: 0, // Behind buttons and bottom link actions
  },
});
