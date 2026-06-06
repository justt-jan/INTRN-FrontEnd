import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Pressable,
  useWindowDimensions,
  Platform,
  Animated,
  Easing,
  AccessibilityInfo,
} from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Jost_700Bold, Jost_500Medium } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';
import * as SecureStore from 'expo-secure-store';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { getMe, getFeed, getListings, recordSwipe, getShortlist, UserProfile } from '../../services/api';

const MIN_SWIPES_FOR_EARLY_MATCH = 8; // tune without touching logic
import FilterPills from '../../components/FilterPills';
import SwipeCard, { Listing } from '../../components/SwipeCard';
import ApplyModal from '../../components/ApplyModal';
import ProfileDrawer from '../../components/ProfileDrawer';

export default function DiscoverScreen() {
  const router = useRouter();
  const { height: screenHeight } = useWindowDimensions();

  // Typography load
  const [fontsLoaded] = useFonts({
    Jost_700Bold,
    Jost_500Medium,
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_700Bold,
  });

  // Screen States
  const [user, setUser] = useState<UserProfile | null>(null);
  const [queue, setQueue] = useState<Listing[]>([]);
  const [activeField, setActiveField] = useState<string>(''); // Default: Picked For You
  const [page, setPage] = useState<number>(1);
  
  // Progress Bar & Early Match States
  const [swipeCount, setSwipeCount] = useState<number>(0);
  const [totalCards, setTotalCards] = useState<number>(0);
  const [trackWidth, setTrackWidth] = useState<number>(0);
  const [inlineMessage, setInlineMessage] = useState<string | null>(null);
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState<boolean>(false);

  // Animated values and timeout references
  const progressWidthAnim = useRef(new Animated.Value(0)).current;
  const earlyMatchOpacity = useRef(new Animated.Value(0)).current;
  const messageTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Loading & Error States
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  
  // Modal / Drawer States
  const [drawerVisible, setDrawerVisible] = useState<boolean>(false);
  const [applyModalVisible, setApplyModalVisible] = useState<boolean>(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Pagination locking ref
  const fetchingNextPage = useRef<boolean>(false);

  const fonts = {
    jostBold: fontsLoaded ? 'Jost_700Bold' : 'sans-serif-condensed',
    cairoRegular: fontsLoaded ? 'Cairo_400Regular' : 'sans-serif',
    cairoMedium: fontsLoaded ? 'Cairo_500Medium' : 'sans-serif-medium',
  };

  // Fetch User Profile on mount
  const fetchProfile = async () => {
    try {
      const response = await getMe();
      setUser(response.data);
    } catch (err: any) {
      console.warn('Failed to fetch user profile:', err);
      if (err.response && err.response.status === 401) {
        // Token invalid, clear and redirect to login
        await SecureStore.deleteItemAsync('auth_token');
        router.replace('/auth/login');
      }
    }
  };

  // Fetch Feed/Listings
  const fetchPage = async (field: string, targetPage: number, append: boolean) => {
    if (targetPage === 1) {
      setLoading(true);
      setError(false);
    }
    try {
      let response;
      if (field === '') {
        response = await getFeed(targetPage);
      } else {
        response = await getListings(field, targetPage);
      }
      
      const responseData = response.data;
      const data = Array.isArray(responseData) ? responseData : (responseData?.data || []);
      const meta = responseData?.meta || (responseData as any)?.meta;

      // Set totalCards on the first successful API response for the current filter session
      if (meta && typeof meta.total === 'number') {
        setTotalCards((prev) => (prev === 0 ? meta.total : prev));
      } else {
        setTotalCards((prev) => (prev === 0 ? data.length : prev));
      }

      setQueue((prevQueue) => {
        return append ? [...prevQueue, ...data] : data;
      });
      setPage(targetPage);
    } catch (err) {
      console.error('Failed to fetch opportunities:', err);
      if (targetPage === 1) {
        setError(true);
      }
    } finally {
      if (targetPage === 1) {
        setLoading(false);
      }
    }
  };

  // Initialize
  useEffect(() => {
    fetchProfile();
    fetchPage('', 1, false);
  }, []);

  // Accessibility prefers-reduced-motion listener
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

  // Progress Bar width animation
  useEffect(() => {
    const targetWidth = totalCards > 0 ? Math.min(swipeCount / totalCards, 1) * trackWidth : 0;
    if (reduceMotionEnabled) {
      progressWidthAnim.setValue(targetWidth);
    } else {
      Animated.timing(progressWidthAnim, {
        toValue: targetWidth,
        duration: 300,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }).start();
    }
  }, [swipeCount, totalCards, trackWidth, reduceMotionEnabled]);

  // Early Match button opacity animation
  useEffect(() => {
    const isThresholdMet = swipeCount >= MIN_SWIPES_FOR_EARLY_MATCH;
    const targetOpacity = isThresholdMet ? 1 : 0;
    if (reduceMotionEnabled) {
      earlyMatchOpacity.setValue(targetOpacity);
    } else {
      Animated.timing(earlyMatchOpacity, {
        toValue: targetOpacity,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [swipeCount, reduceMotionEnabled]);

  // Clean up message timer on unmount
  useEffect(() => {
    return () => {
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, []);

  // Time-aware greeting formatter
  const getGreetingMessage = (firstName?: string | null) => {
    const hour = new Date().getHours();
    let salutation = '';

    if (hour >= 5 && hour < 12) {
      salutation = 'Good Morning';
    } else if (hour >= 12 && hour < 18) {
      salutation = 'Good Afternoon';
    } else if (hour >= 18 && hour < 22) {
      salutation = 'Good Evening';
    } else {
      salutation = 'Good Night';
    }

    if (firstName && firstName.trim()) {
      return `${salutation}, ${firstName.trim()}!`;
    }
    return `${salutation}!`;
  };

  // Filter Pill handler
  const handleSelectField = (field: string) => {
    setActiveField(field);
    setQueue([]);
    setPage(1);
    setSwipeCount(0);
    setTotalCards(0);
    fetchPage(field, 1, false);
  };

  // Prefetching Page + 1
  const prefetchNextPage = async () => {
    if (fetchingNextPage.current) return;
    fetchingNextPage.current = true;
    const nextPage = page + 1;
    try {
      let response;
      if (activeField === '') {
        response = await getFeed(nextPage);
      } else {
        response = await getListings(activeField, nextPage);
      }
      const data = response.data || [];
      if (data.length > 0) {
        setQueue((prev) => [...prev, ...data]);
        setPage(nextPage);
      }
    } catch (err) {
      console.warn('Silent pre-fetch failed for page:', nextPage, err);
    } finally {
      fetchingNextPage.current = false;
    }
  };

  // Swipe gesture completed
  const handleSwipe = (direction: 'left' | 'right') => {
    const swipedListing = queue[0];
    if (!swipedListing) return;

    // Call API (silent fail)
    recordSwipe(swipedListing.id, direction).catch((err) => {
      console.warn('Failed to record swipe in backend:', err);
    });
    setSwipeCount((c) => c + 1);

    // Remove the card from front of queue
    setQueue((prevQueue) => {
      const nextQueue = prevQueue.slice(1);
      // Pre-fetch next page if queue dropped to 3 or fewer
      if (nextQueue.length <= 3) {
        prefetchNextPage();
      }
      return nextQueue;
    });
  };

  const handleApplyPress = (listing: Listing) => {
    setSelectedListing(listing);
    setApplyModalVisible(true);
  };

  const handleEarlyMatchPress = async () => {
    try {
      const response = await getShortlist();
      const shortlistData = response.data;
      const hasResults = shortlistData && (Array.isArray(shortlistData) ? shortlistData.length > 0 : Object.keys(shortlistData).length > 0);
      if (hasResults) {
        router.push({
          pathname: '/match',
          params: { shortlist: JSON.stringify(shortlistData) }
        });
      } else {
        showFeedbackMessage('Nothing ready yet — keep swiping.');
      }
    } catch (err) {
      showFeedbackMessage('Nothing ready yet — keep swiping.');
    }
  };

  const showFeedbackMessage = (msg: string) => {
    setInlineMessage(msg);
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
    messageTimeoutRef.current = setTimeout(() => {
      setInlineMessage(null);
    }, 3000);
  };

  const handleRetry = () => {
    setError(false);
    fetchPage(activeField, 1, false);
  };

  const handleResetFilters = () => {
    handleSelectField('');
  };

  const handleLogoutStateClear = () => {
    setUser(null);
  };

  // Approximate top offset of stack from top edge
  const stackTopOffset = Platform.OS === 'ios' ? 190 : 160;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />

        {/* 1. Top Bar */}
        <View style={styles.topBar}>
          {/* Left: Full Suitcase Logo + overlayed text */}
          <View style={styles.logoContainer}>
            <Svg width={44} height={33} viewBox="0 0 160 120" accessibilityLabel="Intrn Suitcase Logo">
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
            <View style={styles.logoTextOverlay}>
              <Text style={[styles.logoText, { fontFamily: fonts.jostBold }]}>
                INTRN
              </Text>
            </View>
          </View>

          {/* Right: Circle Avatar */}
          <Pressable
            onPress={() => setDrawerVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            style={styles.avatarButton}
          >
            <Text style={[styles.avatarInitial, { fontFamily: fonts.jostBold }]}>
              {user ? (user.first_name || user.email).charAt(0).toUpperCase() : '?'}
            </Text>
          </Pressable>
        </View>

        {/* 2. Greeting */}
        <View style={styles.greetingContainer}>
          <Text style={[styles.greetingText, { fontFamily: fonts.jostBold }]}>
            {getGreetingMessage(user?.first_name)}
          </Text>
        </View>

        {/* 3. Filter Pill Bar */}
        <FilterPills
          activeField={activeField}
          onSelectField={handleSelectField}
          fontsLoaded={fontsLoaded}
        />

        {/* Progress Bar */}
        {totalCards > 0 ? (
          <View
            style={styles.progressBarTrack}
            onLayout={(event) => {
              const { width } = event.nativeEvent.layout;
              setTrackWidth(width);
            }}
          >
            <Animated.View style={[styles.progressBarFill, { width: progressWidthAnim }]} />
          </View>
        ) : null}

        {/* 4. Main Stack Area */}
        <View style={styles.stackArea}>
          {loading && queue.length === 0 ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color="#783719" />
            </View>
          ) : error && queue.length === 0 ? (
            // Error Retry view
            <View style={styles.centerBox}>
              <Ionicons name="alert-circle-outline" size={48} color="#926E57" style={{ marginBottom: 12 }} />
              <Text style={[styles.errorMsgText, { fontFamily: fonts.cairoMedium }]}>
                Something went wrong. Tap to retry.
              </Text>
              <Pressable
                onPress={handleRetry}
                accessibilityRole="button"
                accessibilityLabel="Retry loading"
                style={styles.retryButton}
              >
                <Text style={[styles.retryText, { fontFamily: fonts.jostBold }]}>
                  Retry
                </Text>
              </Pressable>
            </View>
          ) : queue.length === 0 ? (
            // Empty State
            <View style={styles.centerBox}>
              <View style={styles.emptyIconContainer}>
                <Ionicons name="albums-outline" size={36} color="#926E57" />
              </View>
              <Text style={[styles.emptyTitle, { fontFamily: fonts.jostBold }]}>
                You've seen it all for now.
              </Text>
              <Text style={[styles.emptyBody, { fontFamily: fonts.cairoRegular }]}>
                Check back soon — new opportunities are added regularly.
              </Text>
              <Pressable
                onPress={handleResetFilters}
                accessibilityRole="button"
                accessibilityLabel="Reset filters"
                style={styles.resetButton}
              >
                <Text style={[styles.resetText, { fontFamily: fonts.jostBold }]}>
                  Reset filters
                </Text>
              </Pressable>
            </View>
          ) : (
            // Card Stack Rendering
            <View style={styles.stackContainer}>
              {queue.slice(0, 3).reverse().map((listing, i, arr) => {
                const queueIndex = queue.indexOf(listing);
                const isTop = queueIndex === 0;
                return (
                  <SwipeCard
                    key={listing.id}
                    listing={listing}
                    isTop={isTop}
                    indexInStack={queueIndex}
                    onSwipe={handleSwipe}
                    onApplyPress={() => handleApplyPress(listing)}
                    fontsLoaded={fontsLoaded}
                    topOffset={stackTopOffset}
                  />
                );
              })}
            </View>
          )}
        </View>

        {/* Early Match Button */}
        <Animated.View
          pointerEvents={swipeCount >= MIN_SWIPES_FOR_EARLY_MATCH ? 'auto' : 'none'}
          style={[styles.earlyMatchContainer, { opacity: earlyMatchOpacity }]}
        >
          <Pressable
            onPress={handleEarlyMatchPress}
            accessibilityRole="button"
            accessibilityLabel="See what we've found so far"
            style={styles.earlyMatchButton}
          >
            <View style={styles.earlyMatchButtonContent}>
              <Text style={[styles.earlyMatchText, { fontFamily: fonts.cairoMedium }]}>
                See what we've found so far
              </Text>
              <Ionicons name="chevron-forward" size={14} color="#926E57" style={styles.chevronIcon} />
            </View>
          </Pressable>
          {inlineMessage ? (
            <Text style={[styles.inlineMessageText, { fontFamily: fonts.cairoRegular }]}>
              {inlineMessage}
            </Text>
          ) : null}
        </Animated.View>

        {/* Profile Drawer */}
        <ProfileDrawer
          visible={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          user={user}
          fontsLoaded={fontsLoaded}
          onLogoutStateClear={handleLogoutStateClear}
        />

        {/* Apply Confirmation Modal */}
        {selectedListing && (
          <ApplyModal
            visible={applyModalVisible}
            onClose={() => {
              setApplyModalVisible(false);
              setSelectedListing(null);
            }}
            listingId={selectedListing.id}
            companyName={selectedListing.company}
            fontsLoaded={fontsLoaded}
          />
        )}
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1EE', // background
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  logoContainer: {
    position: 'relative',
    width: 44,
    height: 33,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoTextOverlay: {
    position: 'absolute',
    top: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 7.2,
    color: '#F2F1EE',
    letterSpacing: 0.5,
  },
  avatarButton: {
    width: 40,
    height: 40, // 40x40px avatar button
    borderRadius: 20,
    backgroundColor: '#926E57', // decorative
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 16,
    color: '#F2F1EE', // contrast text
  },
  greetingContainer: {
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 8,
  },
  greetingText: {
    fontSize: 22, // Jost 700 Bold 22px
    color: '#402821', // text-primary
    lineHeight: 28,
  },
  stackArea: {
    flex: 1,
    position: 'relative',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorMsgText: {
    fontSize: 15,
    color: '#402821',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#783719',
    borderRadius: 10,
    paddingHorizontal: 24,
    height: 44, // Ensures 44px min touch target
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 13,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: 'rgba(146, 110, 87, 0.2)', // decorative 20% opacity
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18, // Jost 700 Bold 18px
    lineHeight: 23,
    color: '#402821',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 15, // Cairo 400 Regular 15px
    lineHeight: 22,
    color: '#402821',
    textAlign: 'center',
    marginBottom: 24,
  },
  resetButton: {
    backgroundColor: '#783719', // primary
    borderRadius: 999,
    paddingHorizontal: 24,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetText: {
    color: '#FFFFFF',
    fontSize: 13, // Jost 700 Bold 13px
  },
  stackContainer: {
    flex: 1,
    position: 'relative',
    marginTop: 12,
  },
  progressBarTrack: {
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(146, 110, 87, 0.2)',
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: 4,
    borderRadius: 999,
    backgroundColor: '#783719',
  },
  earlyMatchContainer: {
    marginTop: 12,
    marginBottom: 16,
    alignItems: 'center',
    width: '100%',
  },
  earlyMatchButton: {
    height: 44,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
  },
  earlyMatchButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  earlyMatchText: {
    fontSize: 13,
    color: '#926E57',
  },
  chevronIcon: {
    marginStart: 4,
  },
  inlineMessageText: {
    fontSize: 12,
    color: '#926E57',
    textAlign: 'center',
    marginTop: 4,
  },
});
