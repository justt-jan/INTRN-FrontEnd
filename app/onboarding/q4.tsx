import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  SafeAreaView,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
  AccessibilityInfo,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useFonts, Jost_700Bold, Jost_500Medium } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';
import { useOnboarding } from '../../stores/onboardingStore';

export default function OnboardingQ4() {
  const router = useRouter();
  const { state, dispatch } = useOnboarding();
  const [selectedFormats, setSelectedFormats] = useState<string[]>(state.preferred_formats);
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

  // Progress Bar Animation
  const progressAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduceMotionEnabled) {
      progressAnim.setValue(1);
    } else {
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: false,
      }).start();
    }
  }, [reduceMotionEnabled]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['50%', '66%'],
  });

  const toggleFormat = (format: string) => {
    if (selectedFormats.includes(format)) {
      setSelectedFormats(selectedFormats.filter((item) => item !== format));
    } else {
      setSelectedFormats([...selectedFormats, format]);
    }
  };

  const handleContinue = () => {
    dispatch({ type: 'SET_PREFERRED_FORMATS', payload: selectedFormats });
    router.push('/onboarding/q5');
  };

  const handleSkip = () => {
    dispatch({ type: 'SET_PREFERRED_FORMATS', payload: [] });
    router.push('/onboarding/q5');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />

      {/* Progress Bar Header */}
      <View style={styles.progressHeader}>
        <View style={styles.progressLabelRow}>
          <Text style={[styles.progressStepLabel, { fontFamily: fonts.cairoRegular }]}>
            Step 4 of 6
          </Text>
          <Text style={[styles.progressPercentLabel, { fontFamily: fonts.cairoRegular }]}>
            66%
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
      </View>

      {/* Navigation Header */}
      <View style={styles.navHeader}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.backButton}
        >
          <Svg width={24} height={24} viewBox="0 0 24 24">
            <Path
              d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"
              fill="#402821"
            />
          </Svg>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topSection}>
            {/* Heading */}
            <View style={styles.headingBlock}>
              <Text style={[styles.heading, { fontFamily: fonts.jostBold }]}>
                Where do you want to work?
              </Text>
            </View>

            {/* Cards options list */}
            <View style={styles.optionsBlock}>
              {/* Card 1: In Person */}
              <Pressable
                onPress={() => toggleFormat('in_person')}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selectedFormats.includes('in_person') }}
                accessibilityLabel="Work setting: In Person"
                style={[
                  styles.choiceCard,
                  selectedFormats.includes('in_person') && styles.choiceCardSelected,
                ]}
              >
                <View style={styles.choiceCardContent}>
                  <View style={styles.iconContainer}>
                    {/* Desk/Monitor SVG */}
                    <Svg width={32} height={32} viewBox="0 0 24 24">
                      <Path
                        d="M21 2H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h7l-2 3v1h8v-1l-2-3h7c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 12H3V4h18v10z"
                        fill={selectedFormats.includes('in_person') ? '#FFFFFF' : '#402821'}
                      />
                    </Svg>
                  </View>
                  <Text
                    style={[
                      styles.choiceCardText,
                      { fontFamily: selectedFormats.includes('in_person') ? fonts.cairoBold : fonts.cairoMedium },
                      selectedFormats.includes('in_person') && styles.choiceCardTextSelected,
                    ]}
                  >
                    In Person
                  </Text>
                </View>
              </Pressable>

              {/* Card 2: Hybrid */}
              <Pressable
                onPress={() => toggleFormat('hybrid')}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selectedFormats.includes('hybrid') }}
                accessibilityLabel="Work setting: Hybrid"
                style={[
                  styles.choiceCard,
                  selectedFormats.includes('hybrid') && styles.choiceCardSelected,
                ]}
              >
                <View style={styles.choiceCardContent}>
                  <View style={styles.iconContainer}>
                    {/* Laptop SVG */}
                    <Svg width={32} height={32} viewBox="0 0 24 24">
                      <Path
                        d="M22 18V3H2v15H0v2h24v-2h-2zm-18-2V5h16v11H4z"
                        fill={selectedFormats.includes('hybrid') ? '#FFFFFF' : '#402821'}
                      />
                    </Svg>
                  </View>
                  <Text
                    style={[
                      styles.choiceCardText,
                      { fontFamily: selectedFormats.includes('hybrid') ? fonts.cairoBold : fonts.cairoMedium },
                      selectedFormats.includes('hybrid') && styles.choiceCardTextSelected,
                    ]}
                  >
                    Hybrid
                  </Text>
                </View>
              </Pressable>

              {/* Card 3: Remote */}
              <Pressable
                onPress={() => toggleFormat('remote')}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selectedFormats.includes('remote') }}
                accessibilityLabel="Work setting: Remote"
                style={[
                  styles.choiceCard,
                  selectedFormats.includes('remote') && styles.choiceCardSelected,
                ]}
              >
                <View style={styles.choiceCardContent}>
                  <View style={styles.iconContainer}>
                    {/* House SVG */}
                    <Svg width={32} height={32} viewBox="0 0 24 24">
                      <Path
                        d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8h5z"
                        fill={selectedFormats.includes('remote') ? '#FFFFFF' : '#402821'}
                      />
                    </Svg>
                  </View>
                  <Text
                    style={[
                      styles.choiceCardText,
                      { fontFamily: selectedFormats.includes('remote') ? fonts.cairoBold : fonts.cairoMedium },
                      selectedFormats.includes('remote') && styles.choiceCardTextSelected,
                    ]}
                  >
                    Remote
                  </Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* Button Row pinned at bottom */}
          <View style={styles.buttonRow}>
            <Pressable
              onPress={handleSkip}
              accessibilityRole="button"
              accessibilityLabel="Skip question"
              style={({ pressed }) => [
                styles.skipButton,
                pressed && !reduceMotionEnabled && styles.buttonPressed,
              ]}
            >
              <Text style={[styles.skipButtonText, { fontFamily: fonts.cairoMedium }]}>
                Skip
              </Text>
            </Pressable>

            <Pressable
              onPress={handleContinue}
              accessibilityRole="button"
              accessibilityLabel="Continue to next step"
              style={({ pressed }) => [
                styles.continueButton,
                pressed && !reduceMotionEnabled && styles.buttonPressed,
              ]}
            >
              <Text style={[styles.continueButtonText, { fontFamily: fonts.cairoBold }]}>
                Continue
              </Text>
            </Pressable>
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
  progressHeader: {
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 6,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressStepLabel: {
    fontSize: 12,
    color: '#926E57',
  },
  progressPercentLabel: {
    fontSize: 12,
    color: '#926E57',
  },
  progressTrack: {
    height: 4,
    width: '100%',
    backgroundColor: '#E0D6C2',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#783719', // Primary brand color
  },
  navHeader: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingBottom: 24,
  },
  topSection: {
    flex: 1,
  },
  headingBlock: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 32,
    gap: 8,
  },
  heading: {
    fontSize: 22,
    color: '#402821', // text-primary
    textAlign: 'center',
    lineHeight: 30,
  },
  optionsBlock: {
    gap: 16,
    marginBottom: 40,
  },
  choiceCard: {
    backgroundColor: '#F2F1EE',
    borderWidth: 1,
    borderColor: '#402821',
    borderRadius: 14,
    height: 64,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  choiceCardSelected: {
    backgroundColor: '#783719',
    borderColor: '#783719',
  },
  choiceCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconContainer: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  choiceCardText: {
    fontSize: 14,
    color: '#402821',
  },
  choiceCardTextSelected: {
    color: '#FFFFFF',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
  },
  skipButton: {
    backgroundColor: '#F2F1EE',
    borderWidth: 1,
    borderColor: '#926E57',
    borderRadius: 10,
    height: 52,
    width: '38%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  skipButtonText: {
    fontSize: 14,
    color: '#926E57',
  },
  continueButton: {
    backgroundColor: '#783719',
    borderRadius: 10,
    height: 52,
    width: '58%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  continueButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
