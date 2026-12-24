import { useState, type ChangeEvent, type FormEvent } from 'react';
import { ApiError } from '@/api/client';

type Values = Record<string, string>;
type Rule<T> = (value: string, all: T) => string | undefined;
type Input = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Text form state. Rules run on submit, then on every change once a submit has failed.
 * Laravel validation errors land on the field with the same name.
 */
export function useForm<T extends Values>(initial: T, rules: Partial<Record<keyof T, Rule<T>>> = {}) {
  const [values, setValues] = useState(initial);
  const [tried, setTried] = useState(false);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const localError = (name: keyof T) => rules[name]?.(values[name], values);
  const errorOf = (name: keyof T) => serverErrors[name as string] ?? (tried ? localError(name) : undefined);

  function set(name: keyof T, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setServerErrors((current) => {
      const rest = { ...current };
      delete rest[name as string];
      return rest;
    });
  }

  const field = (name: keyof T & string) => ({
    name,
    value: values[name],
    error: errorOf(name),
    onChange: (event: ChangeEvent<Input>) => set(name, event.target.value),
  });

  const submit = (send: (values: T) => Promise<unknown>) => async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setTried(true);
    setFormError('');
    if ((Object.keys(rules) as (keyof T)[]).some(localError)) {
      setFormError('Some fields still need an answer.');
      return;
    }
    setBusy(true);
    setServerErrors({});
    try {
      await send(values);
      setTried(false);
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      setServerErrors(error.fields);
      const shown = Object.keys(error.fields).some((name) => name in values);
      setFormError(shown ? 'Check the marked fields.' : error.message);
    } finally {
      setBusy(false);
    }
  };

  const reset = (next: T = initial) => {
    setValues(next);
    setTried(false);
    setServerErrors({});
    setFormError('');
  };

  return { values, set, field, submit, reset, busy, formError };
}

export const required = (message: string) => (value: string) => (value.trim() ? undefined : message);
export const email = (value: string) => (/^\S+@\S+\.\S+$/.test(value.trim()) ? undefined : 'Enter your email, like name@mail.com.');

/** Same rules as the API: 8 characters, a capital and a small letter, a number. */
export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
  { label: 'A capital and a small letter', test: (value: string) => /\p{Lu}/u.test(value) && /\p{Ll}/u.test(value) },
  { label: 'A number', test: (value: string) => /\d/.test(value) },
];
export const newPassword = (value: string) =>
  PASSWORD_RULES.every((rule) => rule.test(value)) ? undefined : 'Choose a password that follows the three rules.';
export const samePassword = (value: string, all: { password: string }) =>
  value === all.password ? undefined : 'The two passwords are different.';
