import { useEffect, useRef, useState } from 'react';
import { ButtonLink } from '@/components/ui/Button';

/** Lantern video over the whole first screen. The still photo shows until the video can play. */
export function Hero() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const film = video.current;
    if (!film || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    film.src = window.matchMedia('(max-width: 640px)').matches ? '/video/hero-phone.mp4' : '/video/hero-wide.mp4';
    film.play().catch(() => undefined);
  }, []);

  function toggle() {
    const film = video.current;
    if (!film) return;
    if (!film.src) film.src = '/video/hero-wide.mp4';
    if (film.paused) film.play().catch(() => undefined);
    else film.pause();
  }

  return (
    <section className="relative h-[calc(100svh-40px)] max-h-[920px] min-h-[600px] overflow-hidden bg-ink text-white">
      <picture>
        <source media="(max-width: 640px)" srcSet="/video/hero-phone.jpg" />
        <img src="/video/hero-wide.jpg" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
      </picture>
      <video ref={video} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/.7),rgb(0_0_0/.5)_130px,transparent_270px),radial-gradient(ellipse_70%_50%_at_50%_56%,rgb(0_0_0/.62),rgb(0_0_0/.5)_45%,transparent)] bg-black/30" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-16 text-center lg:pt-32">
        <h1 className="title text-[1.6875rem] leading-[1.2] md:text-[clamp(1.75rem,2.7vw,2.5rem)]">Handmade by Moroccan artisans</h1>
        <p className="mt-4 max-w-[34rem] text-lg leading-normal font-light text-balance md:mt-5 md:text-[clamp(1.125rem,1.55vw,1.4375rem)]">
          Ceramics, rugs and leather, sold directly by the people who make them.
        </p>
        <ButtonLink to="/shop" look="white" className="mt-7 md:mt-8">Shop all pieces</ButtonLink>
      </div>
      <button type="button" onClick={toggle} aria-label={playing ? 'Pause the video' : 'Play the video'} className="absolute right-2 bottom-2 flex size-11 items-center justify-center bg-black/60 md:right-5 md:bottom-4">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d={playing ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : 'M8 5l11 7-11 7z'} />
        </svg>
      </button>
    </section>
  );
}
