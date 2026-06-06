import { useState, useEffect, useRef } from 'react';
import { Animated, AccessibilityInfo } from 'react-native';

export function useCardExpand() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const expandVal = useRef(new Animated.Value(0)).current;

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

    return () => {
      subscription.remove();
    };
  }, []);

  const expand = (callback?: () => void) => {
    if (isExpanded) return;
    setIsExpanded(true);
    Animated.timing(expandVal, {
      toValue: 1,
      duration: reduceMotionEnabled ? 0 : 300,
      useNativeDriver: false,
    }).start(() => {
      if (callback) callback();
    });
  };

  const collapse = (callback?: () => void) => {
    Animated.timing(expandVal, {
      toValue: 0,
      duration: reduceMotionEnabled ? 0 : 300,
      useNativeDriver: false,
    }).start(() => {
      setIsExpanded(false);
      if (callback) callback();
    });
  };

  return {
    isExpanded,
    expandVal,
    expand,
    collapse,
    reduceMotionEnabled,
  };
}
