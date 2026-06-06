import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  Animated,
  useWindowDimensions,
  AccessibilityInfo,
  Modal,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';
import { logout, UserProfile } from '../services/api';

interface ProfileDrawerProps {
  visible: boolean;
  onClose: () => void;
  user: UserProfile | null;
  fontsLoaded: boolean;
  onLogoutStateClear: () => void;
}

export default function ProfileDrawer({
  visible,
  onClose,
  user,
  fontsLoaded,
  onLogoutStateClear,
}: ProfileDrawerProps) {
  const router = useRouter();
  const { width: screenWidth } = useWindowDimensions();
  const drawerWidth = screenWidth * 0.75;

  const [reduceMotionEnabled, setReduceMotionEnabled] = useState(false);
  const [showModal, setShowModal] = useState(visible);

  const slideAnim = useRef(new Animated.Value(drawerWidth)).current;

  const fonts = {
    jostBold: fontsLoaded ? 'Jost_700Bold' : 'sans-serif-condensed',
    cairoMedium: fontsLoaded ? 'Cairo_500Medium' : 'sans-serif-medium',
    cairoRegular: fontsLoaded ? 'Cairo_400Regular' : 'sans-serif',
  };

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

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (isEnabled) => setReduceMotionEnabled(isEnabled)
    );

    return () => {
      subscription.remove();
    };
  }, []);

  // Trigger animation when visible prop changes
  useEffect(() => {
    if (visible) {
      setShowModal(true);
      if (reduceMotionEnabled) {
        slideAnim.setValue(0);
      } else {
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    } else {
      if (reduceMotionEnabled) {
        slideAnim.setValue(drawerWidth);
        setShowModal(false);
      } else {
        Animated.timing(slideAnim, {
          toValue: drawerWidth,
          duration: 250,
          useNativeDriver: true,
        }).start(() => {
          setShowModal(false);
        });
      }
    }
  }, [visible, reduceMotionEnabled, drawerWidth]);

  const handleOverlayPress = () => {
    onClose();
  };

  const handleLogout = async () => {
    try {
      // 1. Call API logout
      await logout();
    } catch (error) {
      console.warn('API logout failed, continuing with local cleanup:', error);
    } finally {
      // 2. Clear token from expo-secure-store
      await SecureStore.deleteItemAsync('auth_token');
      // 3. Clear in-memory user state
      onLogoutStateClear();
      // 4. Close drawer
      onClose();
      // 5. Navigate to login (replace stack)
      router.replace('/auth/login');
    }
  };

  // Profile Formatter: Firstname L.
  const formatFullName = () => {
    if (!user) return 'Loading...';
    const first = user.first_name || '';
    const last = user.last_name || '';
    if (first && last) {
      return `${first} ${last.charAt(0).toUpperCase()}.`;
    }
    return first || last || user.email.split('@')[0];
  };

  // Username Formatter
  const formatUsername = () => {
    if (!user) return '';
    if (user.username) return `@${user.username}`;
    return `@${user.email.split('@')[0]}`;
  };

  // User initial
  const getAvatarInitial = () => {
    if (!user) return '?';
    const name = user.first_name || user.email;
    return name.charAt(0).toUpperCase();
  };

  if (!showModal) return null;

  return (
    <Modal
      transparent
      visible={showModal}
      onRequestClose={onClose}
      animationType="none"
    >
      <View style={styles.container}>
        {/* Semi-transparent backdrop overlay */}
        <Pressable
          style={styles.overlay}
          onPress={handleOverlayPress}
          accessibilityLabel="Close profile drawer"
          accessibilityRole="button"
        />

        {/* Drawer surface sliding in from right */}
        <Animated.View
          style={[
            styles.drawer,
            {
              width: drawerWidth,
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.drawerContent}>
              {/* Profile Header Block */}
              <View style={styles.profileHeader}>
                {/* Avatar circle */}
                <View style={styles.avatarContainer}>
                  <Text style={[styles.avatarText, { fontFamily: fonts.jostBold }]}>
                    {getAvatarInitial()}
                  </Text>
                </View>
                
                {/* Full name */}
                <Text style={[styles.fullName, { fontFamily: fonts.jostBold }]}>
                  {formatFullName()}
                </Text>
                
                {/* Username */}
                <Text style={[styles.username, { fontFamily: fonts.cairoRegular }]}>
                  {formatUsername()}
                </Text>
              </View>

              {/* Divider Line */}
              <View style={styles.divider} />

              {/* Menu Options */}
              <View style={styles.menuList}>
                <Pressable
                  onPress={() => console.log('My Profile pressed')}
                  style={styles.menuItem}
                  accessibilityRole="button"
                  accessibilityLabel="My Profile"
                >
                  <Ionicons name="person-outline" size={20} color="#402821" style={styles.menuIcon} />
                  <Text style={[styles.menuText, { fontFamily: fonts.cairoMedium }]}>My Profile</Text>
                </Pressable>

                <Pressable
                  onPress={() => console.log('Settings pressed')}
                  style={styles.menuItem}
                  accessibilityRole="button"
                  accessibilityLabel="Settings"
                >
                  <Ionicons name="settings-outline" size={20} color="#402821" style={styles.menuIcon} />
                  <Text style={[styles.menuText, { fontFamily: fonts.cairoMedium }]}>Settings</Text>
                </Pressable>

                <Pressable
                  onPress={() => console.log('FAQs pressed')}
                  style={styles.menuItem}
                  accessibilityRole="button"
                  accessibilityLabel="FAQs"
                >
                  <Ionicons name="help-circle-outline" size={20} color="#402821" style={styles.menuIcon} />
                  <Text style={[styles.menuText, { fontFamily: fonts.cairoMedium }]}>FAQs</Text>
                </Pressable>

                <Pressable
                  onPress={() => console.log('Contact Us pressed')}
                  style={styles.menuItem}
                  accessibilityRole="button"
                  accessibilityLabel="Contact Us"
                >
                  <Ionicons name="mail-outline" size={20} color="#402821" style={styles.menuIcon} />
                  <Text style={[styles.menuText, { fontFamily: fonts.cairoMedium }]}>Contact Us</Text>
                </Pressable>
              </View>

              {/* Bottom logout area */}
              <View style={styles.footer}>
                <Pressable
                  onPress={handleLogout}
                  style={styles.logoutButton}
                  accessibilityRole="button"
                  accessibilityLabel="Log Out"
                >
                  <Text style={[styles.logoutText, { fontFamily: fonts.jostBold }]}>
                    Log Out
                  </Text>
                </Pressable>
              </View>
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // 40% opacity black
  },
  drawer: {
    height: '100%',
    backgroundColor: '#F2F1EE', // background
    borderLeftWidth: 1,
    borderColor: '#926E57', // flat left border 1px decorative
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  safeArea: {
    flex: 1,
  },
  drawerContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginTop: 24,
    paddingHorizontal: 16,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#926E57', // decorative background
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 24,
    color: '#F2F1EE', // white text color contrast
  },
  fullName: {
    fontSize: 16, // Jost 700 Bold 16px
    color: '#402821', // text-primary
    textAlign: 'center',
    marginBottom: 4,
  },
  username: {
    fontSize: 13, // Cairo 400 Regular 13px
    color: '#926E57', // decorative
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: '#926E57', // decorative
    opacity: 0.3, // 30% opacity
    marginVertical: 24,
    width: '100%',
  },
  menuList: {
    flex: 1,
    paddingHorizontal: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48, // 48px height, 44x44px touch target min met
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  menuIcon: {
    marginEnd: 16, // RTL-friendly spacing
  },
  menuText: {
    fontSize: 15, // Cairo 500 Medium 15px
    color: '#402821', // text-primary
  },
  footer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  logoutButton: {
    backgroundColor: '#783719', // primary
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  logoutText: {
    fontSize: 13, // Jost 700 Bold 13px
    color: '#FFFFFF',
  },
});
