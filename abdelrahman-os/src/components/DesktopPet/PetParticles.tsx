import type { PetParticle } from './petTypes';

export function PetParticles({ items }: { items: PetParticle[] }) {
  return (
    <div className="pet-particles" aria-hidden>
      {items.map((item) => (
        <span
          key={item.id}
          className={`pet-fx is-${item.kind}`}
          style={{ left: item.x, top: item.y, animationDuration: `${item.life}ms` }}
        >
          {item.kind === 'heart' ? '♥' : item.kind === 'zzz' ? 'z' : '·'}
        </span>
      ))}
    </div>
  );
}

let particleSeq = 1;

export function spawnParticle(
  list: PetParticle[],
  kind: PetParticle['kind'],
  x: number,
  y: number,
  life = 900,
): PetParticle[] {
  const next = [...list, { id: particleSeq++, kind, x, y, born: performance.now(), life }];
  return next.length > 24 ? next.slice(-24) : next;
}

export function pruneParticles(list: PetParticle[], now = performance.now()): PetParticle[] {
  return list.filter((item) => now - item.born < item.life);
}
