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

const options = [
  "Software",
  "Business & Finance",
  "Medicine & Healthcare",
  "Engineering",
  "Dentistry",
  "Pharmacy",
  "Fashion Design",
  "Arts",
  "Languages",
  "Media & Content",
  "Law & Politics",
  "Teaching & Education",
  "Science & Research",
  "Biotechnology",
  "Architecture",
  "Sports & Fitness",
  "Not Sure Yet"
];

export default function OnboardingQ2Highschool() {
  const router = useRouter();
  const { state, dispatch } = useOnboarding();
  const [selectedInterests, setSelectedInterests] = useState<string[]>(state.interests);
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
    outputRange: ['16%', '33%'],
  });

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((item) => item !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleContinue = () => {
    dispatch({ type: 'SET_INTERESTS', payload: selectedInterests });
    router.push('/onboarding/q3');
  };

  const handleSkip = () => {
    dispatch({ type: 'SET_INTERESTS', payload: [] });
    router.push('/onboarding/q3');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />

      {/* Progress Bar Header */}
      <View style={styles.progressHeader}>
        <View style={styles.progressLabelRow}>
          <Text style={[styles.progressStepLabel, { fontFamily: fonts.cairoRegular }]}>
            Step 2 of 6
          </Text>
          <Text style={[styles.progressPercentLabel, { fontFamily: fonts.cairoRegular }]}>
            33%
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
                What do you see yourself doing one day?
              </Text>
              <Text style={[styles.subheading, { fontFamily: fonts.cairoRegular }]}>
                No pressure, just a gut feeling is enough.
              </Text>
            </View>

            {/* Pill Selection Grid */}
            <View style={styles.pillsGrid}>
              {options.map((opt) => {
                const isSelected = selectedInterests.includes(opt);
                return (
                  <Pressable
                    key={opt}
                    onPress={() => toggleInterest(opt)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={`Interest: ${opt}`}
                    style={[
                      styles.pill,
                      isSelected && styles.pillSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        { fontFamily: isSelected ? fonts.cairoBold : fonts.cairoMedium },
                        isSelected && styles.pillTextSelected,
                      ]}
                    >
                      {opt}
                    </Text>
                  </Pressable>
                );
              })}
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
  subheading: {
    fontSize: 14,
    color: '#926E57',
    textAlign: 'center',
  },
  pillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 40,
  },
  pill: {
    backgroundColor: '#F2F1EE',
    borderWidth: 1,
    borderColor: '#402821',
    borderRadius: 999, // Pill shape
    height: 44, // Ensures 44px min touch target height
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pillSelected: {
    backgroundColor: '#783719',
    borderColor: '#783719',
  },
  pillText: {
    fontSize: 14,
    color: '#402821',
  },
  pillTextSelected: {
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
