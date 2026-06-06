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
  FlatList,
  ActivityIndicator,
  AccessibilityInfo,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { useFonts, Jost_700Bold, Jost_500Medium } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';
import * as SecureStore from 'expo-secure-store';
import { useOnboarding } from '../../stores/onboardingStore';
import { authUpdateProfile } from '../../services/api';

const years = [2025, 2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035];
const listData = [null, null, ...years, null, null]; // Spacers at top/bottom to center items

const ITEM_HEIGHT = 50;

export default function OnboardingQ6() {
  const router = useRouter();
  const { state } = useOnboarding();

  const initialYear = new Date().getFullYear();
  const defaultYear = (initialYear >= 2025 && initialYear <= 2035) ? initialYear : 2026;
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);

  const flatListRef = useRef<FlatList>(null);
  const initialScrollDone = useRef(false);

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
    outputRange: ['83%', '100%'],
  });

  const handleScroll = (event: any) => {
    const yOffset = event.nativeEvent.contentOffset.y;
    const index = Math.round(yOffset / ITEM_HEIGHT);
    if (index >= 0 && index < years.length) {
      const year = years[index];
      if (year !== selectedYear) {
        setSelectedYear(year);
      }
    }
  };

  const scrollInitial = () => {
    if (initialScrollDone.current) return;
    const initialIndex = years.indexOf(defaultYear);
    if (initialIndex !== -1 && flatListRef.current) {
      initialScrollDone.current = true;
      setTimeout(() => {
        flatListRef.current?.scrollToOffset({
          offset: initialIndex * ITEM_HEIGHT,
          animated: false,
        });
      }, 50);
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    setSubmitError('');
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (!token) {
        await SecureStore.deleteItemAsync('auth_token');
        router.replace('/auth/login');
        return;
      }

      // Format profile payload fields
      const preferredFormat = state.preferred_formats.length > 0 
        ? state.preferred_formats[0] 
        : 'hybrid';

      const field = state.academic_level === 'university' ? state.field : null;
      const interests = state.academic_level === 'high_school' ? state.interests : [];

      const profilePayload = {
        academic_level: state.academic_level,
        interests: interests,
        hobbies: state.hobbies,
        preferred_format: preferredFormat,
        graduation_year: selectedYear,
        country: state.country,
        city: state.city,
        field: field,
      };

      await authUpdateProfile(token, profilePayload);

      // Successfully saved profile, navigate to Maindiscover feed tab
      router.replace('/(tabs)');
    } catch (err: any) {
      if (err.response) {
        if (err.response.status === 401) {
          // Invalidate cached credentials and send to Login
          await SecureStore.deleteItemAsync('auth_token');
          router.replace('/auth/login');
        } else {
          setSubmitError('Something went wrong. Please try again.');
        }
      } else {
        setSubmitError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderYearItem = (item: number | null) => {
    if (item === null) {
      return <View style={{ height: ITEM_HEIGHT }} />;
    }

    const isSelected = item === selectedYear;
    const distance = Math.abs(item - selectedYear);
    
    // Opacity progress fading rules
    let opacity = 0.05;
    if (distance === 0) opacity = 1.0;
    else if (distance === 1) opacity = 0.3;
    else if (distance === 2) opacity = 0.15;

    return (
      <View style={styles.yearItem}>
        <Text
          style={[
            styles.yearText,
            {
              fontFamily: isSelected ? fonts.jostBold : fonts.jostMedium,
              opacity: opacity,
            }
          ]}
        >
          {item}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />

      {/* Progress Bar Header */}
      <View style={styles.progressHeader}>
        <View style={styles.progressLabelRow}>
          <Text style={[styles.progressStepLabel, { fontFamily: fonts.cairoRegular }]}>
            Step 6 of 6
          </Text>
          <Text style={[styles.progressPercentLabel, { fontFamily: fonts.cairoRegular }]}>
            100%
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
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={[styles.backButton, loading && styles.backButtonDisabled]}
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
        <View style={styles.content}>
          <View style={styles.topSection}>
            {/* Heading */}
            <View style={styles.headingBlock}>
              <Text style={[styles.heading, { fontFamily: fonts.jostBold }]}>
                When do you graduate?
              </Text>
            </View>

            {/* Scroll Wheel Drum Roll Year Picker */}
            <View style={styles.pickerWrapper}>
              <View style={styles.pickerViewport}>
                {/* Thin horizontal dividers above/below selected center item */}
                <View style={styles.dividerLineTop} />
                <View style={styles.dividerLineBottom} />

                <FlatList
                  ref={flatListRef}
                  data={listData}
                  keyExtractor={(_, index) => index.toString()}
                  renderItem={({ item }) => renderYearItem(item)}
                  showsVerticalScrollIndicator={false}
                  snapToInterval={ITEM_HEIGHT}
                  snapToAlignment="center"
                  decelerationRate="fast"
                  onScroll={handleScroll}
                  scrollEventThrottle={16}
                  onLayout={scrollInitial}
                  style={styles.flatList}
                  getItemLayout={(_, index) => ({
                    length: ITEM_HEIGHT,
                    offset: ITEM_HEIGHT * index,
                    index,
                  })}
                />
              </View>
            </View>
          </View>

          {/* Button Row pinned at bottom (Relabeled CTA, no skip) */}
          <View style={styles.bottomBlock}>
            {submitError ? (
              <Text style={[styles.submitErrorText, { fontFamily: fonts.cairoRegular }]}>
                {submitError}
              </Text>
            ) : null}

            <Pressable
              onPress={handleFinalSubmit}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Show me what's out there"
              style={({ pressed }) => [
                styles.submitButton,
                loading && styles.submitButtonDisabled,
                pressed && !loading && !reduceMotionEnabled && styles.buttonPressed,
              ]}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={[styles.submitButtonText, { fontFamily: fonts.cairoBold }]}>
                  Show me what's out there
                </Text>
              )}
            </Pressable>
          </View>
        </View>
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
  backButtonDisabled: {
    opacity: 0.4,
  },
  keyboardAvoid: {
    flex: 1,
  },
  content: {
    flex: 1,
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
  },
  heading: {
    fontSize: 22,
    color: '#402821', // text-primary
    textAlign: 'center',
    lineHeight: 30,
  },
  pickerWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  pickerViewport: {
    height: 250,
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  flatList: {
    flex: 1,
  },
  yearItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yearText: {
    fontSize: 24,
    color: '#402821',
  },
  dividerLineTop: {
    position: 'absolute',
    top: 100,
    left: '20%',
    width: '60%',
    height: 1,
    backgroundColor: '#926E57',
    zIndex: 10,
  },
  dividerLineBottom: {
    position: 'absolute',
    top: 150,
    left: '20%',
    width: '60%',
    height: 1,
    backgroundColor: '#926E57',
    zIndex: 10,
  },
  bottomBlock: {
    marginTop: 24,
    gap: 12,
  },
  submitErrorText: {
    fontSize: 13,
    color: '#C0392B',
    textAlign: 'center',
  },
  submitButton: {
    backgroundColor: '#783719',
    borderRadius: 10,
    height: 52,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  buttonPressed: {
    opacity: 0.85,
  },
});
