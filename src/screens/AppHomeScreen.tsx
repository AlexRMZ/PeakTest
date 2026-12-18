import React from 'react';
import { Image } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { TOUR_IMAGES } from '../data/images';
import { boxStyle, useScale } from '../scale';
import { Canvas } from '../components/Canvas';

/** End of onboarding: the PeakDay home screen from the Figma file. */
export function AppHomeScreen() {
  return (
    <Canvas background="#ffffff">
      <StatusBar style="dark" />
      <HomeImage />
    </Canvas>
  );
}

function HomeImage() {
  const s = useScale();
  return (
    <Image
      source={TOUR_IMAGES.app_home}
      style={boxStyle([0, 0, 414, 896], s)}
      resizeMode="stretch"
      accessibilityLabel="PeakDay home"
    />
  );
}
