import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Animated,
  Share,
  ScrollView,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { PanGestureHandler, State, PanGestureHandlerStateChangeEvent } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCardExpand } from '../hooks/useCardExpand';

export interface Listing {
  id: string;
  title: string;
  company: string;
  type: string; // 'internship' | 'summer_training' | 'exposure'
  stage: string;
  field: string;
  format: string; // 'in_person' | 'remote' | 'hybrid'
  location: string;
  duration: string;
  tags: string[];
  description: string;
  requirements?: string[];
}

interface SwipeCardProps {
  listing: Listing;
  isTop: boolean;
  indexInStack?: number; // 1 = middle card, 2 = bottom card
  onSwipe: (direction: 'left' | 'right') => void;
  onApplyPress: () => void;
  fontsLoaded: boolean;
  topOffset: number; // Vertical offset of the card stack container from top of screen
}

export default function SwipeCard({
  listing,
  isTop,
  indexInStack = 0,
  onSwipe,
  onApplyPress,
  fontsLoaded,
  topOffset,
}: SwipeCardProps) {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const cardHeight = screenHeight * 0.58;

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [startedInBottomHalf, setStartedInBottomHalf] = useState(false);

  // Animated values / expansion hook
  const pan = useRef(new Animated.ValueXY()).current;
  const {
    isExpanded,
    expandVal,
    expand: expandCard,
    collapse: collapseCard,
    reduceMotionEnabled,
  } = useCardExpand();

  const fonts = {
    jostBold: fontsLoaded ? 'Jost_700Bold' : 'sans-serif-condensed',
    jostMedium: fontsLoaded ? 'Jost_500Medium' : 'sans-serif',
    cairoRegular: fontsLoaded ? 'Cairo_400Regular' : 'sans-serif',
    cairoMedium: fontsLoaded ? 'Cairo_500Medium' : 'sans-serif-medium',
    cairoBold: fontsLoaded ? 'Cairo_700Bold' : 'sans-serif-bold',
  };

  // Fetch bookmarked status from AsyncStorage
  useEffect(() => {
    const checkBookmark = async () => {
      try {
        const saved = await AsyncStorage.getItem('saved_listings');
        const savedList = saved ? JSON.parse(saved) : [];
        setIsBookmarked(savedList.includes(listing.id));
      } catch (e) {
        console.warn('Error reading saved listings', e);
      }
    };
    checkBookmark();
  }, [listing.id]);

  // Handle Bookmarking
  const handleBookmark = async () => {
    try {
      if (!reduceMotionEnabled) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      const saved = await AsyncStorage.getItem('saved_listings');
      let savedList = saved ? JSON.parse(saved) : [];
      if (savedList.includes(listing.id)) {
        savedList = savedList.filter((id: string) => id !== listing.id);
        setIsBookmarked(false);
      } else {
        savedList.push(listing.id);
        setIsBookmarked(true);
      }
      await AsyncStorage.setItem('saved_listings', JSON.stringify(savedList));
    } catch (e) {
      console.warn('Error saving bookmark', e);
    }
  };

  // Handle Sharing
  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this opportunity on Intrn: https://intrn.app/listings/${listing.id}`,
      });
    } catch (error) {
      console.warn('Error sharing listing', error);
    }
  };

  // Swipe Action
  const swipeCard = (direction: 'left' | 'right') => {
    if (!reduceMotionEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    Animated.timing(pan, {
      toValue: { x: direction === 'right' ? screenWidth * 1.5 : -screenWidth * 1.5, y: 0 },
      duration: reduceMotionEnabled ? 0 : 250,
      useNativeDriver: false,
    }).start(() => {
      onSwipe(direction);
    });
  };

  // Expand card
  const handleExpand = () => {
    expandCard();
  };

  // Collapse card
  const handleCollapse = () => {
    collapseCard(() => {
      pan.setValue({ x: 0, y: 0 });
    });
  };

  // Gesture handling
  const onGestureEvent = Animated.event(
    [
      {
        nativeEvent: {
          translationX: pan.x,
          translationY: pan.y,
        },
      },
    ],
    { useNativeDriver: false }
  );

  const onHandlerStateChange = (event: PanGestureHandlerStateChangeEvent) => {
    const { state, translationX, translationY, y } = event.nativeEvent;

    if (state === State.BEGAN) {
      // Determine if touch started in the bottom half of the card
      setStartedInBottomHalf(y > cardHeight / 2);
    }

    if (state === State.END) {
      if (isExpanded) {
        // When expanded, swipe down to collapse
        if (translationY >= 60) {
          handleCollapse();
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      } else {
        // Horizontal swipes
        if (translationX >= 80) {
          swipeCard('right');
        } else if (translationX <= -80) {
          swipeCard('left');
        }
        // Vertical swipe up (starts in bottom half) to expand
        else if (translationY <= -60 && startedInBottomHalf) {
          handleExpand();
        } else {
          // Reset card
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      }
    }
  };

  // Format label helper
  const getFormatLabel = (format: string) => {
    switch (format) {
      case 'in_person':
        return 'In-person';
      case 'remote':
        return 'Remote';
      case 'hybrid':
        return 'Hybrid';
      default:
        return format;
    }
  };

  // Type label helper
  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'internship':
        return 'Internship';
      case 'summer_training':
        return 'Summer Training';
      case 'exposure':
        return 'Exposure Program';
      default:
        return type;
    }
  };

  // Interpolated Styles for card expansion
  const animatedCardStyle = {
    position: (isExpanded ? 'absolute' : 'relative') as any,
    top: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -topOffset],
    }),
    left: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 0],
    }),
    right: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 0],
    }),
    height: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [cardHeight, screenHeight],
    }),
    borderTopLeftRadius: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 0],
    }),
    borderTopRightRadius: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 0],
    }),
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    width: isExpanded ? screenWidth : screenWidth - 40,
    zIndex: isExpanded ? 100 : 10,
  };

  // Apply gestures only to top interactive card
  const cardTransform = isTop && !isExpanded
    ? {
        transform: [
          { translateX: pan.x },
          { translateY: pan.y },
          {
            rotate: pan.x.interpolate({
              inputRange: [-200, 0, 200],
              outputRange: ['-10deg', '0deg', '10deg'],
            }),
          },
        ],
      }
    : {};

  const backgroundCardStyle = !isTop
    ? {
        position: 'absolute' as any,
        top: indexInStack * 8,
        left: 20,
        right: 20,
        height: cardHeight,
        transform: [{ scale: indexInStack === 1 ? 0.96 : 0.92 }],
        borderRadius: 20,
        zIndex: 10 - indexInStack,
      }
    : {};

  const handleApplyPress = async () => {
    if (!reduceMotionEnabled) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onApplyPress();
  };

  const cardContent = (
    <Animated.View
      style={[
        styles.card,
        isTop ? animatedCardStyle : backgroundCardStyle,
        cardTransform,
      ]}
    >
      {isExpanded ? (
        // Expanded State (Scrollable content)
        <View style={styles.expandedContainer}>
          {/* Header Controls */}
          <View style={styles.expandedHeaderRow}>
            <Pressable
              onPress={handleCollapse}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.backButton}
            >
              <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
            </Pressable>
            
            {/* Small drag handle indicator */}
            <View style={styles.dragHandle} />
            
            {/* Spacer to balance back button */}
            <View style={{ width: 28 }} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.expandedScrollContent}
          >
            {/* Logo and Job Title Header */}
            <View style={styles.headerSection}>
              <View style={styles.logoContainer}>
                <Text style={[styles.logoPlaceholderText, { fontFamily: fonts.jostBold }]}>
                  {listing.company.charAt(0)}
                </Text>
              </View>
              <View style={styles.headerText}>
                <Text style={[styles.jobTitle, { fontFamily: fonts.jostBold }]}>
                  {listing.title}
                </Text>
                <Text style={[styles.companyName, { fontFamily: fonts.cairoMedium }]}>
                  {listing.company}
                </Text>
              </View>
            </View>

            {/* Opportunity Section */}
            <View style={styles.detailSection}>
              <Text style={[styles.sectionHeading, { fontFamily: fonts.cairoBold }]}>
                About this opportunity:
              </Text>
              <Text style={[styles.fullDescription, { fontFamily: fonts.cairoRegular }]}>
                {listing.description}
              </Text>
            </View>

            {/* Requirements Section */}
            {listing.requirements && listing.requirements.length > 0 && (
              <View style={styles.detailSection}>
                <Text style={[styles.sectionHeading, { fontFamily: fonts.cairoBold }]}>
                  Requirements:
                </Text>
                {listing.requirements.map((req, i) => (
                  <View key={i} style={styles.requirementRow}>
                    <Text style={styles.bullet}>•</Text>
                    <Text style={[styles.requirementText, { fontFamily: fonts.cairoRegular }]}>
                      {req}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Metadata tags */}
            <View style={styles.metaRow}>
              <Text style={[styles.metaText, { fontFamily: fonts.cairoRegular }]}>
                {listing.location}   ●   {listing.duration}   ●   {getFormatLabel(listing.format)}
              </Text>
            </View>
            
            {/* Spacer for bottom pinned apply button */}
            <View style={{ height: 100 }} />
          </ScrollView>

          {/* Pinned Apply Button */}
          <View style={styles.applyButtonContainer}>
            <Pressable
              onPress={handleApplyPress}
              accessibilityRole="button"
              accessibilityLabel="Apply now"
              style={styles.applyButton}
            >
              <Text style={[styles.applyButtonText, { fontFamily: fonts.jostBold }]}>
                Apply Now
              </Text>
            </Pressable>
          </View>
        </View>
      ) : (
        // Front Face State (Default compact card view)
        <Pressable
          onPress={() => isTop && handleExpand()}
          disabled={!isTop}
          style={styles.frontFaceContainer}
        >
          {/* Top Section */}
          <View style={styles.headerSection}>
            <View style={styles.logoContainer}>
              <Text style={[styles.logoPlaceholderText, { fontFamily: fonts.jostBold }]}>
                {listing.company.charAt(0)}
              </Text>
            </View>
            <View style={styles.headerText}>
              <Text style={[styles.jobTitle, { fontFamily: fonts.jostBold }]} numberOfLines={2}>
                {listing.title}
              </Text>
              <Text style={[styles.companyName, { fontFamily: fonts.cairoMedium }]}>
                {listing.company}
              </Text>
            </View>
          </View>

          {/* Middle Section */}
          <View style={styles.middleSection}>
            <View style={styles.tagsRow}>
              {listing.tags.slice(0, 3).map((tag) => (
                <View key={tag} style={styles.tagChip}>
                  <Text style={[styles.tagText, { fontFamily: fonts.cairoBold }]}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.typeBanner}>
              <Text style={[styles.typeBannerText, { fontFamily: fonts.cairoBold }]}>
                {getTypeLabel(listing.type)}
              </Text>
            </View>
          </View>

          {/* Lower Description Section */}
          <View style={styles.descriptionSection}>
            <Text style={[styles.descLabel, { fontFamily: fonts.cairoBold }]}>
              Opportunity Description:
            </Text>
            <Text style={[styles.descBody, { fontFamily: fonts.cairoRegular }]} numberOfLines={2}>
              {listing.description}
            </Text>
          </View>

          {/* Bottom Row */}
          <View style={styles.bottomSection}>
            <View style={styles.metaRowCompact}>
              <Text style={[styles.metaTextCompact, { fontFamily: fonts.cairoRegular }]} numberOfLines={1}>
                {listing.location}  ●  {listing.duration}  ●  {getFormatLabel(listing.format)}
              </Text>
            </View>

            {/* Action Buttons: Bookmark and Share */}
            {isTop && (
              <View style={styles.actionButtonsRow}>
                <Pressable
                  onPress={handleBookmark}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Save listing"
                  style={styles.iconActionButton}
                >
                  <Ionicons
                    name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                    size={22}
                    color="#FFFFFF"
                  />
                </Pressable>

                <Pressable
                  onPress={handleShare}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Share listing"
                  style={styles.iconActionButton}
                >
                  <Ionicons name="share-social-outline" size={22} color="#FFFFFF" />
                </Pressable>
              </View>
            )}
          </View>
        </Pressable>
      )}

      {/* Darkened overlay for background cards */}
      {!isTop && (
        <View style={styles.darkOverlay} pointerEvents="none" />
      )}
    </Animated.View>
  );

  // Apply Pan Gesture Handler only for top card
  if (isTop) {
    return (
      <PanGestureHandler
        onGestureEvent={onGestureEvent}
        onHandlerStateChange={onHandlerStateChange}
      >
        {cardContent}
      </PanGestureHandler>
    );
  }

  return cardContent;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#783719', // primary brand color
    overflow: 'hidden',
  },
  frontFaceContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  expandedContainer: {
    flex: 1,
    backgroundColor: '#783719',
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#402821', // text-primary
    opacity: 0.15,
  },
  headerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#F2F1EE', // background
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoPlaceholderText: {
    fontSize: 20,
    color: '#783719', // primary
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  jobTitle: {
    fontSize: 20, // Jost 700 Bold 20px
    color: '#FFFFFF',
  },
  companyName: {
    fontSize: 14, // Cairo 500 Medium 14px
    color: '#926E57', // decorative color
  },
  middleSection: {
    marginTop: 16,
    gap: 12,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)', // white 15% opacity
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 11, // Cairo 700 Bold 11px
    color: '#FFFFFF',
  },
  typeBanner: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // white 20% opacity
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  typeBannerText: {
    fontSize: 12, // Cairo 700 Bold 12px
    color: '#FFFFFF',
  },
  descriptionSection: {
    marginTop: 16,
    gap: 4,
  },
  descLabel: {
    fontSize: 13, // Cairo 700 Bold 13px
    color: '#FFFFFF',
  },
  descBody: {
    fontSize: 14, // Cairo 400 Regular 14px
    lineHeight: 20,
    color: '#FFFFFF',
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  metaRowCompact: {
    flex: 1,
    marginRight: 12,
  },
  metaTextCompact: {
    fontSize: 13, // Cairo 400 Regular 13px
    color: 'rgba(255, 255, 255, 0.8)', // white 80% opacity
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconActionButton: {
    width: 44, // Minimum 44x44px touch target
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  expandedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 44 : 20,
    height: Platform.OS === 'ios' ? 88 : 64,
  },
  backButton: {
    width: 44, // 44x44px hit target
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)', // white 30% opacity
  },
  expandedScrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  detailSection: {
    marginTop: 24,
    gap: 8,
  },
  sectionHeading: {
    fontSize: 14, // Cairo 700 Bold 14px
    color: '#FFFFFF',
  },
  fullDescription: {
    fontSize: 14, // Cairo 400 Regular 14px
    lineHeight: 22,
    color: '#FFFFFF',
  },
  requirementRow: {
    flexDirection: 'row',
    gap: 8,
    paddingRight: 16,
  },
  bullet: {
    fontSize: 14,
    color: '#FFFFFF',
    marginTop: -2,
  },
  requirementText: {
    fontSize: 14, // Cairo 400 Regular 14px
    lineHeight: 22,
    color: '#FFFFFF',
    flex: 1,
  },
  metaRow: {
    marginTop: 24,
    alignItems: 'flex-start',
  },
  metaText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  applyButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#783719', // solid background behind button
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    paddingTop: 12,
  },
  applyButton: {
    backgroundColor: '#FFFFFF',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 13, // Jost 700 Bold 13px
    color: '#783719', // primary brand color
  },
});
