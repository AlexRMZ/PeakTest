import React, { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tap } from '../components/Tap';
import { StatusBar } from 'expo-status-bar';
import { useNavigation } from '@react-navigation/native';
import { TOUR_IMAGES } from '../data/images';
import { boxStyle, useScale } from '../scale';
import { Canvas } from '../components/Canvas';
import { START } from '../navigation/flow';
import { colors, fonts } from '../theme';

/**
 * End of onboarding: the PeakDay home screen from the Figma file.
 * Tapping anywhere asks whether to go back to the start of onboarding.
 */
export function AppHomeScreen() {
  const [asking, setAsking] = useState(false);
  return (
    <Canvas background="#6a5983">
      <StatusBar style="light" />
      <Tap shrink={false} accessibilityRole="button" accessibilityLabel="PeakDay home" style={StyleSheet.absoluteFill} onPress={() => setAsking(true)}>
        <HomeImage />
      </Tap>
      <RestartDialog visible={asking} onClose={() => setAsking(false)} />
    </Canvas>
  );
}

function HomeImage() {
  const s = useScale();
  return <Image source={TOUR_IMAGES.app_home} style={boxStyle([0, 0, 414, 896], s)} resizeMode="stretch" />;
}

function RestartDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const s = useScale();
  const navigation = useNavigation();
  const restart = () => {
    onClose();
    navigation.reset({ index: 0, routes: [{ name: START as never }] });
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{ flex: 1, backgroundColor: 'rgba(55,39,61,0.55)', alignItems: 'center', justifyContent: 'center' }}
      >
        <Pressable
          accessibilityViewIsModal
          onPress={() => {}}
          style={{ width: 330 * s, backgroundColor: colors.white, borderRadius: 24 * s, padding: 24 * s, alignItems: 'center' }}
        >
          <Text
            accessibilityRole="header"
            style={{ fontFamily: fonts.bold, fontSize: 22 * s, lineHeight: 28 * s, color: colors.ink, textAlign: 'center' }}
          >
            Go back to the onboarding screen?
          </Text>
          <View style={{ flexDirection: 'row', marginTop: 24 * s, gap: 12 * s }}>
            <DialogButton label="Cancel" onPress={onClose} bg={colors.field} pressed={colors.lavender} text={colors.purple} />
            <DialogButton label="Yes" onPress={restart} bg={colors.purple} pressed={colors.purplePressed} text={colors.white} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function DialogButton({ label, onPress, bg, pressed, text }: { label: string; onPress: () => void; bg: string; pressed: string; text: string }) {
  const s = useScale();
  return (
    <Tap
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed: p }) => ({
        width: 130 * s,
        height: 50 * s,
        borderRadius: 25 * s,
        backgroundColor: p ? pressed : bg,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: 20 * s, color: text }}>{label}</Text>
    </Tap>
  );
}
