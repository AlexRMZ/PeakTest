import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import { Canvas } from '../components/Canvas';
import { Header } from '../components/Header';
import { RestartDialog } from '../components/RestartDialog';
import { Tap } from '../components/Tap';
import { readJourney, type JourneyField } from '../data/journey';
import { boxStyle, useScale } from '../scale';
import { useAnswers } from '../state/answers';
import { colors, fonts } from '../theme';

type Props = NativeStackScreenProps<ParamListBase, string>;

/** For testers: every answer from the journey just taken, as it would be saved in the user's profile. */
export function JourneyDataScreen({ navigation }: Props) {
  const [asking, setAsking] = useState(false);
  return (
    <Canvas background={colors.field}>
      <Data path={navigation.getState().routes.map((r) => r.name)} onHome={() => setAsking(true)} />
      <Header step={0} showBar={false} onBack={() => navigation.goBack()} />
      <RestartDialog visible={asking} onClose={() => setAsking(false)} />
    </Canvas>
  );
}

function Data({ path, onHome }: { path: string[]; onHome: () => void }) {
  const s = useScale();
  const { answers } = useAnswers();
  const journey = readJourney(path, answers);
  const small = { fontFamily: fonts.lato, fontSize: 14 * s, lineHeight: 20 * s, color: colors.purple };
  return (
    <>
      <ScrollView style={boxStyle([0, 122, 414, 678], s)} contentContainerStyle={{ paddingHorizontal: 28.5 * s, paddingBottom: 24 * s }}>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.bold, fontSize: 28 * s, lineHeight: 35 * s, color: colors.ink }}>
          {journey.name}
        </Text>
        <Text style={{ ...small, marginTop: 6 * s }}>{journey.end}</Text>
        <Text style={small}>
          {journey.count ? `${journey.count} fields saved to the user profile` : 'No questions are asked on this journey, so nothing is saved.'}
        </Text>
        {journey.groups.map((g) => (
          <View key={g.title} style={{ marginTop: 22 * s }}>
            <Text accessibilityRole="header" style={{ fontFamily: fonts.bold, fontSize: 19 * s, lineHeight: 25 * s, color: colors.purple, marginBottom: 8 * s }}>
              {g.title}
            </Text>
            <View style={{ backgroundColor: colors.white, borderRadius: 16 * s, paddingHorizontal: 16 * s }}>
              {g.fields.map((f, i) => (
                <Row key={f.key} field={f} first={i === 0} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
      <Tap
        accessibilityRole="button"
        onPress={onHome}
        style={({ pressed }) => ({
          ...boxStyle([28.5, 812, 357, 52], s),
          borderRadius: 26 * s,
          backgroundColor: pressed ? colors.purplePressed : colors.purple,
          alignItems: 'center',
          justifyContent: 'center',
        })}
      >
        <Text style={{ fontFamily: fonts.bold, fontSize: 20 * s, color: colors.white }}>Home</Text>
      </Tap>
    </>
  );
}

function Row({ field, first }: { field: JourneyField; first: boolean }) {
  const s = useScale();
  const notes = [field.key, field.preset && 'pre-selected, not changed', field.added && 'not in the master sheet'].filter(Boolean).join('  ·  ');
  return (
    <View accessible style={{ paddingVertical: 12 * s, borderTopWidth: first ? 0 : 1, borderTopColor: colors.lavender }}>
      <Text style={{ fontFamily: fonts.lato, fontSize: 14 * s, lineHeight: 19 * s, color: colors.purple }}>{field.label}</Text>
      <Text style={{ fontFamily: fonts.bold, fontSize: 17 * s, lineHeight: 23 * s, color: field.text ? colors.ink : colors.focus }}>
        {field.text ?? 'Not answered'}
      </Text>
      <Text style={{ fontFamily: fonts.lato, fontSize: 12 * s, lineHeight: 17 * s, color: colors.focus, marginTop: 2 * s }}>{notes}</Text>
    </View>
  );
}
