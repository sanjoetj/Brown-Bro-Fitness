import { useState } from 'react';
import { ExerciseGuide } from './ExerciseGuide';
import type { Equipment, Exercise } from '../lib/fitness';

export function WorkoutVisualGuide({ exercises, id, equipment }: { exercises: Exercise[]; id: string; equipment?: Equipment }) {
  const [selected, setSelected] = useState(0);
  const move = exercises[selected];
  if (!move) return null;

  return (
    <section className="card workout-visual-guide" id={id} aria-label="Visual workout guide" data-testid="workout-visual-guide">
      <div className="workout-visual-header">
        <div>
          <span className="eyebrow">VISUAL WORKOUT GUIDE</span>
          <h2>See every move before you start.</h2>
          <p>Choose an exercise to see its positions and form cues.</p>
        </div>
        <span className="workout-visual-count">{String(selected + 1).padStart(2, '0')} / {String(exercises.length).padStart(2, '0')}</span>
      </div>
      <div className="workout-move-picker" aria-label="Choose an exercise">
        {exercises.map((exercise, index) => (
          <button
            type="button"
            key={`${exercise.name}-${index}`}
            className={`workout-move-option ${index === selected ? 'active' : ''}`}
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
            data-testid={`button-preview-move-${index + 1}`}
          >
            <span>{String(index + 1).padStart(2, '0')}</span> {exercise.name}
          </button>
        ))}
      </div>
      <div className="workout-visual-detail">
        <div className="workout-visual-move">
          <h3>{move.name}</h3>
          <p>{move.description}</p>
          <span>{move.sets} sets · {move.reps}</span>
        </div>
        <ExerciseGuide name={move.name} equipment={equipment} />
        <p className="workout-visual-cue"><strong>Form tip</strong> {move.cue}</p>
      </div>
    </section>
  );
}