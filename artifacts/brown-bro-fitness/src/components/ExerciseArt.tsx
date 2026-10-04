import type { Equipment } from '../lib/fitness';

const ART_SETS = new Set([
  'squat', 'push', 'superman', 'birdDog', 'bridge', 'sidePlank', 'lunge',
  'hinge', 'calf', 'deadBug', 'forearmPlank', 'plank', 'highKnees',
  'stepJacks', 'mountainClimber', 'skater', 'inclinePushUp', 'tricepDip',
  'gobletSquat', 'weightedLunge', 'weightedHinge', 'floorPress', 'row',
  'press', 'curl', 'carry', 'weightedCalf', 'squatToPress', 'weightedDeadBug',
  'weightedTwist', 'plankDrag', 'suitcase', 'barbellSquat', 'legPress',
  'chestPress', 'latPulldown', 'seatedCableRow', 'rower', 'bike', 'treadmill',
  'seatedCalf', 'cableCrunch', 'pallof', 'hanging', 'twist', 'weightedSquat',
  'barbellHinge', 'core',
]);

type ArtProps = {
  name: string;
  family: string;
  step: number;
  equipment?: Equipment;
};

export function getExerciseArtwork({ name, family, step, equipment }: ArtProps) {
  let set = family === 'cardio' ? 'highKnees' : family;
  if (/barbell squat/i.test(name)) set = 'barbellSquat';
  else if (/romanian deadlift/i.test(name)) set = equipment === 'gym' ? 'barbellHinge' : 'weightedHinge';
  else if (/weighted dead bug/i.test(name)) set = 'weightedDeadBug';
  else if (/dumbbell twist/i.test(name)) set = 'weightedTwist';
  else if (family === 'lunge' && /dumbbell|alternating step-back/i.test(name)) set = 'weightedLunge';
  else if (family === 'calf' && /weighted|dumbbell/i.test(name)) set = 'weightedCalf';
  else if (family === 'squat' && /dumbbell|weighted/i.test(name)) set = 'weightedSquat';

  let frame = step === 1 ? 1 : 0;
  let mirrored = false;
  if (family === 'forearmPlank') frame = step === 2 ? 1 : 0;
  if (step === 2 && ['highKnees', 'stepJacks', 'mountainClimber'].includes(family)) {
    frame = 1;
    mirrored = true;
  }
  if (family === 'suitcase') {
    frame = 0;
    mirrored = step === 2;
  }
  if (family === 'squatToPress' && step === 2) {
    set = 'press';
    frame = 1;
  }
  if (!ART_SETS.has(set)) throw new Error(`Missing exercise artwork for ${set}`);

  return {
    set,
    frame,
    mirrored,
    src: `${import.meta.env.BASE_URL}brody-exercises/${set}-${frame}.webp`,
  };
}

/** Each image is a complete drawing. Never stretch, rotate, or splice individual body parts. */
export function ExerciseArt(props: ArtProps) {
  const art = getExerciseArtwork(props);
  return (
    <img
      className="exercise-figure"
      src={art.src}
      alt={`Brown Bro demonstrating ${props.name}, movement step ${props.step + 1}`}
      draggable={false}
      decoding="async"
      data-testid="exercise-artwork"
      data-art-set={art.set}
      data-art-frame={art.frame}
      style={{ objectFit: 'contain', transform: art.mirrored ? 'scaleX(-1)' : undefined }}
    />
  );
}