import React, { useCallback, useRef, useState } from 'react';
import { Image, View, type ViewStyle } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Tap } from '../components/Tap';
import { ResendCode } from '../components/ResendCode';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ParamListBase } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import type { CompEl, El, InputEl, RectEl, ScreenSpec } from '../types';
import { SCREEN_BY_ID, ROUTES } from '../data/screens';
import { IMAGES } from '../data/images';
import { boxStyle, minHitSlop, useScale } from '../scale';
import { Canvas } from '../components/Canvas';
import { Header } from '../components/Header';
import { ArrowButton } from '../components/ArrowButton';
import { FigmaText } from '../components/FigmaText';
import { AnswerOption, Checkbox, DidYouKnowToggle, RadioButton, TrueFalseToggle, YesNoToggle } from '../components/Choices';
import { CodeField, OverlayField, TextField } from '../components/Inputs';
import { FigmaButton } from '../components/Buttons';
import { FreeTrialToggle, InfoCard, PlanCard } from '../components/Cards';
import { DateField, DatePicker, NumberPicker, type DateValue } from '../components/Pickers';
import { useAnswers } from '../state/answers';
import { DEFAULT_BIRTH_YEAR, EXIT, EXIT_BUTTONS, keys, resolveNext } from '../navigation/flow';

type Props = NativeStackScreenProps<ParamListBase, string>;

const TOGGLES = new Set(['Yes No Toggle', 'Yes No Toggle 2', 'Button / Did You Know', 'True False Toggle']);
const DEFAULT_DATE: DateValue = { y: 2026, m: 5, d: 15 };

function toggleDefault(c: string) {
  if (c === 'Button / Did You Know') return 'knew';
  if (c === 'True False Toggle') return 'false';
  return 'yes';
}

function center(b: number[]) {
  return [b[0] + b[2] / 2, b[1] + b[3] / 2];
}

function contains(outer: number[], p: number[]) {
  return p[0] >= outer[0] && p[0] <= outer[0] + outer[2] && p[1] >= outer[1] && p[1] <= outer[1] + outer[3];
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

export function SpecScreen({ route, navigation }: Props) {
  const spec = SCREEN_BY_ID[route.name];
  if (!spec) return null;
  return (
    <Canvas background={spec.fill ?? '#ffffff'}>
      <StatusBar style="dark" />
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
  const radioDefault = Math.max(0, radios.findIndex((x) => (x.e as CompEl).v === 'State=Selected'));
  const radioValue = (answers[keys.radio(id)] as number | undefined) ?? radioDefault;

  const options = els.map((e, i) => ({ e, i })).filter((x) => x.e.t === 'comp' && x.e.c === 'Answer Option');
  const linkedOptions = options.filter((x) => x.e.go);
  const linkedDefault = Math.max(0, linkedOptions.findIndex((x) => (x.e as CompEl).v === 'State=Selected'));
  const linkedValue = (answers[keys.choice(id)] as number | undefined) ?? linkedDefault;

  const toggles = els.map((e, i) => ({ e, i })).filter((x) => x.e.t === 'comp' && TOGGLES.has(x.e.c));
  const toggleValue = (n: number) => {
    const t = toggles[n];
    if (!t) return '';
    return (answers[keys.toggle(id, n)] as string | undefined) ?? toggleDefault((t.e as CompEl).c);
  };

  const plans = els.map((e, i) => ({ e, i })).filter((x) => x.e.t === 'comp' && x.e.c === 'Plan Card');
  const planValue = answers[keys.plan(id)] as number | undefined;

  const screenText = els
    .filter((e) => e.t === 'text')
    .map((e) => (typeof (e as { s: unknown }).s === 'string' ? (e as { s: string }).s : ''))
    .join(' ')
    .toLowerCase();

  const ctx = { answers, toggle: toggleValue, radio: () => radioValue };

  const onNext = (el: El) => {
    const fallback = linkedOptions.length ? linkedOptions[linkedValue]?.e.go : el.go ?? spec.go;
    go(resolveNext(id, ctx, fallback));
  };

  /** Where a Figma button goes. Buttons with no link in the file get the screen's own next step. */
  const buttonTarget = (el: CompEl): string | undefined => {
    if (el.go) return el.go;
    if (EXIT_BUTTONS[id]) return EXIT;
    if (el.c === 'Button / View All Plans') return 'T28 Payment Plans';
    if (el.c === 'Button / Save') {
      const next = els.find((e) => e.t === 'next');
      return next ? resolveNext(id, ctx, next.go ?? spec.go) : undefined;
    }
    return undefined;
  };

  const date = (answers[keys.date(id)] as DateValue | undefined) ?? DEFAULT_DATE;

  let inputN = 0;
  let checkN = 0;
  let numberN = 0;
  let trialN = 0;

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
        return <FigmaText key={i} b={el.b} s={el.s} f={el.f} al={el.al} opacity={el.op} />;
      case 'img': {
        const img = (
          <Image
            source={IMAGES[el.a]}
            resizeMode="stretch"
            style={[el.go ? { width: '100%', height: '100%' } : boxStyle(el.b, s), { opacity: el.op }]}
            accessibilityIgnoresInvertColors
          />
        );
        if (!el.go) return React.cloneElement(img, { key: i });
        return (
          <Tap key={i} navigates hitSlop={minHitSlop(el.b, s)} onPress={() => go(el.go)} style={boxStyle(el.b, s)} accessibilityRole="button">
            {img}
          </Tap>
        );
      }
      case 'rect':
      case 'oval':
        return <View key={i} pointerEvents="none" style={rectStyle(el, s)} />;
      case 'hit':
        return <Tap key={i} navigates shade={12 * s} shrink={false} hitSlop={minHitSlop(el.b, s)} accessibilityRole="button" onPress={() => go(el.go)} style={boxStyle(el.b, s)} />;
      case 'row':
        return (
          <Tap
            key={i}
            navigates
            shade={14 * s}
            shrink={false}
            accessibilityRole="button"
            onPress={() => {
              const n = radios.findIndex((r) => contains(el.b, center(r.e.b)));
              if (n >= 0) setAnswer(keys.radio(id), n);
              setAnswer(keys.choice(id), el.go);
              setTimeout(() => go(el.go), 120);
            }}
            style={boxStyle(el.b, s)}
          />
        );
      case 'next':
        return (
          <ArrowButton key={i} direction="next" x={el.b[0]} y={el.b[1]} disabled={!!el.dis} onPress={() => onNext(el)} />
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
        onChangeText={(v) => setAnswer(k, v)}
      />
    );
  };

  const renderComp = (el: CompEl, i: number) => {
    const label = el.tx?.Label ?? '';
    switch (el.c) {
      case 'Radio Button': {
        const n = radios.findIndex((r) => r.i === i);
        return <RadioButton key={i} b={el.b} selected={radioValue === n} onPress={() => setAnswer(keys.radio(id), n)} />;
      }
      case 'Answer Option': {
        if (el.go) {
          const n = linkedOptions.findIndex((r) => r.i === i);
          return (
            <AnswerOption
              key={i}
              b={el.b}
              label={label}
              selected={linkedValue === n}
              navigates
              onPress={() => {
                setAnswer(keys.choice(id), n);
                setTimeout(() => go(el.go), 120);
              }}
            />
          );
        }
        const k = keys.option(id, i);
        const selected = (answers[k] as boolean | undefined) ?? el.v === 'State=Selected';
        return <AnswerOption key={i} b={el.b} label={label} selected={selected} onPress={() => setAnswer(k, !selected)} />;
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
          <DidYouKnowToggle
            key={i}
            b={el.b}
            value={toggleValue(n) as 'really' | 'knew'}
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
        return <Checkbox key={i} b={el.b} checked={checked} onPress={() => setAnswer(k, !checked)} />;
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
      case 'Text Input / Code': {
        const k = keys.input(id, inputN++);
        return (
          <CodeField key={i} b={el.b} value={(answers[k] as string | undefined) ?? ''} onChangeText={(v) => setAnswer(k, v)} />
        );
      }
      case 'Info Card':
        return <InfoCard key={i} b={el.b} text={el.tx?.Text ?? ''} />;
      case 'Plan Card': {
        const n = plans.findIndex((p) => p.i === i);
        return (
          <PlanCard
            key={i}
            b={el.b}
            featured={(el.v ?? '').includes('Featured')}
            selected={planValue === n}
            tx={el.tx ?? {}}
            onPress={() => setAnswer(keys.plan(id), n)}
          />
        );
      }
      case 'Free Trial Toggle': {
        const k = keys.trial(id, trialN++);
        const on = (answers[k] as boolean | undefined) ?? (el.v ?? '').includes('On');
        return <FreeTrialToggle key={i} b={el.b} on={on} tx={el.tx ?? {}} onToggle={() => setAnswer(k, !on)} />;
      }
      case 'Date Field':
        return <DateField key={i} b={el.b} value={date} />;
      case 'Date Picker':
        return <DatePicker key={i} b={el.b} value={date} onChange={(v) => setAnswer(keys.date(id), v)} />;
      case 'Number Picker Card': {
        const k = keys.number(id, numberN++);
        const cycle = screenText.includes('between') || screenText.includes('cycle');
        const [min, max, def] = cycle ? [15, 60, 28] : [1, 15, 5];
        return (
          <NumberPicker
            key={i}
            b={el.b}
            min={min}
            max={max}
            value={(answers[k] as number | undefined) ?? def}
            onChange={(v) => setAnswer(k, v)}
            label={cycle ? 'Days between periods' : 'Days of period'}
          />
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
      {spec.go && (
        // Prototype "on tap" on the whole frame.
        <Tap navigates shrink={false} accessibilityLabel="Continue" onPress={() => go(spec.go)} style={boxStyle([0, 0, 414, 896], s)} />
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
