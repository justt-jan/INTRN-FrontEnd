import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Pressable,
  Animated,
  useWindowDimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Jost_700Bold } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';

import { getShortlist, getMe, UserProfile } from '../../services/api';
import ProfileDrawer from '../../components/ProfileDrawer';
import ApplyModal from '../../components/ApplyModal';
import { useCardExpand } from '../../hooks/useCardExpand';

interface Listing {
  id: string;
  title: string;
  company: string;
  type: string;
  field: string;
  format: string;
  location: string;
  duration: string;
  tags: string[];
  description: string;
  requirements?: string[];
}

export default function MatchesScreen() {
  const router = useRouter();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Load custom typography
  const [fontsLoaded] = useFonts({
    Jost_700Bold,
    Cairo_400Regular,
    Cairo_500Medium,
    Cairo_700Bold,
  });

  const fonts = {
    jostBold: fontsLoaded ? 'Jost_700Bold' : 'sans-serif-condensed',
    cairoRegular: fontsLoaded ? 'Cairo_400Regular' : 'sans-serif',
    cairoMedium: fontsLoaded ? 'Cairo_500Medium' : 'sans-serif-medium',
    cairoBold: fontsLoaded ? 'Cairo_700Bold' : 'sans-serif-bold',
  };

  // Screen States
  const [user, setUser] = useState<UserProfile | null>(null);
  const [shortlist, setShortlist] = useState<Listing[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [scrollX, setScrollX] = useState<number>(0);

  // Modal / Drawer States
  const [drawerVisible, setDrawerVisible] = useState<boolean>(false);
  const [applyModalVisible, setApplyModalVisible] = useState<boolean>(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);

  // Fetch User Profile
  const fetchProfile = async () => {
    try {
      const response = await getMe();
      setUser(response.data);
    } catch (err) {
      console.warn('Failed to fetch user profile in Matches tab:', err);
    }
  };

  // Fetch Shortlist/Matches
  const fetchMatches = async () => {
    setLoading(true);
    try {
      const response = await getShortlist();
      const data = response.data || [];
      // Handle fallback pattern: if data is empty or not an array, treat as empty
      setShortlist(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn('Failed to fetch shortlist matches:', err);
      setShortlist([]);
    } finally {
      setLoading(false);
    }
  };

  // Initialize
  useEffect(() => {
    fetchProfile();
    fetchMatches();
  }, []);

  const handleApplyPress = (listing: Listing) => {
    setSelectedListing(listing);
    setApplyModalVisible(true);
  };

  const handleLogoutStateClear = () => {
    setUser(null);
  };

  const topOffset = Platform.OS === 'ios' ? 120 : 100;
  const cardWidth = screenWidth * 0.75;
  const cardHeight = screenHeight * 0.60;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color="#402821" />
          </Pressable>
          <Text style={[styles.screenTitle, { fontFamily: fonts.jostBold }]}>
            Matches
          </Text>
        </View>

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

      {/* Main Content */}
      <View style={styles.contentArea}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#783719" />
          </View>
        ) : shortlist.length === 0 ? (
          // Empty State
          <View style={styles.centerBox}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="albums-outline" size={48} color="rgba(146, 110, 87, 0.3)" />
            </View>
            <Text style={[styles.emptyHeading, { fontFamily: fonts.jostBold }]}>
              No matches yet
            </Text>
            <Text style={[styles.emptyBody, { fontFamily: fonts.cairoRegular }]}>
              Swipe through opportunities on the Discover tab to get your first matches.
            </Text>
            <Pressable
              onPress={() => router.replace('/(tabs)')}
              accessibilityRole="button"
              accessibilityLabel="Go to Discover"
              style={styles.emptyCtaButton}
            >
              <Text style={[styles.emptyCtaText, { fontFamily: fonts.jostBold }]}>
                Go to Discover
              </Text>
            </Pressable>
          </View>
        ) : (
          // Horizontal Card ScrollView
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            scrollEnabled={!expandedCardId}
            contentContainerStyle={styles.scrollContentContainer}
            onScroll={(event) => {
              setScrollX(event.nativeEvent.contentOffset.x);
            }}
            scrollEventThrottle={16}
          >
            {shortlist.map((listing, index) => (
              <MatchesCard
                key={listing.id}
                listing={listing}
                index={index}
                scrollX={scrollX}
                screenWidth={screenWidth}
                screenHeight={screenHeight}
                cardWidth={cardWidth}
                cardHeight={cardHeight}
                topOffset={topOffset}
                fonts={fonts}
                onApplyPress={() => handleApplyPress(listing)}
                onExpandStateChange={(isExpanded) => {
                  setExpandedCardId(isExpanded ? listing.id : null);
                }}
              />
            ))}
          </ScrollView>
        )}
      </View>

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
  );
}

// Sub-component for individual Dark-themed Scroll matches card
function MatchesCard({
  listing,
  index,
  scrollX,
  screenWidth,
  screenHeight,
  cardWidth,
  cardHeight,
  topOffset,
  fonts,
  onApplyPress,
  onExpandStateChange,
}: {
  listing: Listing;
  index: number;
  scrollX: number;
  screenWidth: number;
  screenHeight: number;
  cardWidth: number;
  cardHeight: number;
  topOffset: number;
  fonts: any;
  onApplyPress: () => void;
  onExpandStateChange: (isExpanded: boolean) => void;
}) {
  const {
    isExpanded,
    expandVal,
    expand: expandCard,
    collapse: collapseCard,
  } = useCardExpand();

  // Notify parent of expanded state to lock/unlock scroll
  useEffect(() => {
    onExpandStateChange(isExpanded);
  }, [isExpanded]);

  const animatedCardStyle = {
    position: (isExpanded ? 'absolute' : 'relative') as any,
    top: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -topOffset],
    }),
    left: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [0, scrollX - (20 + index * (cardWidth + 12))],
    }),
    width: expandVal.interpolate({
      inputRange: [0, 1],
      outputRange: [cardWidth, screenWidth],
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
    zIndex: isExpanded ? 100 : 10,
  };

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

  return (
    <View style={{ width: cardWidth, height: cardHeight, marginEnd: 12 }}>
      <Animated.View style={[styles.card, animatedCardStyle]}>
        {isExpanded ? (
          // Expanded Card Layout (matching SwipeCard.tsx)
          <View style={styles.expandedContainer}>
            {/* Header Controls */}
            <View style={styles.expandedHeaderRow}>
              <Pressable
                onPress={() => collapseCard()}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                accessibilityRole="button"
                accessibilityLabel="Go back"
                style={styles.backButtonCompact}
              >
                <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
              </Pressable>
              
              <View style={styles.dragHandle} />
              
              <View style={{ width: 28 }} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.expandedScrollContent}
            >
              <View style={styles.headerSection}>
                <View style={[styles.logoContainer, { backgroundColor: '#F2F1EE' }]}>
                  <Text style={[styles.logoPlaceholderText, { fontFamily: fonts.jostBold, color: '#783719' }]}>
                    {listing.company ? listing.company.charAt(0).toUpperCase() : '?'}
                  </Text>
                </View>
                <View style={styles.headerText}>
                  <Text style={[styles.jobTitle, { fontFamily: fonts.jostBold, color: '#FFFFFF' }]}>
                    {listing.title}
                  </Text>
                  <Text style={[styles.companyName, { fontFamily: fonts.cairoMedium, color: '#926E57' }]}>
                    {listing.company}
                  </Text>
                </View>
              </View>

              <View style={styles.detailSection}>
                <Text style={[styles.sectionHeading, { fontFamily: fonts.cairoBold, color: '#FFFFFF' }]}>
                  About this opportunity:
                </Text>
                <Text style={[styles.fullDescription, { fontFamily: fonts.cairoRegular, color: '#FFFFFF' }]}>
                  {listing.description}
                </Text>
              </View>

              {listing.requirements && listing.requirements.length > 0 && (
                <View style={styles.detailSection}>
                  <Text style={[styles.sectionHeading, { fontFamily: fonts.cairoBold, color: '#FFFFFF' }]}>
                    Requirements:
                  </Text>
                  {listing.requirements.map((req, i) => (
                    <View key={i} style={styles.requirementRow}>
                      <Text style={styles.bullet}>•</Text>
                      <Text style={[styles.requirementText, { fontFamily: fonts.cairoRegular, color: '#FFFFFF' }]}>
                        {req}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              <View style={styles.metaRowExpanded}>
                <Text style={[styles.metaTextExpanded, { fontFamily: fonts.cairoRegular, color: 'rgba(255, 255, 255, 0.8)' }]}>
                  {listing.location}   ●   {listing.duration}   ●   {getFormatLabel(listing.format)}
                </Text>
              </View>
              
              <View style={{ height: 100 }} />
            </ScrollView>

            <View style={styles.applyButtonContainerExpanded}>
              <Pressable
                onPress={onApplyPress}
                accessibilityRole="button"
                accessibilityLabel="Apply now"
                style={styles.applyButtonExpanded}
              >
                <Text style={[styles.applyButtonTextExpanded, { fontFamily: fonts.jostBold, color: '#783719' }]}>
                  Apply Now
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          // Compact Card Layout (SwipeCard Front Face style)
          <Pressable
            onPress={() => expandCard()}
            style={styles.compactCardContainer}
            accessibilityRole="button"
            accessibilityLabel={`${listing.title} at ${listing.company}. Tap to expand details.`}
          >
            {/* Top section */}
            <View style={styles.headerSection}>
              <View style={[styles.logoContainer, { backgroundColor: '#F2F1EE' }]}>
                <Text style={[styles.logoPlaceholderText, { fontFamily: fonts.jostBold, color: '#783719' }]}>
                  {listing.company ? listing.company.charAt(0).toUpperCase() : '?'}
                </Text>
              </View>
              <View style={styles.headerText}>
                <Text style={[styles.jobTitle, { fontFamily: fonts.jostBold, color: '#FFFFFF' }]} numberOfLines={1}>
                  {listing.title}
                </Text>
                <Text style={[styles.companyName, { fontFamily: fonts.cairoMedium, color: '#926E57' }]} numberOfLines={1}>
                  {listing.company}
                </Text>
              </View>
            </View>

            {/* Tags Row */}
            <View style={styles.tagsRowCompact}>
              {listing.tags?.slice(0, 3).map((tag) => (
                <View key={tag} style={styles.tagChipCompact}>
                  <Text style={[styles.tagTextCompact, { fontFamily: fonts.cairoBold, color: '#FFFFFF' }]}>
                    {tag}
                  </Text>
                </View>
              ))}
            </View>

            {/* Type Banner */}
            <View style={styles.typeBanner}>
              <Text style={[styles.typeBannerText, { fontFamily: fonts.cairoBold, color: '#FFFFFF' }]}>
                {getTypeLabel(listing.type)}
              </Text>
            </View>

            {/* Description Section */}
            <View style={styles.descriptionSection}>
              <Text style={[styles.descLabel, { fontFamily: fonts.cairoBold, color: '#FFFFFF' }]}>
                Opportunity Description:
              </Text>
              <Text style={[styles.descBody, { fontFamily: fonts.cairoRegular, color: '#FFFFFF' }]} numberOfLines={2}>
                {listing.description}
              </Text>
            </View>

            {/* Metadata and Apply */}
            <View style={styles.bottomSection}>
              <View style={styles.metaRow}>
                <Text style={[styles.metaText, { fontFamily: fonts.cairoRegular, color: 'rgba(255, 255, 255, 0.8)' }]} numberOfLines={1}>
                  {listing.location}  ●  {listing.duration}  ●  {getFormatLabel(listing.format)}
                </Text>
              </View>

              <Pressable
                onPress={onApplyPress}
                accessibilityRole="button"
                accessibilityLabel="Apply"
                style={styles.applyButtonCompact}
              >
                <Text style={[styles.applyButtonTextCompact, { fontFamily: fonts.jostBold, color: '#783719' }]}>
                  Apply
                </Text>
              </Pressable>
            </View>
          </Pressable>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1EE', // background
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    width: 44, // 44x44px target
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  screenTitle: {
    fontSize: 22, // Jost_700Bold 22px
    lineHeight: 28,
    color: '#402821', // text-primary
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#926E57', // decorative background
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 16,
    color: '#F2F1EE',
  },
  contentArea: {
    flex: 1,
    justifyContent: 'center',
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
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
  emptyHeading: {
    fontSize: 18, // Jost_700Bold 18px
    lineHeight: 23,
    color: '#402821', // text-primary
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyBody: {
    fontSize: 15, // Cairo_400Regular 15px
    lineHeight: 22,
    color: '#402821', // text-primary
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyCtaButton: {
    backgroundColor: '#783719', // primary brand color
    borderRadius: 999,
    paddingHorizontal: 24,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCtaText: {
    color: '#FFFFFF',
    fontSize: 13, // Jost_700Bold 13px
  },
  scrollContentContainer: {
    paddingStart: 20,
    paddingEnd: 20,
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#783719', // primary brand color
    overflow: 'hidden',
  },
  compactCardContainer: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  expandedContainer: {
    flex: 1,
    backgroundColor: '#783719',
  },
  expandedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 44 : 20,
    height: Platform.OS === 'ios' ? 88 : 64,
  },
  backButtonCompact: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  expandedScrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoPlaceholderText: {
    fontSize: 20,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  jobTitle: {
    fontSize: 20, // Jost_700Bold 20px
  },
  companyName: {
    fontSize: 14, // Cairo_500Medium 14px
  },
  detailSection: {
    marginTop: 24,
    gap: 8,
  },
  sectionHeading: {
    fontSize: 14, // Cairo_700Bold 14px
  },
  fullDescription: {
    fontSize: 14, // Cairo_400Regular 14px
    lineHeight: 22,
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
    fontSize: 14, // Cairo_400Regular 14px
    lineHeight: 22,
    flex: 1,
  },
  metaRowExpanded: {
    marginTop: 24,
    alignItems: 'flex-start',
  },
  metaTextExpanded: {
    fontSize: 13,
  },
  applyButtonContainerExpanded: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#783719',
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    paddingTop: 12,
  },
  applyButtonExpanded: {
    backgroundColor: '#FFFFFF',
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButtonTextExpanded: {
    fontSize: 13, // Jost_700Bold 13px
  },
  tagsRowCompact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  tagChipCompact: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)', // white 15% opacity
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagTextCompact: {
    fontSize: 11, // Cairo_700Bold 11px
  },
  typeBanner: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // white 20% opacity
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    marginTop: 16,
  },
  typeBannerText: {
    fontSize: 12, // Cairo_700Bold 12px
  },
  descriptionSection: {
    marginTop: 16,
    gap: 4,
  },
  descLabel: {
    fontSize: 13, // Cairo_700Bold 13px
  },
  descBody: {
    fontSize: 14, // Cairo_400Regular 14px
    lineHeight: 20,
  },
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  metaRow: {
    flex: 1,
    marginRight: 12,
  },
  metaText: {
    fontSize: 13, // Cairo_400Regular 13px
  },
  applyButtonCompact: {
    backgroundColor: '#FFFFFF',
    height: 48, // 48px height
    borderRadius: 10,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButtonTextCompact: {
    fontSize: 13, // Jost_700Bold 13px
  },
});
