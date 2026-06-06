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

const countries = ["Egypt"]; // Hardcoded for now, more to be added later

const cities = [
  "Cairo",
  "Giza",
  "Alexandria",
  "Dakahlia",
  "Red Sea",
  "Beheira",
  "Fayoum",
  "Gharbia",
  "Ismailia",
  "Menofia",
  "Minya",
  "Qalyubia",
  "New Valley",
  "North Sinai",
  "Port Said",
  "Damietta",
  "Suez",
  "Aswan",
  "Assiut",
  "Beni Suef",
  "Sharqia",
  "South Sinai",
  "Kafr El Sheikh",
  "Matruh",
  "Luxor",
  "Qena",
  "Sohag"
];

export default function OnboardingQ5() {
  const router = useRouter();
  const { state, dispatch } = useOnboarding();
  const [selectedCountry, setSelectedCountry] = useState<string | null>(state.country || 'Egypt');
  const [selectedCity, setSelectedCity] = useState<string | null>(state.city);

  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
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
    outputRange: ['66%', '83%'],
  });

  const handleContinue = () => {
    if (!selectedCountry || !selectedCity) return;
    dispatch({
      type: 'SET_LOCATION',
      payload: { country: selectedCountry, city: selectedCity },
    });
    router.push('/onboarding/q6');
  };

  const handleSkip = () => {
    dispatch({
      type: 'SET_LOCATION',
      payload: { country: null, city: null },
    });
    router.push('/onboarding/q6');
  };

  const isContinueDisabled = !selectedCountry || !selectedCity;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />

      {/* Progress Bar Header */}
      <View style={styles.progressHeader}>
        <View style={styles.progressLabelRow}>
          <Text style={[styles.progressStepLabel, { fontFamily: fonts.cairoRegular }]}>
            Step 5 of 6
          </Text>
          <Text style={[styles.progressPercentLabel, { fontFamily: fonts.cairoRegular }]}>
            83%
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
          nestedScrollEnabled={true}
        >
          <View style={styles.topSection}>
            {/* Heading */}
            <View style={styles.headingBlock}>
              <Text style={[styles.heading, { fontFamily: fonts.jostBold }]}>
                Where are you based?
              </Text>
            </View>

            {/* Pickers Stack */}
            <View style={styles.formContainer}>
              
              {/* Dropdown 1: Country */}
              <View style={styles.pickerGroup}>
                <Text style={[styles.pickerLabel, { fontFamily: fonts.cairoMedium }]}>
                  Country
                </Text>

                <Pressable
                  onPress={() => {
                    setCountryDropdownOpen(!countryDropdownOpen);
                    setCityDropdownOpen(false);
                  }}
                  accessibilityRole="combobox"
                  accessibilityState={{ expanded: countryDropdownOpen }}
                  accessibilityLabel="Country picker"
                  style={styles.pickerTrigger}
                >
                  <Text style={[styles.pickerValueText, { fontFamily: fonts.cairoMedium }]}>
                    {selectedCountry || 'Select Country'}
                  </Text>
                  <View style={styles.chevronIcon}>
                    <Svg width={20} height={20} viewBox="0 0 24 24" style={{ transform: [{ rotate: countryDropdownOpen ? '180deg' : '0deg' }] }}>
                      <Path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" fill="#402821" />
                    </Svg>
                  </View>
                </Pressable>

                {countryDropdownOpen && (
                  <View style={styles.dropdownList}>
                    {countries.map((opt) => (
                      <Pressable
                        key={opt}
                        onPress={() => {
                          setSelectedCountry(opt);
                          setCountryDropdownOpen(false);
                        }}
                        style={[
                          styles.dropdownItem,
                          selectedCountry === opt && styles.dropdownItemActive,
                        ]}
                      >
                        <Text style={[styles.dropdownItemText, { fontFamily: fonts.cairoRegular }]}>
                          {opt}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>

              {/* Dropdown 2: City */}
              <View style={styles.pickerGroup}>
                <Text style={[styles.pickerLabel, { fontFamily: fonts.cairoMedium }]}>
                  City
                </Text>

                <Pressable
                  onPress={() => {
                    setCityDropdownOpen(!cityDropdownOpen);
                    setCountryDropdownOpen(false);
                  }}
                  accessibilityRole="combobox"
                  accessibilityState={{ expanded: cityDropdownOpen }}
                  accessibilityLabel="City picker"
                  style={styles.pickerTrigger}
                >
                  <Text style={[styles.pickerValueText, { fontFamily: fonts.cairoMedium }]}>
                    {selectedCity || 'Select City / Governorate'}
                  </Text>
                  <View style={styles.chevronIcon}>
                    <Svg width={20} height={20} viewBox="0 0 24 24" style={{ transform: [{ rotate: cityDropdownOpen ? '180deg' : '0deg' }] }}>
                      <Path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" fill="#402821" />
                    </Svg>
                  </View>
                </Pressable>

                {cityDropdownOpen && (
                  <View style={styles.dropdownList}>
                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled={true}>
                      {cities.map((opt) => (
                        <Pressable
                          key={opt}
                          onPress={() => {
                            setSelectedCity(opt);
                            setCityDropdownOpen(false);
                          }}
                          style={[
                            styles.dropdownItem,
                            selectedCity === opt && styles.dropdownItemActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dropdownItemText,
                              { fontFamily: selectedCity === opt ? fonts.cairoBold : fonts.cairoRegular },
                              selectedCity === opt && styles.dropdownItemTextActive,
                            ]}
                          >
                            {opt}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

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
              disabled={isContinueDisabled}
              accessibilityRole="button"
              accessibilityLabel="Continue to next step"
              style={({ pressed }) => [
                styles.continueButton,
                isContinueDisabled && styles.continueButtonDisabled,
                pressed && !isContinueDisabled && !reduceMotionEnabled && styles.buttonPressed,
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
  formContainer: {
    gap: 16,
    marginBottom: 40,
  },
  pickerGroup: {
    gap: 6,
  },
  pickerLabel: {
    fontSize: 12,
    color: '#402821',
  },
  pickerTrigger: {
    backgroundColor: '#F2F1EE',
    borderWidth: 1,
    borderColor: '#402821',
    borderRadius: 10,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  pickerValueText: {
    fontSize: 14,
    color: '#402821',
  },
  chevronIcon: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: '#402821',
    borderRadius: 10,
    backgroundColor: '#F2F1EE',
    maxHeight: 180,
    marginTop: 4,
    overflow: 'hidden',
  },
  dropdownScroll: {
    paddingVertical: 4,
  },
  dropdownItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  dropdownItemActive: {
    backgroundColor: '#E0D6C2',
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#402821',
  },
  dropdownItemTextActive: {
    color: '#783719',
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
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
