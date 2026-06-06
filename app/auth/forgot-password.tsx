import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFonts, Jost_700Bold, Jost_500Medium } from '@expo-google-fonts/jost';
import { Cairo_400Regular, Cairo_500Medium, Cairo_700Bold } from '@expo-google-fonts/cairo';

export default function ForgotPassword() {
  const router = useRouter();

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
    cairoBold: fontsLoaded ? 'Cairo_700Bold' : (Platform.OS === 'ios' ? 'Helvetica-Bold' : 'sans-serif-bold'),
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />
      
      {/* Header with back button */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={styles.backButton}
        >
          <Text style={[styles.backButtonText, { fontFamily: fonts.cairoBold }]}>
            ← Back
          </Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={styles.titleBlock}>
          <Text style={[styles.title, { fontFamily: fonts.jostBold }]}>
            Forgot Password
          </Text>
          <Text style={[styles.subtitle, { fontFamily: fonts.cairoRegular }]}>
            Coming soon
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1EE', // Everyday surface
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  backButtonText: {
    fontSize: 14,
    color: '#783719', // Primary brand interactive color
  },
  content: {
    flex: 1,
    paddingHorizontal: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleBlock: {
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 24,
    color: '#402821', // text-primary
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#926E57', // Decorative color
    textAlign: 'center',
  },
});
