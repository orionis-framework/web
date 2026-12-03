'use client';

import { SiRust } from '@icons-pack/react-simple-icons';
import { Activity, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { asset } from '@/lib/asset';
import { site } from '@/lib/site';
import styles from './capability-circuit.module.css';

const protocols = ['RSGI', 'ASGI'] as const;

interface ProtocolSwitchProps {
  labels: { label: string; rsgi: string; asgi: string };
}

export function ProtocolSwitch({ labels }: ProtocolSwitchProps) {
  const [protocol, setProtocol] = useState<(typeof protocols)[number]>('RSGI');

  return (
    <figure className={styles.preview} data-protocol={protocol} aria-label={labels.label}>
      <div className={styles.circuit}>
        <div className={styles.endpoint}>
          <span className={styles.rustSocket}>
            <SiRust size={32} color="currentColor" aria-hidden="true" />
          </span>
          <span>Rust</span>
        </div>
        <span className={styles.traces} aria-hidden="true" />
        <div className={styles.interfaces} role="group" aria-label={labels.label}>
          {protocols.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={protocol === value}
              onClick={() => setProtocol(value)}
            >
              <span className={styles.contact} aria-hidden="true" />
              {value}
            </button>
          ))}
        </div>
        <span className={`${styles.traces} ${styles.output}`} aria-hidden="true" />
        <div className={styles.endpoint}>
          <span className={styles.orionisSocket}>
            <Image src={asset('/favicon.svg')} alt="" width={32} height={32} />
          </span>
          <span>Orionis</span>
        </div>
      </div>
      <figcaption className={styles.caption}>
        <Activity size={15} aria-hidden="true" />
        <span className={styles.description} aria-live="polite">
          <span aria-hidden={protocol !== 'RSGI'}>{labels.rsgi}</span>
          <span aria-hidden={protocol !== 'ASGI'}>{labels.asgi}</span>
        </span>
        <a className={styles.source} href={site.granian.url} target="_blank" rel="noreferrer">
          Granian <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </figcaption>
    </figure>
  );
}
