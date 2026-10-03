import { type CSSProperties } from 'react';

type Pose = 'wave' | 'cheer' | 'rest';

type BrodyProps = {
  className?: string;
  pose?: Pose;
  style?: CSSProperties;
};

/** Use the same fit Brown Bro identity in every coach illustration. */
export function Brody({ className = '', pose = 'wave', style }: BrodyProps) {
  return (
    <img
      className={className}
      src={`${import.meta.env.BASE_URL}brody-hero.png`}
      alt="Brody, a broad-shouldered brown superhero workout coach"
      draggable={false}
      style={{
        objectFit: 'contain',
        objectPosition: 'center bottom',
        ...style,
      }}
      data-pose={pose}
    />
  );
}
