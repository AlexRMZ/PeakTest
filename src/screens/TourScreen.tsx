import React from 'react';
import { Image } from 'react-native';
import { Tap } from '../components/Tap';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { TOUR_IMAGES } from '../data/images';
import { TOURS } from '../navigation/flow';
import { boxStyle, useScale } from '../scale';
import { Canvas } from '../components/Canvas';

type Props = NativeStackScreenProps<ParamListBase, string>;

const TOUR_BY_ROUTE = Object.fromEntries(TOURS.map((t) => [t.route, t]));

/**
 * Tour screens are full app mockups, exported from Figma as single images.
 * The header and Next arrow are part of the image; transparent tap targets sit on top.
 */
export function TourScreen({ route, navigation }: Props) {
  const tour = TOUR_BY_ROUTE[route.name];
  return (
    <Canvas background="#ffffff">
      <StatusBar style="dark" />
      {tour && <TourBody tour={tour} onGo={(r) => navigation.push(r)} onBack={() => navigation.canGoBack() && navigation.goBack()} />}
    </Canvas>
  );
}

function TourBody({
  tour,
  onGo,
  onBack,
}: {
  tour: (typeof TOURS)[number];
  onGo: (route: string) => void;
  onBack: () => void;
}) {
  const s = useScale();
  const [nx, ny] = tour.nextAt;
  return (
    <>
      <Image source={TOUR_IMAGES[tour.image]} style={boxStyle([0, 0, 414, 896], s)} resizeMode="stretch" accessibilityIgnoresInvertColors />
      {/* Back arrow drawn in the image header (tours 2+ have one). */}
      <Tap navigates shrink={false} shade={30 * s} accessibilityRole="button" accessibilityLabel="Back" onPress={onBack} style={boxStyle([26, 47, 60, 60], s)} />
      {tour.hits?.map((h) => (
        <Tap navigates shrink={false} shade={12 * s} key={h.label} accessibilityRole="button" accessibilityLabel={h.label} onPress={() => onGo(h.go)} style={boxStyle(h.b, s)} />
      ))}
      <Tap
        navigates
        shrink={false}
        shade={40 * s}
        accessibilityRole="button"
        accessibilityLabel="Next"
        onPress={() => onGo(tour.next)}
        style={boxStyle(tour.image.startsWith('tracking') ? [278, 776, 136, 120] : [nx - 20, ny - 20, 80, 80], s)}
      />
    </>
  );
}
