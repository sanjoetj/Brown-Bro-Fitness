import './_group.css';
import { ExerciseGuide } from './ExerciseGuide';

export function Current() {
  return (
    <main className="exercise-guide-preview">
      <ExerciseGuide name="Dumbbell Goblet Squat" />
    </main>
  );
}