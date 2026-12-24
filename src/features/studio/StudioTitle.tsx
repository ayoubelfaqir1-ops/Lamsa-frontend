import type { ReactNode } from 'react';
import { Link } from 'react-router';

export function StudioTitle({ title, intro, action, back }: { title: string; intro?: ReactNode; action?: ReactNode; back?: { to: string; label: string } }) {
  return (
    <header className="mb-7 lg:mb-9">
      {back && <Link to={back.to} className="link-caps mb-3 inline-block py-2">{back.label}</Link>}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div>
          <h1 className="title text-2xl leading-[1.12] md:text-[1.85rem]">{title}</h1>
          {intro && <p className="mt-1.5 max-w-2xl text-mute">{intro}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}
