import React, { useCallback, useRef, useState } from 'react';
import { Image, Keyboard, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Tap } from '../components/Tap';
import { ResendCode } from '../components/ResendCode';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import type { CompEl, El, HitEl, InputEl, RectEl, ScreenSpec } from '../types';
import { SCREEN_BY_ID, ROUTES } from '../data/screens';
import { IMAGES } from '../data/images';
import { rowArea } from '../data/rows';
import { center, startsOn, textBeside, textOf, toggleDefault, TOGGLES } from '../data/reading';
import { boxStyle, minHitSlop, useScale } from '../scale';
import { colors, fonts } from '../theme';
import { Canvas } from '../components/Canvas';
import { Header } from '../components/Header';
import { ArrowButton } from '../components/ArrowButton';
import { FigmaText } from '../components/FigmaText';
import { AnswerOption, Checkbox, DidYouKnowButtons, RadioButton, TrueFalseToggle, YesNoToggle } from '../components/Choices';
import { CountrySelect } from '../components/CountrySelect';
import { deviceCountry } from '../data/countries';
import { CodeField, OverlayField, TextField } from '../components/Inputs';
import { FigmaButton } from '../components/Buttons';
import { FreeTrialToggle, InfoCard, PlanCard } from '../components/Cards';
import { NotSureButton } from '../components/NotSureButton';
import { Pick } from '../components/Pick';
import { SelectedCard } from '../components/SelectedCard';
import { Countdown } from '../components/Countdown';
import { LegalText } from '../components/LegalText';
import { DateField, DatePicker, NumberPicker, type DateValue } from '../components/Pickers';
import { useAnswers } from '../state/answers';
import {
  canLeave,
  DATE_RANGE,
  DEFAULT_BIRTH_YEAR,
  EXIT,
  EXIT_BUTTONS,
  fieldError,
  fillName,
  keys,
  PLAN,
  resolveNext,
  shownName,
  START_CYCLE_DAYS,
  START_PERIOD_DAYS,
  TRIAL,
} from '../navigation/flow';

type Props = NativeStackScreenProps<ParamListBase, string>;

/** "None of these" / "None of the above": can't be combined with other answers. */
const NONE = /^none of/i;

function contains(outer: number[], p: number[]) {
  return p[0] >= outer[0] && p[0] <= outer[0] + outer[2] && p[1] >= outer[1] && p[1] <= outer[1] + outer[3];
}

/** What a drawn button says: the text on it, for screen readers. */
function textIn(els: El[], b: number[]) {
  return els
    .filter((e) => e.t === 'text' && contains(b, center(e.b)))
    // Reading order: left to right when side by side, else top to bottom.
    .sort((p, q) => (p.b[1] < q.b[1] + q.b[3] && q.b[1] < p.b[1] + p.b[3] ? p.b[0] - q.b[0] : p.b[1] - q.b[1]))
    .map(textOf)
    .join('. ');
}

/** Shapes exported as vectors carry no radius; cards and pills in this file are rounded. */
function rectStyle(el: RectEl, s: number): ViewStyle {
  const [x, y, w, h] = el.b;
  const stroke = el.st;
  if (h <= 2 || w <= 2) {
    // hairline divider
    const t = Math.max(stroke ? stroke[1] : 1, Math.min(w, h), 1);
    const color = stroke ? stroke[0] : el.fill;
    return h <= 2
      ? { position: 'absolute', left: x * s, top: y * s, width: w * s, height: t * s, backgroundColor: color, opacity: el.op }
      : { position: 'absolute', left: x * s, top: y * s, width: t * s, height: h * s, backgroundColor: color, opacity: el.op };
  }
  let radius: ViewStyle = {};
  if (Array.isArray(el.rad)) {
    radius = {
      borderTopLeftRadius: el.rad[0] * s,
      borderTopRightRadius: el.rad[1] * s,
      borderBottomRightRadius: el.rad[2] * s,
      borderBottomLeftRadius: el.rad[3] * s,
    };
  } else if (typeof el.rad === 'number') {
    radius = { borderRadius: el.rad * s };
  } else if (el.t === 'oval') {
    radius = { borderRadius: (Math.min(w, h) / 2) * s };
  } else if (el.vec) {
    radius = { borderRadius: (h <= 70 ? Math.min(w, h) / 2 : h > 200 ? 22 : 14) * s };
  }
  return {
    ...boxStyle(el.b, s),
    ...radius,
    backgroundColor: el.fill,
    borderColor: stroke?.[0],
    borderWidth: stroke ? stroke[1] * s : 0,
    opacity: el.op,
  };
}

/** How long Save and Login show their spinner before moving on. */
const SAVE_MS = 600;
/** How long a newly selected card shows before its page opens. */
const SELECT_MS = 250;

export function SpecScreen({ route, navigation }: Props) {
  const spec = SCREEN_BY_ID[route.name];
  if (!spec) return null;
  return (
    <Canvas background={spec.fill ?? '#ffffff'}>
      <ScreenBody spec={spec} navigation={navigation} />
    </Canvas>
  );
}

function ScreenBody({ spec, navigation }: { spec: ScreenSpec; navigation: Props['navigation'] }) {
  const s = useScale();
  const { answers, setAnswer } = useAnswers();
  const id = spec.id;
  const els = spec.els;

  // One navigation per visit: a second quick tap (on any button) is ignored until this screen shows again.
  const leaving = useRef(false);
  // Index of a Save/Login button showing its spinner.
  const [saving, setSaving] = useState<number | null>(null);
  useFocusEffect(
    useCallback(() => {
      leaving.current = false;
      setSaving(null);
    }, []),
  );

  const go = (target?: string) => {
    if (!target || leaving.current) return;
    Keyboard.dismiss();
    if (target === 'BACK') {
      if (navigation.canGoBack()) {
        leaving.current = true;
        navigation.goBack();
      }
      return;
    }
    if (!ROUTES.has(target)) {
      console.warn(`[PeakDay] No screen named "${target}"`);
      return;
    }
    leaving.current = true;
    navigation.push(target);
  };

  // ----- per-screen groups -----
  const radios = els.map((e, i) => ({ e, i })).filter((x) => x.e.t === 'comp' && x.e.c === 'Radio Button');
  const radioDefault = Math.max(0, radios.findIndex((x) => startsOn(x.e)));
  const radioValue = (answers[keys.radio(id)] as number | undefined) ?? radioDefault;

  const options = els.map((e, i) => ({ e, i })).filter((x) => x.e.t === 'comp' && x.e.c === 'Answer Option');
  const linkedOptions = options.filter((x) => x.e.go);
  const linkedDefault = Math.max(0, linkedOptions.findIndex((x) => startsOn(x.e)));
  const linkedValue = (answers[keys.choice(id)] as number | undefined) ?? linkedDefault;

  const toggles = els.map((e, i) => ({ e, i })).filter((x) => x.e.t === 'comp' && TOGGLES.has(x.e.c));
  const toggleValue = (n: number) => {
    const t = toggles[n];
    if (!t) return '';
    return (answers[keys.toggle(id, n)] as string | undefined) ?? toggleDefault((t.e as CompEl).c);
  };


  // Rows that hold a radio button: the whole row is the button, and Next follows the row picked last.
  const rowOf = (n: number) => els.find((r) => r.t === 'row' && radios[n] && contains(r.b, center(radios[n].e.b)));

  // Cards that show which one is selected (D4). One starts selected, and Next follows the selection.
  const cards = els.filter((e): e is HitEl => e.t === 'hit' && !!e.sel);
  const card = cards.find((e) => e.go === answers[keys.choice(id)]) ?? cards.find((e) => e.sel === 'on');
  const inCard = (e: El) => !!card && contains(card.b, center(e.b));

  const pressCard = (el: HitEl) => {
    if (leaving.current) return;
    // Hold other taps until the page opens, so the card shown is always the one that was followed.
    leaving.current = true;
    setAnswer(keys.choice(id), el.go);
    setTimeout(() => {
      leaving.current = false;
      go(el.go);
    }, SELECT_MS);
  };

  /** Answer Options without a link: one answer or several, as the screen says. */
  const openOptions = options.filter((x) => !x.e.go);
  const optionOn = (o: { e: El; i: number }) => {
    // SQ5 "Other" belongs to the radio buttons above it.
    if (id === 'SQ5 Student Q1') return radioValue === -1;
    return (answers[keys.option(id, o.i)] as boolean | undefined) ?? startsOn(o.e);
  };
  const pressOption = (o: { e: El; i: number }) => {
    if (id === 'SQ5 Student Q1') return setAnswer(keys.radio(id), -1);
    const on = spec.single ? true : !optionOn(o);
    const isNone = (x: { e: El }) => NONE.test((x.e as CompEl).tx?.Label ?? '');
    for (const x of openOptions) {
      if (x.i === o.i) setAnswer(keys.option(id, x.i), on);
      else if (on && (spec.single || isNone(o) || isNone(x))) setAnswer(keys.option(id, x.i), false);
      else setAnswer(keys.option(id, x.i), optionOn(x));
    }
  };

  const visited = (name: string) => navigation.getState().routes.some((r) => r.name === name);
  const name = shownName(answers, id, visited);
  const ready = canLeave(id, answers);

  const screenText = els
    .filter((e) => e.t === 'text')
    .map((e) => (typeof (e as { s: unknown }).s === 'string' ? (e as { s: string }).s : ''))
    .join(' ')
    .toLowerCase();

  const ctx = { answers, toggle: toggleValue, radio: () => radioValue, visited };

  const onNext = (el: El) => {
    const fallback = (linkedOptions.length ? linkedOptions[linkedValue]?.e.go : (card ?? rowOf(radioValue))?.go) ?? el.go;
    go(resolveNext(id, ctx, fallback));
  };

  /** Where a Figma button goes. Buttons with no link in the file get the screen's own next step. */
  const buttonTarget = (el: CompEl): string | undefined => {
    if (el.go) return el.go;
    if (EXIT_BUTTONS[id]) return EXIT;
    if (el.c === 'Button / View All Plans') return 'T28 Payment Plans';
    if (el.c === 'Button / Save') return saveTarget();
    return undefined;
  };

  /** Save moves on, like Next. */
  function saveTarget() {
    const next = els.find((e) => e.t === 'next');
    return next ? resolveNext(id, ctx, next.go) : undefined;
  }

  const date = answers[keys.date(id)] as DateValue | undefined;

  let inputN = 0;
  let checkN = 0;
  let numberN = 0;

  const render = (el: El, i: number) => {
    switch (el.t) {
      case 'text':
        if (el.s === 'RESEND CODE') {
          // Sending a new code also clears the old one from the code field (the screen's only input).
          return <ResendCode key={i} b={el.b} onSend={() => setAnswer(keys.input(id, 0), '')} />;
        }
        if (el.go) {
          return (
            <Tap key={i} navigates hitSlop={minHitSlop(el.b, s)} onPress={() => go(el.go)} style={boxStyle(el.b, s)} accessibilityRole="link">
              <View style={{ position: 'absolute', left: -el.b[0] * s, top: -el.b[1] * s }}>
                <FigmaText b={el.b} s={el.s} f={el.f} al={el.al} opacity={el.op} />
              </View>
            </Tap>
          );
        }
        if (typeof el.s === 'string' && el.s.includes('<<Name>>')) {
          // Names are longer or shorter than the placeholder: use the full line.
          return <FigmaText key={i} b={[el.b[0], el.b[1], 414 - 2 * el.b[0], el.b[3]]} s={fillName(el.s, name)} f={el.f} al={el.al} opacity={el.op} />;
        }
        return <FigmaText key={i} b={el.b} s={el.s} f={el.f && inCard(el) ? { ...el.f, c: colors.white } : el.f} al={el.al} opacity={el.op} />;
      case 'img': {
        const img = (
          <Image
            source={IMAGES[el.a]}
            resizeMode="stretch"
            style={{ width: '100%', height: '100%', opacity: el.op }}
            accessibilityIgnoresInvertColors
          />
        );
        if (!el.go) {
          // Pictures never take taps: many have large see-through edges that reach over other buttons.
          return (
            <View key={i} pointerEvents="none" style={boxStyle(el.b, s)}>
              {img}
            </View>
          );
        }
        return (
          <Tap key={i} navigates hitSlop={minHitSlop(el.b, s)} disabled={!!el.submit && !ready} onPress={() => go(el.go)} style={boxStyle(el.b, s)} accessibilityRole="button" accessibilityLabel={textIn(els, el.b)}>
            {img}
          </Tap>
        );
      }
      case 'rect':
      case 'oval':
        if (card && el.b.join() === card.b.join()) return <SelectedCard key={i} b={el.b} />;
        // The card's divider turns white with it.
        if (el.b[2] <= 2 && el.st && inCard(el)) return <View key={i} pointerEvents="none" style={rectStyle({ ...el, op: 1, st: [colors.white, el.st[1]] }, s)} />;
        // The picture's circle is see-through: keep it pale on the dark card.
        if (el.op !== undefined && inCard(el)) {
          return (
            <View key={i} pointerEvents="none" style={rectStyle({ ...el, op: 1, fill: colors.white }, s)}>
              <View style={{ ...StyleSheet.absoluteFill, borderRadius: rectStyle(el, s).borderRadius, backgroundColor: el.fill, opacity: el.op }} />
            </View>
          );
        }
        return <View key={i} pointerEvents="none" style={rectStyle(el, s)} />;
      case 'hit':
        if (el.sel) {
          return <Tap key={i} navigates shade={14 * s} shrink={false} hitSlop={minHitSlop(el.b, s)} accessibilityRole="radio" accessibilityState={{ selected: el === card }} accessibilityLabel={textIn(els, el.b)} onPress={() => pressCard(el)} style={boxStyle(el.b, s)} />;
        }
        return <Tap key={i} navigates shade={(el.rad ?? 12) * s} shrink={false} hitSlop={minHitSlop(el.b, s)} accessibilityRole="button" accessibilityLabel={textIn(els, el.b)} onPress={() => go(el.go)} style={boxStyle(el.b, s)} />;
      case 'pick': {
        const k = el.plan ? PLAN : keys.pick(id);
        const picked = answers[k] as string | string[] | undefined;
        const list = Array.isArray(picked) ? picked : picked ? [picked] : [];
        const on = list.includes(el.v);
        return (
          <Pick
            key={i}
            b={el.b}
            label={el.label}
            multi={!!el.multi}
            tag={!!el.plan}
            selected={on}
            onPress={() => setAnswer(k, !el.multi ? el.v : on ? list.filter((v) => v !== el.v) : [...list.filter((v) => v !== el.not), el.v])}
          />
        );
      }
      case 'timer':
        return <Countdown key={i} b={el.b} />;
      case 'legal':
        return <LegalText key={i} b={el.b} doc={el.doc} />;
      case 'row': {
        const n = radios.findIndex((r) => contains(el.b, center(r.e.b)));
        return (
          <Tap
            key={i}
            navigates
            shade={14 * s}
            shrink={false}
            accessibilityRole={n >= 0 ? 'radio' : 'button'}
            accessibilityState={n >= 0 ? { selected: radioValue === n } : undefined}
            accessibilityLabel={textIn(els, el.b)}
            onPress={() => {
              if (n >= 0) setAnswer(keys.radio(id), n);
              setAnswer(keys.choice(id), el.go);
              setTimeout(() => go(el.go), 120);
            }}
            style={boxStyle(el.b, s)}
          />
        );
      }
      case 'next':
        return (
          <ArrowButton key={i} direction="next" x={el.b[0]} y={el.b[1]} disabled={!!el.dis || !ready} onPress={() => onNext(el)} />
        );
      case 'back':
        return <ArrowButton key={i} direction="back" x={el.b[0]} y={el.b[1]} onPress={() => go('BACK')} />;
      case 'input':
        return renderInput(el, i, inputN++);
      case 'comp':
        return renderComp(el, i);
    }
  };

  const renderInput = (el: InputEl, i: number, n: number) => {
    const k = keys.input(id, n);
    const value = (answers[k] as string | undefined) ?? '';
    return (
      <OverlayField
        key={i}
        b={el.b}
        placeholder={el.ph}
        f={el.f}
        overlay={el.overlay}
        value={value}
        secure={el.ph === 'PASSWORD'}
        eye={!!el.eye}
        left={el.al === 'L'}
        error={fieldError(id, el.ph, value)}
        onChangeText={(v) => setAnswer(k, v)}
      />
    );
  };

  const renderComp = (el: CompEl, i: number) => {
    const label = el.tx?.Label ?? '';
    switch (el.c) {
      case 'Radio Button': {
        const n = radios.findIndex((r) => r.i === i);
        const dot = <RadioButton key={i} b={el.b} selected={radioValue === n} label={textBeside(els, el.b)} area={rowOf(n) ? undefined : rowArea(els, el)} onPress={() => setAnswer(keys.radio(id), n)} />;
        // Inside a row, the row is the button.
        return rowOf(n) ? (
          <View key={i} pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
            {dot}
          </View>
        ) : (
          dot
        );
      }
      case 'Answer Option': {
        if (el.go) {
          const n = linkedOptions.findIndex((r) => r.i === i);
          return (
            <AnswerOption
              key={i}
              b={el.b}
              area={rowArea(els, el)}
              dot={el.dot}
              text={el.lb}
              size={el.sz}
              label={label}
              selected={linkedValue === n}
              single
              navigates
              onPress={() => {
                setAnswer(keys.choice(id), n);
                setTimeout(() => go(el.go), 120);
              }}
            />
          );
        }
        const single = !!spec.single || id === 'SQ5 Student Q1';
        return <AnswerOption key={i} b={el.b} area={rowArea(els, el)} dot={el.dot} text={el.lb} size={el.sz} label={label} single={single} selected={optionOn({ e: el, i })} onPress={() => pressOption({ e: el, i })} />;
      }
      case 'Yes No Toggle':
      case 'Yes No Toggle 2': {
        const n = toggles.findIndex((t) => t.i === i);
        return (
          <YesNoToggle
            key={i}
            b={el.b}
            labels={{ no: el.tx?.['Label NO'], yes: el.tx?.['Label YES'] }}
            value={toggleValue(n) as 'yes' | 'no'}
            onChange={(v) => {
              setAnswer(keys.toggle(id, n), v);
              const target = el.igo?.[v === 'yes' ? 'Label YES' : 'Label NO'];
              if (target) setTimeout(() => go(target), 150);
            }}
          />
        );
      }
      case 'Button / Did You Know': {
        const n = toggles.findIndex((t) => t.i === i);
        return (
          <DidYouKnowButtons
            key={i}
            b={el.b}
            value={toggleValue(n) as 'really' | 'knew' | ''}
            onChange={(v) => setAnswer(keys.toggle(id, n), v)}
          />
        );
      }
      case 'True False Toggle': {
        const n = toggles.findIndex((t) => t.i === i);
        return (
          <TrueFalseToggle
            key={i}
            b={el.b}
            value={toggleValue(n) as 'true' | 'false'}
            onChange={(v) => setAnswer(keys.toggle(id, n), v)}
          />
        );
      }
      case 'Checkbox': {
        const k = keys.check(id, checkN++);
        const checked = !!answers[k];
        return <Checkbox key={i} b={el.b} checked={checked} label={textBeside(els, el.b)} onPress={() => setAnswer(k, !checked)} />;
      }
      case 'Text Input': {
        const k = keys.input(id, inputN++);
        return (
          <TextField
            key={i}
            b={el.b}
            placeholder={el.tx?.Value ?? ''}
            value={(answers[k] as string | undefined) ?? ''}
            onChangeText={(v) => setAnswer(k, v)}
          />
        );
      }
      case 'Country Select': {
        // Starts with the country of the phone's region setting.
        const k = keys.input(id, inputN++);
        return <CountrySelect key={i} b={el.b} value={(answers[k] as string | undefined) ?? deviceCountry()} onChange={(v) => setAnswer(k, v)} />;
      }
      case 'Text Input / Code': {
        const k = keys.input(id, inputN++);
        return (
          <CodeField key={i} b={el.b} value={(answers[k] as string | undefined) ?? ''} onChangeText={(v) => setAnswer(k, v)} />
        );
      }
      case 'Info Card':
        return <InfoCard key={i} b={el.b} text={el.tx?.Text ?? ''} />;
      case 'Plan Card': {
        const featured = (el.v ?? '').includes('Featured');
        const plan = featured ? 'yearly' : 'monthly';
        return (
          <PlanCard
            key={i}
            b={el.b}
            featured={featured}
            selected={answers[PLAN] === plan}
            tx={el.tx ?? {}}
            onPress={() => setAnswer(PLAN, plan)}
          />
        );
      }
      case 'Free Trial Toggle': {
        // Off until the user turns it on, then the same on every plan screen.
        const on = !!answers[TRIAL];
        return <FreeTrialToggle key={i} b={el.b} on={on} tx={el.tx ?? {}} onToggle={() => setAnswer(TRIAL, !on)} />;
      }
      case 'Date Field':
        return <DateField key={i} b={el.b} value={date} />;
      case 'Date Picker':
        return <DatePicker key={i} b={el.b} value={date} range={DATE_RANGE[id]} onChange={(v) => {
          setAnswer(keys.date(id), v);
          setAnswer(keys.unsure(id), false);
        }} />;
      case 'Not Sure Button':
        return (
          <NotSureButton
            key={i}
            b={el.b}
            selected={!!answers[keys.unsure(id)]}
            onPress={() => {
              setAnswer(keys.unsure(id), true);
              setAnswer(keys.date(id), undefined);
              setAnswer(keys.number(id, 0), undefined);
            }}
          />
        );
      case 'Number Picker Card': {
        const k = keys.number(id, numberN++);
        const value = answers[k] as number | undefined;
        const cycle = screenText.includes('between') || screenText.includes('cycle');
        const [min, max, start] = cycle ? [15, 60, START_CYCLE_DAYS] : [1, 15, START_PERIOD_DAYS];
        return (
          <React.Fragment key={i}>
            <NumberPicker
              b={el.b}
              min={min}
              max={max}
              value={value}
              start={start}
              onChange={(v) => {
                setAnswer(k, v);
                setAnswer(keys.unsure(id), false);
              }}
              label={cycle ? 'Days between periods' : 'Days of period'}
            />
            {value === undefined && (
              <Text
                allowFontScaling={false}
                style={{
                  position: 'absolute',
                  left: el.b[0] * s,
                  top: (el.b[1] + el.b[3] + 12) * s,
                  width: el.b[2] * s,
                  textAlign: 'center',
                  fontFamily: fonts.lato,
                  fontSize: 15 * s,
                  lineHeight: 18 * s,
                  color: colors.ink,
                }}
              >
                Scroll or tap to choose a number
              </Text>
            )}
          </React.Fragment>
        );
      }
      case 'Year Picker': {
        const k = keys.year(id);
        return (
          <NumberPicker
            key={i}
            b={el.b}
            min={1940}
            max={new Date().getFullYear()}
            value={(answers[k] as number | undefined) ?? DEFAULT_BIRTH_YEAR}
            onChange={(v) => setAnswer(k, v)}
            label="Year of birth"
            look="year"
          />
        );
      }
      default:
        if (el.c.startsWith('Button / ')) {
          const target = buttonTarget(el);
          // Save and Login stand for work that takes a moment: show the spinner, then move on.
          const waits = el.c === 'Button / Save' || el.c === 'Button / Login';
          return (
            <FigmaButton
              key={i}
              kind={el.c}
              b={el.b}
              label={label}
              navigates={!!target && !waits}
              disabled={!ready}
              loading={saving === i}
              onPress={() => {
                if (!target) return;
                if (!waits) return go(target);
                setSaving(i);
                setTimeout(() => go(target), SAVE_MS);
              }}
            />
          );
        }
        console.warn(`[PeakDay] Unhandled component ${el.c} on ${id}`);
        return null;
    }
  };

  return (
    <>
      {spec.bg && spec.bgb && (
        <Image source={IMAGES[spec.bg]} resizeMode="stretch" style={boxStyle(spec.bgb, s)} accessibilityIgnoresInvertColors />
      )}
      {els.some((e) => e.t === 'input' || (e.t === 'comp' && e.c.startsWith('Text Input'))) && (
        // Tapping outside a field closes the keyboard.
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={Keyboard.dismiss} />
      )}
      {els.map(render)}
      {spec.header && (
        <Header
          step={spec.header.step}
          showBar={!spec.header.noBar}
          showBack={!spec.header.noBack}
          onBack={() => go('BACK')}
        />
      )}
    </>
  );
}
