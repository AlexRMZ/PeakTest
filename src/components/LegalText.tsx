import React from 'react';
import { ScrollView, Text } from 'react-native';
import { LEGAL, type LegalDoc } from '../data/legal';
import { boxStyle, useScale, type Box } from '../scale';
import { colors, fonts } from '../theme';

/** Text that scrolls inside the white box on the Privacy Policy and Terms screens. */
export function LegalText({ b, doc }: { b: Box; doc: LegalDoc }) {
  const s = useScale();
  return (
    <ScrollView
      style={boxStyle(b, s)}
      contentContainerStyle={{ padding: 16 * s }}
      persistentScrollbar
      indicatorStyle="black"
      accessibilityLabel={doc === 'privacy' ? 'Privacy Policy text' : 'Terms and Conditions text'}
    >
      {LEGAL[doc].map((line, i) => {
        const heading = line.startsWith('# ');
        return (
          <Text
            key={i}
            accessibilityRole={heading ? 'header' : undefined}
            style={{
              fontFamily: heading ? fonts.bold : fonts.lato,
              fontSize: (heading ? 16 : 15) * s,
              lineHeight: 21 * s,
              color: colors.ink,
              marginBottom: (heading ? 4 : 14) * s,
            }}
          >
            {heading ? line.slice(2) : line}
          </Text>
        );
      })}
    </ScrollView>
  );
}
