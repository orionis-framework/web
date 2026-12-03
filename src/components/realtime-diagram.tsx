import { CodeXml, Layers, Radio, UsersRound } from 'lucide-react';
import styles from './capability-circuit.module.css';

interface RealtimeDiagramProps {
  label: string;
  clients: string;
  groups: string;
}

export function RealtimeDiagram({ label, clients, groups }: RealtimeDiagramProps) {
  return (
    <figure className={`${styles.preview} ${styles.realtime}`} aria-label={label}>
      <div className={styles.circuit}>
        <div className={styles.endpoint}>
          <span className={styles.clientSocket}>
            <UsersRound size={30} aria-hidden="true" />
          </span>
          <span>{clients}</span>
        </div>
        <span className={styles.duplex} aria-hidden="true" />
        <div className={styles.hub}>
          <Radio size={20} aria-hidden="true" />
          <strong>Hub</strong>
        </div>
        <span className={styles.fanout} aria-hidden="true" />
        <div className={styles.endpoint}>
          <span className={styles.groupSocket}>
            <Layers size={30} aria-hidden="true" />
          </span>
          <span>{groups}</span>
        </div>
      </div>
      <figcaption className={styles.caption}>
        <CodeXml size={15} aria-hidden="true" />
        <code>@remote</code>
        <span className={styles.formats}>
          <span>JSON</span>
          <span>MessagePack</span>
        </span>
      </figcaption>
    </figure>
  );
}
