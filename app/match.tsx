import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Pressable,
  Share,
  AccessibilityInfo,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Jost_700Bold } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

const DUMMY_SHORTLIST: Listing[] = [
  {
    id: "1",
    title: "Marketing Intern",
    company: "Vodafone Egypt",
    type: "internship",
    field: "marketing",
    format: "hybrid",
    location: "Cairo",
    duration: "3 months",
    tags: ["Marketing", "Social Media"],
    description: "Join Vodafone Egypt's marketing team and help shape campaigns reaching millions of Egyptians.",
    requirements: ["University student", "Strong communication skills", "Basic Excel knowledge"],
  },
  {
    id: "2",
    title: "Software Development Intern",
    company: "Paymob",
    type: "internship",
    field: "technology",
    format: "remote",
    location: "Cairo",
    duration: "2 months",
    tags: ["Tech", "Engineering"],
    description: "Build real features on Paymob's payment infrastructure used by thousands of merchants.",
    requirements: ["Computer Science or related field", "Familiar with JavaScript or Python", "Team player"],
  },
  {
    id: "3",
    title: "Summer Training — Business",
    company: "Banque Misr",
    type: "summer_training",
    field: "finance",
    format: "in_person",
    location: "Cairo",
    duration: "6 weeks",
    tags: ["Finance", "Business"],
    description: "Explore banking operations and financial services at one of Egypt's oldest banks.",
    requirements: ["High school student", "Cairo-based", "Eager to learn"],
  },
];

export default function MatchCelebrationScreen() {
  const router = useRouter();
  const { shortlist } = useLocalSearchParams<{ shortlist?: string }>();
  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);

  // Load typography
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

  const shortlistData: Listing[] = shortlist ? JSON.parse(shortlist) : DUMMY_SHORTLIST;

  const handleStartApplying = async () => {
    if (!reduceMotionEnabled) {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    router.replace('/(tabs)/matches');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color="#402821" />
        </Pressable>
      </View>

      {/* Hero Section */}
      <View style={styles.heroSection}>
        <Text style={[styles.heroHeading, { fontFamily: fonts.jostBold }]}>
          Match!
        </Text>
        <Text style={[styles.heroSubtitle, { fontFamily: fonts.cairoRegular }]}>
          We have found the perfect match for you
        </Text>
      </View>

      {/* Scrollable list */}
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {shortlistData.slice(0, 3).map((listing) => (
          <MatchCard
            key={listing.id}
            listing={listing}
            fonts={fonts}
            reduceMotionEnabled={reduceMotionEnabled}
          />
        ))}
      </ScrollView>

      {/* Bottom Pinned CTA */}
      <View style={styles.ctaContainer}>
        <Pressable
          onPress={handleStartApplying}
          accessibilityRole="button"
          accessibilityLabel="Start Applying"
          style={styles.ctaButton}
        >
          <Text style={[styles.ctaButtonText, { fontFamily: fonts.jostBold }]}>
            Start Applying
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

// Sub-component for individual Light-themed shortlist card
function MatchCard({
  listing,
  fonts,
  reduceMotionEnabled,
}: {
  listing: Listing;
  fonts: any;
  reduceMotionEnabled: boolean;
}) {
  const [isBookmarked, setIsBookmarked] = useState(false);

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

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this opportunity on Intrn: https://intrn.app/listings/${listing.id}`,
      });
    } catch (error) {
      console.warn('Error sharing listing', error);
    }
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

  return (
    <View style={styles.card}>
      {/* Top Row */}
      <View style={styles.cardHeader}>
        <View style={styles.logoContainer}>
          <Text style={[styles.logoLetter, { fontFamily: fonts.jostBold }]}>
            {listing.company ? listing.company.charAt(0).toUpperCase() : '?'}
          </Text>
        </View>
        <View style={styles.headerTextContainer}>
          <Text style={[styles.jobTitle, { fontFamily: fonts.jostBold }]} numberOfLines={1}>
            {listing.title}
          </Text>
          <Text style={[styles.companyName, { fontFamily: fonts.cairoMedium }]} numberOfLines={1}>
            {listing.company}
          </Text>
        </View>
      </View>

      {/* Tags Row */}
      <View style={styles.tagsRow}>
        {listing.tags?.slice(0, 3).map((tag) => (
          <View key={tag} style={styles.tagChip}>
            <Text style={[styles.tagText, { fontFamily: fonts.cairoBold }]}>
              {tag}
            </Text>
          </View>
        ))}
      </View>

      {/* Bottom Metadata & Actions Row */}
      <View style={styles.cardBottomRow}>
        <Text style={[styles.metaText, { fontFamily: fonts.cairoRegular }]} numberOfLines={1}>
          {listing.location}   ●   {listing.duration}   ●   {getFormatLabel(listing.format)}
        </Text>
        
        <View style={styles.actionButtons}>
          <Pressable
            onPress={handleBookmark}
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel="Save listing"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color="#402821"
            />
          </Pressable>

          <Pressable
            onPress={handleShare}
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel="Share listing"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="share-social-outline" size={20} color="#402821" />
          </Pressable>
        </View>
      </View>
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
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 44, // 44x44px target
    height: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  heroHeading: {
    fontSize: 28, // Jost_700Bold 28px
    lineHeight: 34,
    color: '#402821', // text-primary
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 15, // Cairo_400Regular 15px
    color: '#402821', // text-primary
    textAlign: 'center',
    marginTop: 8,
  },
  scrollContainer: {
    paddingBottom: 100,
    gap: 12, // vertical gap between cards
  },
  card: {
    backgroundColor: '#FFFFFF', // white card background
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(146, 110, 87, 0.3)', // decorative 30% opacity
    padding: 16,
    marginHorizontal: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoLetter: {
    fontSize: 18,
    color: '#402821',
  },
  headerTextContainer: {
    flex: 1,
    marginStart: 12,
  },
  jobTitle: {
    fontSize: 17, // Jost_700Bold 17px
    color: '#402821', // text-primary
  },
  companyName: {
    fontSize: 13, // Cairo_500Medium 13px
    color: '#926E57', // decorative color
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  tagChip: {
    borderWidth: 1,
    borderColor: '#926E57', // decorative border
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 11, // Cairo_700Bold 11px
    color: '#402821', // text-primary
  },
  cardBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
  },
  metaText: {
    fontSize: 13, // Cairo_400Regular 13px
    color: 'rgba(64, 40, 33, 0.7)', // text-primary 70% opacity
    flex: 1,
    marginEnd: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 44, // 44x44px touch target
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(146, 110, 87, 0.3)', // decorative 30% opacity
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#F2F1EE', // matches surface
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: 12,
  },
  ctaButton: {
    backgroundColor: '#783719', // primary brand color
    height: 52, // 52px height
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaButtonText: {
    fontSize: 13, // Jost_700Bold 13px
    color: '#FFFFFF',
  },
});
