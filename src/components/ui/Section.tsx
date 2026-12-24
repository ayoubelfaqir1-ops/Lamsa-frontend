import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/lib/cx';

/** A page section: centred title, the content under it, and an optional link below. */
export function Section({
  title,
  intro,
  link,
  line = true,
  children,
}: {
  title?: string;
  intro?: ReactNode;
  link?: { to: string; label: string };
  line?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="page-x">
      <div className={cx('mx-auto max-w-page py-12 md:py-20', line && 'border-t border-line')}>
        {title && (
          <div className="mb-6 flex flex-col items-center gap-2.5 text-center md:mb-9">
            <h2 className="title-section">{title}</h2>
            {intro && <p className="max-w-lg text-balance text-mute">{intro}</p>}
          </div>
        )}
        {children}
        {link && (
          <div className="mt-7 text-center md:mt-11">
            <Link to={link.to} className="link-caps inline-block py-2.5">
              {link.label}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export function PageBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="page-x">
      <div className={cx('mx-auto max-w-page pt-5 pb-16 md:pt-8 md:pb-24', className)}>{children}</div>
    </div>
  );
}

export function PageTitle({ children, intro }: { children: ReactNode; intro?: ReactNode }) {
  return (
    <div className="mb-7 text-center md:mb-10">
      <h1 className="title-page">{children}</h1>
      {intro && <p className="reading mx-auto mt-3.5 max-w-2xl text-balance">{intro}</p>}
    </div>
  );
}

export function Crumbs({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3 md:mb-5">
      <ol className="flex flex-wrap gap-x-2 text-[0.9375rem]">
        {[{ label: 'Home', to: '/' }, ...trail].map((step, index, all) => (
          <li key={step.label} className="flex gap-2">
            {step.to && index < all.length - 1 ? (
              <Link to={step.to} className="text-mute hover:text-ink">
                {step.label}
              </Link>
            ) : (
              <span aria-current="page">{step.label}</span>
            )}
            {index < all.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Three short points in a row, centred. */
export function Points({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="grid gap-7 text-center text-balance md:grid-cols-3 md:gap-6">
      {items.map((item) => (
        <div key={item.title}>
          <h3 className="text-[1.0625rem] font-semibold">{item.title}</h3>
          <p className="mt-1.5 text-mute">{item.text}</p>
        </div>
      ))}
    </div>
  );
}
