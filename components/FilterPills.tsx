import React from 'react';
import { StyleSheet, ScrollView, Pressable, Text, View } from 'react-native';

export interface FilterItem {
  label: string;
  field: string;
}

export const FILTER_PILLS: FilterItem[] = [
  { label: 'Picked For You', field: '' },
  { label: 'Business', field: 'business' },
  { label: 'Technology', field: 'technology' },
  { label: 'Engineering', field: 'engineering' },
  { label: 'Medicine', field: 'medicine' },
  { label: 'Design & Art', field: 'design' },
  { label: 'Media', field: 'media' },
  { label: 'Law', field: 'law' },
  { label: 'Finance', field: 'finance' },
  { label: 'Marketing', field: 'marketing' },
  { label: 'Sports', field: 'sports' },
  { label: 'Gaming', field: 'gaming' },
];

interface FilterPillsProps {
  activeField: string;
  onSelectField: (field: string) => void;
  fontsLoaded: boolean;
}

export default function FilterPills({ activeField, onSelectField, fontsLoaded }: FilterPillsProps) {
  const fontStyle = fontsLoaded ? { fontFamily: 'Cairo_700Bold' } : { fontWeight: 'bold' as const };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {FILTER_PILLS.map((pill) => {
          const isActive = pill.field === activeField;
          return (
            <Pressable
              key={pill.label}
              onPress={() => onSelectField(pill.field)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Filter by ${pill.label}`}
              style={[
                styles.pill,
                isActive ? styles.pillActive : styles.pillInactive,
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  isActive ? styles.textActive : styles.textInactive,
                  fontStyle,
                ]}
              >
                {pill.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 48,
    marginVertical: 12,
  },
  scrollContent: {
    paddingHorizontal: 20,
    alignItems: 'center',
    gap: 8,
  },
  pill: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 16,
    height: 44, // Ensures minimum touch target of 44px height
    borderWidth: 1.5,
  },
  pillActive: {
    backgroundColor: '#783719', // primary
    borderColor: '#783719',
  },
  pillInactive: {
    backgroundColor: 'transparent',
    borderColor: '#926E57', // decorative
  },
  pillText: {
    fontSize: 12, // Cairo 700 Bold 12px
    lineHeight: 18,
    textAlign: 'center',
  },
  textActive: {
    color: '#FFFFFF', // active text
  },
  textInactive: {
    color: '#402821', // text-primary
  },
});
