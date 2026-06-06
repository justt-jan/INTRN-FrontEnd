import React from 'react';
import { Stack } from 'expo-router';
import { OnboardingProvider } from '../../stores/onboardingStore';

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      />
    </OnboardingProvider>
  );
}
