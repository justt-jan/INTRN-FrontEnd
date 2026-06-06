import React from 'react';
import { StyleSheet, View, Text, StatusBar } from 'react-native';
import { useFonts, Jost_700Bold } from '@expo-google-fonts/jost';
import { Cairo_400Regular } from '@expo-google-fonts/cairo';

export default function SavedScreen() {
  const [fontsLoaded] = useFonts({
    Jost_700Bold,
    Cairo_400Regular,
  });

  const fontStyle = fontsLoaded ? { fontFamily: 'Jost_700Bold' } : { fontWeight: 'bold' as const };
  const subFontStyle = fontsLoaded ? { fontFamily: 'Cairo_400Regular' } : {};

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F2F1EE" />
      <Text style={[styles.title, fontStyle]}>Saved Opportunities</Text>
      <Text style={[styles.subtitle, subFontStyle]}>Coming Soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F1EE', // background
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    color: '#402821', // text-primary
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#926E57', // decorative
  },
});
