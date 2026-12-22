import React, { useDeferredValue, useEffect, useRef, useState } from 'react';
import { Animated, Easing, FlatList, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View, type TextStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Box } from '../types';
import { countryName, deviceCountry, searchCountries, type Country } from '../data/countries';
import { boxStyle, useScale } from '../scale';
import { colors, fonts } from '../theme';
import { haptic, Tap } from './Tap';

const noOutline: TextStyle = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : {};

/** About how many letters fit in the box at full size, next to the arrow. */
const FITS = 15.5;

/**
 * Figma "Country Select" (311x55, r16): shows the chosen country and opens the list.
 * `value` is a two-letter country code.
 */
export function CountrySelect({ b, value, onChange }: { b: Box; value?: string; onChange: (code: string) => void }) {
  const s = useScale();
  const [open, setOpen] = useState(false);
  const name = countryName(value);
  const size = 24 * Math.min(1, FITS / (name?.length ?? 1));
  return (
    <>
      <Tap
        accessibilityRole="button"
        accessibilityLabel={name ? `Country, ${name}` : 'Choose country'}
        accessibilityHint="Opens the list of countries"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          boxStyle(b, s),
          {
            borderRadius: 16 * s,
            borderWidth: (pressed ? 2 : 1) * s,
            borderColor: pressed ? colors.focus : colors.lavender,
            backgroundColor: name ? colors.white : colors.field,
            alignItems: 'center',
            justifyContent: 'center',
          },
        ]}
      >
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          style={{
            maxWidth: (b[2] - 88) * s,
            left: name ? 0 : -14 * s,
            fontFamily: fonts.bold,
            fontSize: size * s,
            color: name ? colors.ink : colors.save,
          }}
        >
          {name ?? 'CHOOSE COUNTRY'}
        </Text>
        <View pointerEvents="none" style={{ position: 'absolute', right: 16 * s, top: 0, bottom: 0, justifyContent: 'center' }}>
          <Icon d="M2 2 L9 9 L16 2" w={18} h={11} stroke={2.5} />
        </View>
      </Tap>
      <Modal visible={open} transparent statusBarTranslucent animationType="fade" onRequestClose={() => setOpen(false)}>
        <CountryList
          value={value}
          onClose={() => setOpen(false)}
          onPick={(code) => {
            haptic('selection');
            onChange(code);
            setOpen(false);
          }}
        />
      </Modal>
    </>
  );
}

function Icon({ d, w, h, stroke }: { d: string; w: number; h: number; stroke: number }) {
  const s = useScale();
  return (
    <Svg width={w * s} height={h * s} viewBox={`0 0 ${w} ${h}`}>
      <Path d={d} stroke={colors.purple} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** Figma "Country List Sheet": search on top, the phone's region first, then every country A to Z. */
function CountryList({ value, onPick, onClose }: { value?: string; onPick: (code: string) => void; onClose: () => void }) {
  const s = useScale();
  const [query, setQuery] = useState('');
  // The list follows a moment behind, so fast typing stays smooth.
  const shown = useDeferredValue(query);
  const field = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [slide] = useState(() => new Animated.Value(1));
  useEffect(() => {
    Animated.timing(slide, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
  }, [slide]);

  const searching = !!shown.trim();
  const here = deviceCountry();
  const row = ([code, name]: Country) => <CountryRow name={name} selected={code === value} onPress={() => onPick(code)} />;

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Pressable accessible={false} onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(55,39,61,0.55)' }]} />
      <Animated.View
        accessibilityViewIsModal
        style={{
          width: 414 * s,
          height: 774 * s,
          backgroundColor: colors.white,
          borderTopLeftRadius: 24 * s,
          borderTopRightRadius: 24 * s,
          overflow: 'hidden',
          transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 774 * s] }) }],
        }}
      >
        <Text
          accessibilityRole="header"
          allowFontScaling={false}
          style={{ position: 'absolute', left: 24 * s, top: 29 * s, fontFamily: fonts.bold, fontSize: 22 * s, lineHeight: 28 * s, color: colors.ink }}
        >
          Choose your country
        </Text>
        <Tap
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          style={[boxStyle([356, 20, 44, 44], s), { alignItems: 'center', justifyContent: 'center' }]}
        >
          <Icon d="M2 2 L14 14 M14 2 L2 14" w={16} h={16} stroke={2.5} />
        </Tap>

        <View style={boxStyle([24, 76, 366, 48], s)}>
          <TextInput
            // Keeps its own text: a `value` from slower renders would undo letters typed quickly.
            ref={field}
            onChangeText={setQuery}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Search countries"
            placeholderTextColor={colors.save}
            accessibilityLabel="Search countries"
            autoCorrect={false}
            autoCapitalize="none"
            autoComplete="off"
            returnKeyType="search"
            allowFontScaling={false}
            style={[
              {
                width: '100%',
                height: '100%',
                paddingLeft: 43 * s,
                paddingRight: 48 * s,
                borderRadius: 14 * s,
                borderWidth: (focused ? 2 : 1) * s,
                borderColor: focused ? colors.focus : colors.lavender,
                backgroundColor: colors.field,
                fontFamily: fonts.lato,
                fontSize: 17 * s,
                color: colors.ink,
              },
              noOutline,
            ]}
          />
          <View pointerEvents="none" style={{ position: 'absolute', left: 14 * s, top: 15 * s }}>
            <Icon d="M8 14 A6 6 0 1 0 8 2 A6 6 0 0 0 8 14 M12.5 12.5 L17 17" w={19} h={19} stroke={2.2} />
          </View>
          {!!query && (
            <Tap
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => {
                field.current?.clear();
                setQuery('');
              }}
              style={[boxStyle([319, 2, 44, 44], s), { alignItems: 'center', justifyContent: 'center' }]}
            >
              <Icon d="M2 2 L12 12 M12 2 L2 12" w={14} h={14} stroke={2.2} />
            </Tap>
          )}
        </View>

        <FlatList
          // A new list for each search, so results always start at the top.
          key={shown}
          data={searchCountries(shown)}
          keyExtractor={(c) => c[0]}
          renderItem={({ item }) => row(item)}
          initialNumToRender={14}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          style={boxStyle([0, 136, 414, 638], s)}
          contentContainerStyle={{ paddingHorizontal: 24 * s, paddingBottom: 40 * s }}
          ListHeaderComponent={
            searching ? undefined : (
              <>
                {here && <Label text={Platform.OS === 'web' ? 'From your browser’s region' : 'From your phone’s region'} />}
                {here && row([here, countryName(here) ?? here])}
                <Label text="All countries" />
              </>
            )
          }
          ListEmptyComponent={
            <Text
              accessibilityLiveRegion="polite"
              style={{ marginTop: 28 * s, textAlign: 'center', fontFamily: fonts.lato, fontSize: 17 * s, lineHeight: 24 * s, color: colors.ink }}
            >
              No country found. Check the spelling.
            </Text>
          }
        />
      </Animated.View>
    </View>
  );
}

function Label({ text }: { text: string }) {
  const s = useScale();
  return (
    <Text
      accessibilityRole="header"
      allowFontScaling={false}
      style={{ paddingLeft: 14 * s, paddingTop: 10 * s, paddingBottom: 6 * s, fontFamily: fonts.latoBold, fontSize: 13 * s, lineHeight: 16 * s, color: colors.save }}
    >
      {text}
    </Text>
  );
}

/** Figma "Country Row" (366x52): the whole row is the button. */
function CountryRow({ name, selected, onPress }: { name: string; selected: boolean; onPress: () => void }) {
  const s = useScale();
  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected }}
      // The tick comes with the choice, so scrolling the list does not buzz.
      haptic="none"
      shrink={false}
      shade={12 * s}
      onPress={onPress}
      style={{
        height: 52 * s,
        paddingLeft: 14 * s,
        paddingRight: 16 * s,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: selected ? 12 * s : 0,
        backgroundColor: selected ? colors.cardSelected : undefined,
        borderBottomWidth: selected ? 0 : 1 * s,
        borderBottomColor: colors.lavender,
      }}
    >
      <Text allowFontScaling={false} numberOfLines={1} style={{ flexShrink: 1, fontFamily: fonts.lato, fontSize: 17 * s, color: colors.ink }}>
        {name}
      </Text>
      {selected && <Icon d="M2 7 L7 12 L16 2" w={18} h={14} stroke={2.6} />}
    </Tap>
  );
}
