import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { START } from '../navigation/flow';
import { useScale } from '../scale';
import { useAnswers } from '../state/answers';
import { colors, fonts } from '../theme';
import { Tap } from './Tap';

/** Asks before starting onboarding again, because that clears every answer. */
export function RestartDialog({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const s = useScale();
  const navigation = useNavigation();
  const { reset } = useAnswers();
  const restart = () => {
    onClose();
    reset();
    navigation.reset({ index: 0, routes: [{ name: START as never }] });
  };
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {/* Beside the box, not around it: a wrapper would hide the two buttons from screen readers. */}
        <Pressable
          accessible={false}
          onPress={onClose}
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(55,39,61,0.55)' }]}
        />
        <View
          accessibilityViewIsModal
          style={{ width: 330 * s, backgroundColor: colors.white, borderRadius: 24 * s, padding: 24 * s, alignItems: 'center' }}
        >
          <Text
            accessibilityRole="header"
            style={{ fontFamily: fonts.bold, fontSize: 22 * s, lineHeight: 28 * s, color: colors.ink, textAlign: 'center' }}
          >
            Start again?
          </Text>
          <Text style={{ fontFamily: fonts.lato, fontSize: 16 * s, lineHeight: 23 * s, color: colors.ink, textAlign: 'center', marginTop: 10 * s }}>
            You will go back to the first screen to try another journey. The data from this journey will disappear.
          </Text>
          <View style={{ flexDirection: 'row', marginTop: 24 * s, gap: 12 * s }}>
            <DialogButton label="Cancel" onPress={onClose} bg={colors.field} pressed={colors.lavender} text={colors.purple} />
            <DialogButton label="Start again" onPress={restart} bg={colors.purple} pressed={colors.purplePressed} text={colors.white} />
          </View>
        </View>
      </View>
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
        width: 134 * s,
        height: 50 * s,
        borderRadius: 25 * s,
        backgroundColor: p ? pressed : bg,
        alignItems: 'center',
        justifyContent: 'center',
      })}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: 18 * s, color: text }}>{label}</Text>
    </Tap>
  );
}
