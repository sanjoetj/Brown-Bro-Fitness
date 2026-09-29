import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import './_group.css';
import './VariantClear.css';

type Point = readonly [number, number];
type Pose = {
  head: Point;
  shoulder: Point;
  hip: Point;
  leftElbow: Point;
  leftHand: Point;
  rightElbow: Point;
  rightHand: Point;
  leftKnee: Point;
  leftFoot: Point;
  rightKnee: Point;
  rightFoot: Point;
};

type PoseName =
  | 'stand'
  | 'squat'
  | 'lunge'
  | 'hinge'
  | 'bridge'
  | 'bridgeUp'
  | 'push'
  | 'pushDown'
  | 'plank'
  | 'tap'
  | 'row'
  | 'press'
  | 'pressUp'
  | 'curl'
  | 'curlUp'
  | 'core'
  | 'coreReach'
  | 'carry'
  | 'march'
  | 'cardio'
  | 'cardioOpen'
  | 'calfRise'
  | 'superman'
  | 'supermanLift'
  | 'allFours'
  | 'birdDog'
  | 'sidePlank'
  | 'sidePlankUp'
  | 'twist'
  | 'twistRight'
  | 'hang'
  | 'hangingKnee'
  | 'floorPress'
  | 'floorPressUp'
  | 'skater';

type GuideFamily =
  | 'squat'
  | 'lunge'
  | 'hinge'
  | 'bridge'
  | 'push'
  | 'plank'
  | 'core'
  | 'row'
  | 'press'
  | 'curl'
  | 'carry'
  | 'cardio'
  | 'calf'
  | 'superman'
  | 'birdDog'
  | 'sidePlank'
  | 'twist'
  | 'hanging'
  | 'floorPress'
  | 'skater';

const pose = (
  head: Point,
  shoulder: Point,
  hip: Point,
  leftElbow: Point,
  leftHand: Point,
  rightElbow: Point,
  rightHand: Point,
  leftKnee: Point,
  leftFoot: Point,
  rightKnee: Point,
  rightFoot: Point,
): Pose => ({
  head,
  shoulder,
  hip,
  leftElbow,
  leftHand,
  rightElbow,
  rightHand,
  leftKnee,
  leftFoot,
  rightKnee,
  rightFoot,
});

const POSES: Record<PoseName, Pose> = {
  stand: pose(
    [50, 13], [50, 30], [50, 51], [41, 39], [40, 48], [59, 39], [60, 48],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  squat: pose(
    [46, 17], [47, 33], [50, 53], [37, 40], [29, 35], [58, 41], [68, 35],
    [33, 68], [25, 88], [66, 66], [76, 85],
  ),
  lunge: pose(
    [49, 16], [48, 32], [50, 52], [38, 40], [34, 48], [59, 40], [63, 48],
    [40, 70], [31, 88], [68, 63], [79, 82],
  ),
  hinge: pose(
    [61, 18], [56, 34], [43, 55], [48, 42], [43, 54], [63, 43], [61, 55],
    [39, 69], [35, 89], [53, 67], [57, 88],
  ),
  bridge: pose(
    [17, 73], [29, 75], [49, 72], [28, 82], [20, 84], [37, 83], [46, 82],
    [62, 60], [73, 78], [70, 57], [83, 78],
  ),
  bridgeUp: pose(
    [17, 73], [29, 75], [49, 60], [28, 82], [20, 84], [37, 83], [46, 82],
    [62, 52], [73, 78], [70, 50], [83, 78],
  ),
  push: pose(
    [15, 47], [28, 51], [54, 54], [29, 62], [26, 77], [39, 63], [41, 77],
    [66, 57], [84, 61], [69, 58], [90, 62],
  ),
  pushDown: pose(
    [16, 57], [29, 60], [54, 61], [32, 68], [31, 80], [42, 67], [46, 79],
    [66, 63], [84, 66], [69, 64], [90, 67],
  ),
  plank: pose(
    [15, 49], [29, 52], [55, 53], [31, 61], [27, 74], [38, 61], [38, 75],
    [67, 55], [84, 58], [69, 56], [90, 59],
  ),
  tap: pose(
    [15, 49], [29, 52], [55, 53], [33, 59], [37, 47], [38, 61], [38, 75],
    [67, 55], [84, 58], [69, 56], [90, 59],
  ),
  row: pose(
    [61, 18], [56, 34], [43, 55], [50, 43], [57, 40], [63, 43], [70, 39],
    [39, 69], [35, 89], [53, 67], [57, 88],
  ),
  press: pose(
    [50, 13], [50, 30], [50, 51], [40, 38], [38, 47], [60, 38], [62, 47],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  pressUp: pose(
    [50, 13], [50, 30], [50, 51], [39, 20], [38, 10], [61, 20], [62, 10],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  curl: pose(
    [50, 13], [50, 30], [50, 51], [41, 39], [40, 51], [59, 39], [60, 51],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  curlUp: pose(
    [50, 13], [50, 30], [50, 51], [41, 39], [46, 31], [59, 39], [54, 31],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  core: pose(
    [17, 73], [29, 75], [49, 72], [26, 64], [21, 53], [38, 64], [42, 54],
    [61, 64], [70, 78], [68, 61], [81, 77],
  ),
  coreReach: pose(
    [17, 73], [29, 75], [49, 72], [24, 66], [11, 62], [38, 64], [42, 54],
    [61, 64], [70, 78], [71, 50], [83, 44],
  ),
  carry: pose(
    [50, 13], [50, 30], [50, 51], [41, 38], [40, 54], [59, 38], [60, 54],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  march: pose(
    [50, 13], [50, 30], [50, 51], [41, 38], [40, 54], [59, 38], [60, 54],
    [44, 69], [43, 89], [66, 56], [77, 46],
  ),
  cardio: pose(
    [50, 13], [50, 30], [50, 51], [40, 20], [35, 12], [60, 20], [65, 12],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  cardioOpen: pose(
    [50, 13], [50, 30], [50, 51], [34, 17], [26, 11], [66, 17], [74, 11],
    [32, 69], [21, 88], [68, 69], [79, 88],
  ),
  calfRise: pose(
    [50, 13], [50, 30], [50, 51], [41, 39], [40, 48], [59, 39], [60, 48],
    [44, 68], [40, 84], [56, 68], [60, 84],
  ),
  superman: pose(
    [15, 62], [28, 64], [54, 66], [25, 54], [20, 45], [38, 55], [43, 48],
    [65, 67], [78, 69], [72, 68], [86, 70],
  ),
  supermanLift: pose(
    [15, 53], [28, 56], [54, 63], [24, 44], [19, 34], [38, 47], [43, 38],
    [65, 61], [78, 49], [72, 62], [86, 52],
  ),
  allFours: pose(
    [24, 29], [37, 43], [61, 49], [29, 51], [24, 61], [45, 51], [52, 60],
    [59, 64], [61, 79], [74, 61], [77, 78],
  ),
  birdDog: pose(
    [24, 29], [37, 43], [61, 49], [29, 51], [24, 61], [47, 45], [63, 37],
    [59, 64], [61, 79], [75, 55], [91, 47],
  ),
  sidePlank: pose(
    [19, 60], [32, 62], [53, 61], [31, 70], [31, 83], [43, 51], [43, 41],
    [66, 59], [83, 57], [71, 58], [88, 56],
  ),
  sidePlankUp: pose(
    [19, 48], [32, 49], [53, 49], [31, 59], [31, 82], [43, 38], [43, 27],
    [66, 48], [83, 45], [71, 47], [88, 44],
  ),
  twist: pose(
    [50, 22], [50, 39], [50, 59], [40, 44], [36, 56], [60, 44], [64, 56],
    [42, 70], [36, 84], [58, 70], [65, 84],
  ),
  twistRight: pose(
    [46, 22], [44, 39], [50, 59], [35, 44], [27, 53], [55, 43], [67, 49],
    [42, 70], [36, 84], [58, 70], [65, 84],
  ),
  hang: pose(
    [50, 37], [50, 52], [50, 70], [40, 39], [36, 20], [60, 39], [64, 20],
    [43, 82], [41, 93], [58, 82], [60, 93],
  ),
  hangingKnee: pose(
    [50, 37], [50, 52], [50, 70], [40, 39], [36, 20], [60, 39], [64, 20],
    [42, 64], [35, 72], [58, 64], [65, 72],
  ),
  floorPress: pose(
    [16, 74], [29, 75], [52, 75], [28, 84], [29, 61], [39, 84], [42, 61],
    [65, 68], [76, 82], [71, 67], [83, 81],
  ),
  floorPressUp: pose(
    [16, 74], [29, 75], [52, 75], [28, 64], [29, 48], [39, 64], [42, 48],
    [65, 68], [76, 82], [71, 67], [83, 81],
  ),
  skater: pose(
    [42, 21], [44, 36], [50, 56], [32, 44], [24, 54], [55, 45], [66, 51],
    [36, 70], [28, 87], [67, 65], [81, 75],
  ),
};

type GuideStep = {
  pose: PoseName;
  title: string;
  instruction: string;
};

type Guide = {
  family: GuideFamily;
  steps: readonly [GuideStep, GuideStep, GuideStep];
};

const guides: Record<GuideFamily, Guide> = {
  superman: {
    family: 'superman',
    steps: [
      { pose: 'superman', title: 'Lie face down', instruction: 'Reach long through your arms and legs.' },
      { pose: 'supermanLift', title: 'Lift gently', instruction: 'Raise arms and legs a little; keep your neck easy.' },
      { pose: 'superman', title: 'Lower slowly', instruction: 'Return to the floor with control.' },
    ],
  },
  birdDog: {
    family: 'birdDog',
    steps: [
      { pose: 'allFours', title: 'Set on all fours', instruction: 'Hands under shoulders; knees under hips.' },
      { pose: 'birdDog', title: 'Reach opposite', instruction: 'Extend one arm and the other leg; stay steady.' },
      { pose: 'allFours', title: 'Come back', instruction: 'Return smoothly, then switch sides.' },
    ],
  },
  sidePlank: {
    family: 'sidePlank',
    steps: [
      { pose: 'sidePlank', title: 'Set on your side', instruction: 'Place your elbow under your shoulder.' },
      { pose: 'sidePlankUp', title: 'Lift your hips', instruction: 'Make a long line through your body.' },
      { pose: 'sidePlank', title: 'Lower with care', instruction: 'Return slowly; switch sides as planned.' },
    ],
  },
  twist: {
    family: 'twist',
    steps: [
      { pose: 'twist', title: 'Sit tall', instruction: 'Keep your chest lifted and feet steady.' },
      { pose: 'twistRight', title: 'Rotate gently', instruction: 'Turn through your trunk without forcing it.' },
      { pose: 'twist', title: 'Return to center', instruction: 'Move smoothly, then rotate the other way.' },
    ],
  },
  hanging: {
    family: 'hanging',
    steps: [
      { pose: 'hang', title: 'Find your hang', instruction: 'Hold securely and keep your shoulders engaged.' },
      { pose: 'hangingKnee', title: 'Draw knees up', instruction: 'Lift without swinging your body.' },
      { pose: 'hang', title: 'Lower slowly', instruction: 'Return your legs under control.' },
    ],
  },
  floorPress: {
    family: 'floorPress',
    steps: [
      { pose: 'floorPress', title: 'Set on the floor', instruction: 'Lie back with elbows bent and wrists stacked.' },
      { pose: 'floorPressUp', title: 'Press up', instruction: 'Reach the weights over your chest.' },
      { pose: 'floorPress', title: 'Lower smoothly', instruction: 'Bring elbows back down with control.' },
    ],
  },
  skater: {
    family: 'skater',
    steps: [
      { pose: 'stand', title: 'Start centered', instruction: 'Stand softly through your knees.' },
      { pose: 'skater', title: 'Step to the side', instruction: 'Reach across as you shift your weight.' },
      { pose: 'stand', title: 'Return and switch', instruction: 'Come back to center, then change sides.' },
    ],
  },
  squat: {
    family: 'squat',
    steps: [
      { pose: 'stand', title: 'Get set', instruction: 'Stand tall with feet about shoulder-width.' },
      { pose: 'squat', title: 'Sit back', instruction: 'Bend your knees and lower with control.' },
      { pose: 'stand', title: 'Stand strong', instruction: 'Press through your feet to come up.' },
    ],
  },
  lunge: {
    family: 'lunge',
    steps: [
      { pose: 'stand', title: 'Start tall', instruction: 'Brace gently and look straight ahead.' },
      { pose: 'lunge', title: 'Step back', instruction: 'Lower until both knees feel comfortable.' },
      { pose: 'stand', title: 'Drive up', instruction: 'Push through the front foot to return.' },
    ],
  },
  hinge: {
    family: 'hinge',
    steps: [
      { pose: 'stand', title: 'Stand tall', instruction: 'Keep a soft bend in your knees.' },
      { pose: 'hinge', title: 'Hips back', instruction: 'Send your hips behind you; keep your back long.' },
      { pose: 'stand', title: 'Squeeze up', instruction: 'Drive your hips forward to stand.' },
    ],
  },
  bridge: {
    family: 'bridge',
    steps: [
      { pose: 'bridge', title: 'Set up', instruction: 'Lie on your back with feet planted.' },
      { pose: 'bridgeUp', title: 'Lift hips', instruction: 'Squeeze your glutes and raise your hips.' },
      { pose: 'bridge', title: 'Lower slowly', instruction: 'Return with control; keep feet grounded.' },
    ],
  },
  push: {
    family: 'push',
    steps: [
      { pose: 'push', title: 'Make a line', instruction: 'Brace your middle and set your hands.' },
      { pose: 'pushDown', title: 'Lower', instruction: 'Bend elbows and keep them comfortable.' },
      { pose: 'push', title: 'Press away', instruction: 'Push the floor or handles away smoothly.' },
    ],
  },
  plank: {
    family: 'plank',
    steps: [
      { pose: 'plank', title: 'Set your base', instruction: 'Stack shoulders over hands or elbows.' },
      { pose: 'tap', title: 'Stay steady', instruction: 'Reach without letting your hips sway.' },
      { pose: 'plank', title: 'Hold your line', instruction: 'Keep breathing and maintain a long body.' },
    ],
  },
  core: {
    family: 'core',
    steps: [
      { pose: 'core', title: 'Find your start', instruction: 'Brace gently and keep your trunk steady.' },
      { pose: 'coreReach', title: 'Reach long', instruction: 'Move slowly; stop before your back arches.' },
      { pose: 'core', title: 'Come back', instruction: 'Return to the start with control.' },
    ],
  },
  row: {
    family: 'row',
    steps: [
      { pose: 'hinge', title: 'Set your back', instruction: 'Hinge forward and let your arms reach.' },
      { pose: 'row', title: 'Pull', instruction: 'Draw elbows toward your ribs.' },
      { pose: 'hinge', title: 'Release', instruction: 'Extend your arms slowly without rounding.' },
    ],
  },
  press: {
    family: 'press',
    steps: [
      { pose: 'press', title: 'Start at shoulders', instruction: 'Stand tall with weights at shoulder height.' },
      { pose: 'pressUp', title: 'Press overhead', instruction: 'Reach up without leaning your back.' },
      { pose: 'press', title: 'Lower smoothly', instruction: 'Bring the weights back to shoulder height.' },
    ],
  },
  curl: {
    family: 'curl',
    steps: [
      { pose: 'curl', title: 'Arms long', instruction: 'Keep your elbows close to your sides.' },
      { pose: 'curlUp', title: 'Curl up', instruction: 'Bend your elbows; avoid swinging.' },
      { pose: 'curl', title: 'Lower slowly', instruction: 'Return to straight arms with control.' },
    ],
  },
  carry: {
    family: 'carry',
    steps: [
      { pose: 'carry', title: 'Stand tall', instruction: 'Brace your middle and relax your shoulders.' },
      { pose: 'march', title: 'Move steadily', instruction: 'March or walk without leaning side to side.' },
      { pose: 'carry', title: 'Reset', instruction: 'Set your feet and breathe before the next round.' },
    ],
  },
  cardio: {
    family: 'cardio',
    steps: [
      { pose: 'cardio', title: 'Start easy', instruction: 'Stand relaxed, ready to move.' },
      { pose: 'cardioOpen', title: 'Step or reach', instruction: 'Move smoothly at a pace you can control.' },
      { pose: 'cardio', title: 'Return', instruction: 'Come back to center and keep your rhythm.' },
    ],
  },
  calf: {
    family: 'calf',
    steps: [
      { pose: 'stand', title: 'Find balance', instruction: 'Stand tall and use support if you need it.' },
      { pose: 'calfRise', title: 'Rise up', instruction: 'Press through the balls of your feet.' },
      { pose: 'stand', title: 'Lower slowly', instruction: 'Bring your heels down under control.' },
    ],
  },
};

function getGuide(name: string): Guide {
  const move = name.toLowerCase();
  if (/calf raise/.test(move)) return guides.calf;
  if (/glute bridge|bridge/.test(move)) return guides.bridge;
  if (/superman/.test(move)) return guides.superman;
  if (/bird dog/.test(move)) return guides.birdDog;
  if (/side plank/.test(move)) return guides.sidePlank;
  if (/hanging knee raise/.test(move)) return guides.hanging;
  if (/twist/.test(move)) return guides.twist;
  if (/floor press/.test(move)) return guides.floorPress;
  if (/skater/.test(move)) return guides.skater;
  if (/lunge|step-back|step back/.test(move)) return guides.lunge;
  if (/deadlift|hip hinge/.test(move)) return guides.hinge;
  if (/squat|leg press/.test(move)) return guides.squat;
  if (/push-up|pushup|floor press|chest press|tricep dip/.test(move)) return guides.push;
  if (/plank|mountain climber/.test(move)) return guides.plank;
  if (/dead bug|bird dog|superman|crunch|knee raise|twist|pallof|hanging/.test(move)) return guides.core;
  if (/row|pulldown/.test(move)) return guides.row;
  if (/curl/.test(move)) return guides.curl;
  if (/shoulder press|press overhead|squat to press/.test(move)) return guides.press;
  if (/carry|march|suitcase hold/.test(move)) return guides.carry;
  if (/step jack|skater|interval|treadmill|bike|rower/.test(move)) return guides.cardio;
  return guides.core;
}

function Segment({ from, to, width = 5 }: { from: Point; to: Point; width?: number }) {
  return (
    <>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#593923" strokeWidth={width + 2} strokeLinecap="round" />
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#A9673D" strokeWidth={width} strokeLinecap="round" />
    </>
  );
}

function FormFigure({ name, poseName }: { name: string; poseName: PoseName }) {
  const p = POSES[poseName];
  const weighted = /dumbbell|weighted|barbell|weight|cable|farmer|goblet/i.test(name);
  return (
    <svg className="exercise-figure" viewBox="0 0 100 100" role="img" aria-label={`${name} form illustration`}>
      <title>{name} movement position</title>
      <path d="M8 91H92" stroke="#BD9B77" strokeWidth="2" strokeLinecap="round" />
      <circle cx="80" cy="22" r="19" fill="#F5D7A7" opacity=".42" />
      <Segment from={p.shoulder} to={p.hip} width={13} />
      <path
        d={`M${p.shoulder[0] - 6} ${p.shoulder[1]} L${p.shoulder[0] + 6} ${p.shoulder[1]} L${p.hip[0] + 6} ${p.hip[1]} L${p.hip[0] - 6} ${p.hip[1]} Z`}
        fill="#D99B4E"
        stroke="#593923"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Segment from={p.shoulder} to={p.leftElbow} />
      <Segment from={p.leftElbow} to={p.leftHand} />
      <Segment from={p.shoulder} to={p.rightElbow} />
      <Segment from={p.rightElbow} to={p.rightHand} />
      <Segment from={p.hip} to={p.leftKnee} width={6} />
      <Segment from={p.leftKnee} to={p.leftFoot} width={6} />
      <Segment from={p.hip} to={p.rightKnee} width={6} />
      <Segment from={p.rightKnee} to={p.rightFoot} width={6} />
      <line x1={p.leftFoot[0]} y1={p.leftFoot[1]} x2={p.leftFoot[0] + 8} y2={p.leftFoot[1]} stroke="#302522" strokeWidth="4" strokeLinecap="round" />
      <line x1={p.rightFoot[0] - 8} y1={p.rightFoot[1]} x2={p.rightFoot[0]} y2={p.rightFoot[1]} stroke="#302522" strokeWidth="4" strokeLinecap="round" />
      <line x1={p.head[0]} y1={p.head[1] + 7} x2={p.shoulder[0]} y2={p.shoulder[1] - 5} stroke="#593923" strokeWidth="5" strokeLinecap="round" />
      <circle cx={p.head[0]} cy={p.head[1]} r="7" fill="#A9673D" stroke="#593923" strokeWidth="2" />
      {weighted && (
        <>
          <circle cx={p.leftHand[0]} cy={p.leftHand[1]} r="3.7" fill="#493025" />
          <circle cx={p.rightHand[0]} cy={p.rightHand[1]} r="3.7" fill="#493025" />
        </>
      )}
    </svg>
  );
}

export function ExerciseGuide({ name }: { name: string }) {
  const guide = getGuide(name);
  const [activeStep, setActiveStep] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [playing, setPlaying] = useState(() =>
    typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setPlaying(false);
    };
    syncPreference();
    preference.addEventListener('change', syncPreference);
    return () => preference.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    setActiveStep(0);
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, [name]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setActiveStep((step) => (step + 1) % guide.steps.length), 2400);
    return () => window.clearInterval(timer);
  }, [guide, playing]);

  return (
    <section className="exercise-guide" aria-label={`${name} illustrated movement guide`} data-testid="exercise-guide">
      <div className="exercise-guide-header">
        <div className="variant-clear-heading">
          <span className="eyebrow">SEE THE MOVEMENT</span>
          <h1>{name}</h1>
          <p>Three stages. One clear cue at a time.</p>
        </div>
        <button
          type="button"
          className="guide-play"
          onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? 'Pause movement guide' : 'Play movement guide'}
          aria-pressed={playing}
          data-testid="button-toggle-guide"
        >
          {playing ? <Pause size={15} /> : <Play size={15} />}
          <span>{playing ? 'Pause guide' : 'Play guide'}</span>
        </button>
      </div>
      <div className="clear-guide-body">
        <div className="clear-guide-hero" aria-live="polite" aria-atomic="true">
          <div className="clear-guide-visual">
            <span className="clear-visual-label">FORM IN FOCUS</span>
            <span className="clear-floor-mark" aria-hidden="true" />
            <FormFigure name={name} poseName={guide.steps[activeStep].pose} />
            <span className="clear-visual-step">{String(activeStep + 1).padStart(2, '0')} / 03</span>
          </div>
          <div className="clear-guide-copy">
            <span className="clear-step-kicker">STEP {String(activeStep + 1).padStart(2, '0')}</span>
            <h2>{guide.steps[activeStep].title}</h2>
            <p>{guide.steps[activeStep].instruction}</p>
            <div className="clear-cue">
              <span className="clear-cue-dot" aria-hidden="true" />
              <span>Move with control. Stay in a comfortable range.</span>
            </div>
          </div>
        </div>
        <div className="clear-step-selector" role="group" aria-label="Choose a movement step">
          {guide.steps.map((step, index) => (
            <button
              type="button"
              className={`guide-step ${index === activeStep ? 'active' : ''}`}
              key={`${guide.family}-${index}`}
              onClick={() => {
                setActiveStep(index);
                setPlaying(false);
              }}
              aria-pressed={index === activeStep}
              aria-label={`Step ${index + 1}: ${step.title}. ${step.instruction}`}
              data-testid={`button-guide-step-${index + 1}`}
            >
              <span className="guide-step-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="clear-selector-title">{step.title}</span>
              <span className="clear-selector-marker" aria-hidden="true">{index === activeStep ? 'CURRENT' : 'VIEW'}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="guide-disclaimer">Illustrated guide. Stop if you feel pain and choose a comfortable range of motion.</p>
    </section>
  );
}

export function VariantClear() {
  return (
    <main className="exercise-guide-preview variant-clear">
      <ExerciseGuide name="Dumbbell Goblet Squat" />
    </main>
  );
}