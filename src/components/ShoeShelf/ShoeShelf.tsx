import { useMemo, useState, type CSSProperties } from 'react';
import type { Sneaker } from '../../types/sneaker';
import { SneakerCard } from '../SneakerCard/SneakerCard';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './ShoeShelf.module.scss';

interface ShoeShelfProps {
  sneakers: Sneaker[];
  openId: string | null;
  onOpen: (id: string) => void;
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

export function ShoeShelf({ sneakers, openId, onOpen }: ShoeShelfProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)');
  const isNarrow = useMediaQuery('(max-width: 560px)');
  const isMedium = useMediaQuery('(max-width: 900px)');

  // one long shelf on desktop; a wall of shorter shelves on smaller screens
  const perRow = isNarrow ? 2 : isMedium ? 3 : 5;
  const rows = useMemo(() => chunk(sneakers, perRow), [sneakers, perRow]);

  return (
    <div
      className={styles.wall}
      data-touch={!canHover || undefined}
      style={{ '--cols': perRow } as CSSProperties}
    >
      {rows.map((row, r) => (
        <div key={r} className={styles.row}>
          <ul className={styles.shoes} aria-label={`Shelf ${r + 1}`}>
            {row.map((sneaker) => (
              <SneakerCard
                key={sneaker.id}
                sneaker={sneaker}
                isHovered={hoveredId === sneaker.id}
                isDimmed={hoveredId !== null && hoveredId !== sneaker.id}
                isOpen={openId === sneaker.id}
                canHover={canHover}
                onHover={setHoveredId}
                onOpen={onOpen}
              />
            ))}
          </ul>
          <Plank grainOffset={r * 37} />
        </div>
      ))}
    </div>
  );
}

function Plank({ grainOffset }: { grainOffset: number }) {
  return (
    <div className={styles.plank} aria-hidden="true" style={{ '--grain-x': `${grainOffset}%` } as CSSProperties}>
      <span className={styles.top} />
      <span className={styles.face} />
      <span className={styles.bracket} />
      <span className={styles.bracket} />
    </div>
  );
}
