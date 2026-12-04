'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/asset';
import styles from './home-cosmo.module.css';

const clips = {
  idle: asset('/images/cosmo-motion/idle.webp'),
  wave: asset('/images/cosmo-motion/wave.webp'),
  nuzzle: asset('/images/cosmo-motion/nuzzle.webp'),
};

export function FooterCosmo() {
  const imageRef = useRef<HTMLImageElement>(null);
  const [clip, setClip] = useState<keyof typeof clips>('idle');

  useEffect(() => {
    const image = imageRef.current;
    if (!image || !window.IntersectionObserver) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false;
    let firstGesture = true;
    let timer: number;

    function queueNext() {
      window.clearTimeout(timer);
      if (!inView || document.hidden || reducedMotion.matches) {
        firstGesture = true;
        setClip('idle');
        return;
      }
      if (!image?.complete) return;
      if (image.dataset.clip === 'idle') {
        const pause = firstGesture ? 600 : 1800 + Math.random() * 3200;
        timer = window.setTimeout(() => {
          firstGesture = false;
          setClip(Math.random() < 0.5 ? 'wave' : 'nuzzle');
        }, pause);
      } else {
        // Both one-shot clips settle on the idle drawing before this pause ends.
        timer = window.setTimeout(() => setClip('idle'), 2400);
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.intersectionRatio >= 0.5;
        queueNext();
      },
      { threshold: 0.5 },
    );
    observer.observe(image);
    image.addEventListener('load', queueNext);
    reducedMotion.addEventListener('change', queueNext);
    document.addEventListener('visibilitychange', queueNext);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      image.removeEventListener('load', queueNext);
      reducedMotion.removeEventListener('change', queueNext);
      document.removeEventListener('visibilitychange', queueNext);
    };
  }, []);

  return (
    <Image
      ref={imageRef}
      src={clips[clip]}
      data-clip={clip}
      alt=""
      width={540}
      height={540}
      className={styles.star}
      onError={() => setClip('idle')}
      unoptimized
    />
  );
}
