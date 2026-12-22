import React, { useState } from 'react';
import { Image } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import { Canvas } from '../components/Canvas';
import { RestartDialog } from '../components/RestartDialog';
import { Tap } from '../components/Tap';
import { TOUR_IMAGES } from '../data/images';
import { JOURNEY_DATA } from '../navigation/flow';
import { boxStyle, useScale, type Box } from '../scale';

/** Tab bar buttons drawn in the home screen picture. */
const HOME: Box = [23, 824, 72, 62];
const VIEW_CHART: Box = [97, 824, 72, 62];

/**
 * End of onboarding: the PeakDay home screen from the Figma file.
 * Home asks whether to start again. View Chart shows the data this journey collected.
 */
export function AppHomeScreen({ navigation }: NativeStackScreenProps<ParamListBase, string>) {
  const [asking, setAsking] = useState(false);
  return (
    <Canvas background="#6a5983">
      <HomeImage />
      <TabButton b={HOME} label="Home" onPress={() => setAsking(true)} />
      <TabButton b={VIEW_CHART} label="View Chart" navigates onPress={() => navigation.push(JOURNEY_DATA)} />
      <RestartDialog visible={asking} onClose={() => setAsking(false)} />
    </Canvas>
  );
}

function HomeImage() {
  const s = useScale();
  return <Image source={TOUR_IMAGES.app_home} style={boxStyle([0, 0, 414, 896], s)} resizeMode="stretch" />;
}

function TabButton({ b, label, navigates, onPress }: { b: Box; label: string; navigates?: boolean; onPress: () => void }) {
  const s = useScale();
  return (
    <Tap
      navigates={navigates}
      shrink={false}
      shade={14 * s}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={boxStyle(b, s)}
    />
  );
}
