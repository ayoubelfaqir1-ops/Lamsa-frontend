import { useState } from 'react';
import { Field } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';
import { PASSWORD_RULES } from '@/lib/useForm';

type FieldProps = Omit<Parameters<typeof Field>[0], 'label'>;

/** New password, its rules ticked as you type, and the repeat field. */
export function PasswordFields({ password, repeat, isNew = false }: { password: FieldProps; repeat: FieldProps; isNew?: boolean }) {
  const [shown, setShown] = useState(false);
  const type = shown ? 'text' : 'password';
  return (
    <>
      <div>
        <Field label={isNew ? 'New password' : 'Password'} type={type} autoComplete="new-password" {...password} />
        <ul className="mt-3 grid gap-1 text-[0.9375rem]">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(String(password.value ?? ''));
            return (
              <li key={rule.label} className={cx('flex items-center gap-2.5', !met && 'text-mute')}>
                <span className="flex w-4 justify-center" aria-hidden="true">
                  {met ? <Icon name="check" size={16} /> : '–'}
                </span>
                {rule.label}
                {met && <span className="sr-only">, done</span>}
              </li>
            );
          })}
        </ul>
      </div>
      <Field label={isNew ? 'Repeat the new password' : 'Repeat the password'} type={type} autoComplete="new-password" {...repeat} />
      <button type="button" className="link-caps min-h-11 justify-self-start" onClick={() => setShown(!shown)}>
        {shown ? 'Hide password' : 'Show password'}
      </button>
    </>
  );
}
