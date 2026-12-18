import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

/** Local, in-memory answers for the whole onboarding. No backend. */
export type Answers = Record<string, unknown>;

type Ctx = {
  answers: Answers;
  setAnswer: (key: string, value: unknown) => void;
  reset: () => void;
};

const AnswersContext = createContext<Ctx | null>(null);

export function AnswersProvider({ children }: { children: React.ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({});
  const setAnswer = useCallback((key: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);
  const reset = useCallback(() => setAnswers({}), []);
  const value = useMemo(() => ({ answers, setAnswer, reset }), [answers, setAnswer, reset]);
  return <AnswersContext.Provider value={value}>{children}</AnswersContext.Provider>;
}

export function useAnswers() {
  const ctx = useContext(AnswersContext);
  if (!ctx) throw new Error('useAnswers must be used inside AnswersProvider');
  return ctx;
}

/** Read/write one answer, falling back to the design's default until the user changes it. */
export function useAnswer<T>(key: string, fallback: T): [T, (v: T) => void] {
  const { answers, setAnswer } = useAnswers();
  const value = (key in answers ? answers[key] : fallback) as T;
  return [value, (v: T) => setAnswer(key, v)];
}
