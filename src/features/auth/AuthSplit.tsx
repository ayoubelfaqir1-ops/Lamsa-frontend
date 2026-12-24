import type { ReactNode } from 'react';

/** Form on one side, a workshop photo on the other. The photo is hidden on phones. */
export function AuthSplit({ photo, title, intro, children }: { photo: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid lg:grid-cols-2">
      <div className="page-x flex justify-center py-10 md:py-16">
        <div className="w-full max-w-[440px]">
          <h1 className="title-page text-center">{title}</h1>
          {intro && <div className="reading mt-3 text-center text-balance">{intro}</div>}
          <div className="mt-7">{children}</div>
        </div>
      </div>
      <img src={`/samples/${photo}.jpg`} alt="" className="hidden h-full min-h-[640px] w-full object-cover lg:block" />
    </div>
  );
}
