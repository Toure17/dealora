import type { CSSProperties, ReactNode } from 'react';
import type { IconName } from './sprite';
import { imgUrl } from '@/lib/format';

export function Icon({ name, size, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <i data-i={name} className={className} style={size ? { fontSize: size, ...style } : style} aria-hidden="true">
      <svg className="i">
        <use href={`#i-${name}`} />
      </svg>
    </i>
  );
}

/** Cadre d'image : affiche la photo si elle existe, sinon le cadre vide de la maquette. */
export function Ph({
  src, alt = '', className = '', iconSize, children, label,
}: { src?: string | null; alt?: string; className?: string; iconSize?: number; children?: ReactNode; label?: string }) {
  const url = imgUrl(src);
  return (
    <div className={`ph ${className}`} role={label ? 'img' : undefined} aria-label={label}>
      {children}
      {url ? <img src={url} alt={alt} loading="lazy" /> : <Icon name="image" size={iconSize} />}
    </div>
  );
}

export function Stars({ value }: { value: number | null }) {
  return (
    <span className="s" aria-hidden="true" style={{ opacity: value ? 1 : 0.35 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Icon key={n} name="star" className="fill" style={{ opacity: !value || n <= Math.round(value) ? 1 : 0.3 }} />
      ))}
    </span>
  );
}
