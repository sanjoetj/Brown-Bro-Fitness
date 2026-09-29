type BrodyHeroProps = {
  className?: string;
};

export function BrodyHero({ className = '' }: BrodyHeroProps) {
  return (
    <img
      className={className}
      src={`${import.meta.env.BASE_URL}brody-hero.png`}
      alt="Brody, a broad-shouldered brown superhero workout coach"
      draggable={false}
    />
  );
}