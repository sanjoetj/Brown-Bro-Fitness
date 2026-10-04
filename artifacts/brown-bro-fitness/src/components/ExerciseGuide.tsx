import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { Equipment } from '../lib/fitness';
import { ExerciseArt } from './ExerciseArt';
import './ExerciseGuide.css';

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
  | 'marchOther'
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
  | 'skater'
  | 'stepJack'
  | 'stepJackOther'
  | 'climber'
  | 'climberOther'
  | 'gobletStand'
  | 'gobletDown'
  | 'dipStart'
  | 'dipLower'
  | 'inclinePush'
  | 'inclinePushDown'
  | 'squatPress'
  | 'legPress'
  | 'legPressDrive'
  | 'chestPress'
  | 'chestPressOut'
  | 'pulldownStart'
  | 'pulldownPull'
  | 'seatedRowReach'
  | 'seatedRowPull'
  | 'treadmillWalk'
  | 'treadmillStride'
  | 'rowerCatch'
  | 'rowerDrive'
  | 'bikeEasy'
  | 'bikePush'
  | 'calfSeated'
  | 'calfSeatedRise'
  | 'cableCrunchStart'
  | 'cableCrunchDown'
  | 'pallofReady'
  | 'pallofPress'
  | 'deadBug'
  | 'deadBugReach'
  | 'plankDrag'
  | 'suitcase';

type GuideFamily =
  | 'squat'
  | 'lunge'
  | 'hinge'
  | 'bridge'
  | 'push'
  | 'plank'
  | 'forearmPlank'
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
  | 'skater'
  | 'stepJacks'
  | 'highKnees'
  | 'mountainClimber'
  | 'gobletSquat'
  | 'tricepDip'
  | 'inclinePushUp'
  | 'squatToPress'
  | 'legPress'
  | 'chestPress'
  | 'latPulldown'
  | 'seatedCableRow'
  | 'treadmill'
  | 'rower'
  | 'bike'
  | 'seatedCalf'
  | 'cableCrunch'
  | 'pallof'
  | 'deadBug'
  | 'plankDrag'
  | 'suitcase';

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
  gobletSquat: {
    family: 'gobletSquat',
    steps: [
      { pose: 'gobletStand', title: 'Hold the dumbbell', instruction: 'Cup one dumbbell close to your chest with both hands.' },
      { pose: 'gobletDown', title: 'Sit between your hips', instruction: 'Lower smoothly while keeping the weight close to your chest.' },
      { pose: 'gobletStand', title: 'Stand tall', instruction: 'Press through your whole foot and keep the dumbbell steady.' },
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
  inclinePushUp: {
    family: 'inclinePushUp',
    steps: [
      { pose: 'inclinePush', title: 'Set on a raised surface', instruction: 'Place both hands on a stable counter or bench and step back.' },
      { pose: 'inclinePushDown', title: 'Lower as one line', instruction: 'Bend your elbows and bring your chest toward the raised surface.' },
      { pose: 'inclinePush', title: 'Press away', instruction: 'Push the surface away while keeping your body long.' },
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
  forearmPlank: {
    family: 'forearmPlank',
    steps: [
      { pose: 'plank', title: 'Set your base', instruction: 'Place forearms down and stack elbows under shoulders.' },
      { pose: 'plank', title: 'Hold your line', instruction: 'Keep a long line from shoulders through heels and breathe.' },
      { pose: 'plank', title: 'Lower with control', instruction: 'Bring your knees down gently when your hold is complete.' },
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
  stepJacks: {
    family: 'stepJacks',
    steps: [
      { pose: 'stand', title: 'Stand ready', instruction: 'Start with feet under hips and arms relaxed.' },
      { pose: 'stepJack', title: 'Step and reach', instruction: 'Step one foot out as the opposite arm lifts; no jump needed.' },
      { pose: 'stepJackOther', title: 'Switch sides', instruction: 'Step back in, then repeat on the other side.' },
    ],
  },
  highKnees: {
    family: 'highKnees',
    steps: [
      { pose: 'stand', title: 'Stand ready', instruction: 'Find a comfortable stance and let your arms relax.' },
      { pose: 'march', title: 'Drive a knee up', instruction: 'Lift one knee toward hip height while the opposite arm swings.' },
      { pose: 'marchOther', title: 'Alternate sides', instruction: 'Switch legs at your own pace and stay tall through your trunk.' },
    ],
  },
  mountainClimber: {
    family: 'mountainClimber',
    steps: [
      { pose: 'plank', title: 'Set your plank', instruction: 'Stack shoulders over hands and brace gently.' },
      { pose: 'climber', title: 'Draw a knee in', instruction: 'Bring one knee toward your chest without lifting your hips.' },
      { pose: 'climberOther', title: 'Switch with control', instruction: 'Send that foot back, then alternate sides at your pace.' },
    ],
  },
  tricepDip: {
    family: 'tricepDip',
    steps: [
      { pose: 'dipStart', title: 'Set at the edge', instruction: 'Use a stable bench or chair; keep your shoulders relaxed.' },
      { pose: 'dipLower', title: 'Bend your elbows', instruction: 'Lower only as far as feels comfortable for your shoulders.' },
      { pose: 'dipStart', title: 'Press back up', instruction: 'Push through your hands to return without locking out.' },
    ],
  },
  squatToPress: {
    family: 'squatToPress',
    steps: [
      { pose: 'press', title: 'Rack the weights', instruction: 'Hold dumbbells at shoulder height with feet about hip-width.' },
      { pose: 'squatPress', title: 'Sit into a squat', instruction: 'Lower with control while keeping the weights at your shoulders.' },
      { pose: 'pressUp', title: 'Stand and press', instruction: 'Drive through your feet, then reach the weights overhead.' },
    ],
  },
  legPress: {
    family: 'legPress',
    steps: [
      { pose: 'legPress', title: 'Set your seat', instruction: 'Sit back against the pad with feet flat on the platform.' },
      { pose: 'legPressDrive', title: 'Press the sled', instruction: 'Push the platform away smoothly; keep a soft bend in your knees.' },
      { pose: 'legPress', title: 'Return with control', instruction: 'Let the sled come back only as far as your hips stay supported.' },
    ],
  },
  chestPress: {
    family: 'chestPress',
    steps: [
      { pose: 'chestPress', title: 'Set the handles', instruction: 'Sit tall with handles near mid-chest and feet grounded.' },
      { pose: 'chestPressOut', title: 'Press forward', instruction: 'Push the handles away without shrugging your shoulders.' },
      { pose: 'chestPress', title: 'Return slowly', instruction: 'Bring the handles back until elbows are comfortably behind you.' },
    ],
  },
  latPulldown: {
    family: 'latPulldown',
    steps: [
      { pose: 'pulldownStart', title: 'Reach for the bar', instruction: 'Sit under the pad and take a comfortable overhand grip.' },
      { pose: 'pulldownPull', title: 'Pull to your chest', instruction: 'Draw elbows down and bring the bar toward your upper chest.' },
      { pose: 'pulldownStart', title: 'Let it rise', instruction: 'Extend your arms slowly without letting the weight stack slam.' },
    ],
  },
  seatedCableRow: {
    family: 'seatedCableRow',
    steps: [
      { pose: 'seatedRowReach', title: 'Set your reach', instruction: 'Sit tall with feet on the plates and arms extended.' },
      { pose: 'seatedRowPull', title: 'Pull to your waist', instruction: 'Draw elbows alongside your body; avoid leaning back.' },
      { pose: 'seatedRowReach', title: 'Reach forward', instruction: 'Extend your arms smoothly while keeping your chest lifted.' },
    ],
  },
  treadmill: {
    family: 'treadmill',
    steps: [
      { pose: 'treadmillWalk', title: 'Start easy', instruction: 'Begin at a comfortable walk and use the safety clip.' },
      { pose: 'treadmillStride', title: 'Build your pace', instruction: 'Walk briskly, staying centered on the moving belt.' },
      { pose: 'treadmillWalk', title: 'Ease back down', instruction: 'Reduce the speed gradually before stepping off.' },
    ],
  },
  rower: {
    family: 'rower',
    steps: [
      { pose: 'rowerCatch', title: 'Find the catch', instruction: 'Bend your knees, hinge forward, and reach to the handle.' },
      { pose: 'rowerDrive', title: 'Drive with your legs', instruction: 'Push through your legs first, then lean back and draw the handle in.' },
      { pose: 'rowerCatch', title: 'Return in order', instruction: 'Send arms forward, hinge toward the flywheel, then bend your knees.' },
    ],
  },
  bike: {
    family: 'bike',
    steps: [
      { pose: 'bikeEasy', title: 'Set your position', instruction: 'Adjust the seat so your knee stays slightly bent at the bottom.' },
      { pose: 'bikePush', title: 'Find your rhythm', instruction: 'Pedal smoothly; alternate steady and quicker efforts.' },
      { pose: 'bikeEasy', title: 'Spin down', instruction: 'Ease your cadence and keep your shoulders relaxed.' },
    ],
  },
  seatedCalf: {
    family: 'seatedCalf',
    steps: [
      { pose: 'calfSeated', title: 'Set under the pad', instruction: 'Sit tall with the pad above your knees and balls of feet planted.' },
      { pose: 'calfSeatedRise', title: 'Lift your heels', instruction: 'Press through the balls of your feet and pause briefly.' },
      { pose: 'calfSeated', title: 'Lower fully', instruction: 'Bring your heels down slowly to a comfortable stretch.' },
    ],
  },
  cableCrunch: {
    family: 'cableCrunch',
    steps: [
      { pose: 'cableCrunchStart', title: 'Set by the cable', instruction: 'Kneel facing the stack and hold the rope beside your head.' },
      { pose: 'cableCrunchDown', title: 'Curl your ribs down', instruction: 'Bring ribs toward hips; let your trunk curl rather than pulling with arms.' },
      { pose: 'cableCrunchStart', title: 'Return with control', instruction: 'Uncurl slowly and keep the cable under steady tension.' },
    ],
  },
  pallof: {
    family: 'pallof',
    steps: [
      { pose: 'pallofReady', title: 'Stand sideways', instruction: 'Hold the cable at your chest and stand perpendicular to its pull.' },
      { pose: 'pallofPress', title: 'Press straight out', instruction: 'Extend your arms and resist turning toward the cable.' },
      { pose: 'pallofReady', title: 'Bring hands in', instruction: 'Return to your chest without letting your hips rotate.' },
    ],
  },
  deadBug: {
    family: 'deadBug',
    steps: [
      { pose: 'deadBug', title: 'Build your start', instruction: 'Lie on your back with knees over hips and arms above your chest.' },
      { pose: 'deadBugReach', title: 'Reach opposite', instruction: 'Extend one arm and the other leg while keeping your back grounded.' },
      { pose: 'deadBug', title: 'Reset and switch', instruction: 'Return to center, then alternate sides with control.' },
    ],
  },
  plankDrag: {
    family: 'plankDrag',
    steps: [
      { pose: 'plank', title: 'Set your plank', instruction: 'Place a dumbbell just outside one hand and steady your hips.' },
      { pose: 'plankDrag', title: 'Drag across', instruction: 'Reach underneath and pull the weight across without rocking.' },
      { pose: 'plank', title: 'Reset and switch', instruction: 'Replace your hand, brace, then drag from the other side.' },
    ],
  },
  suitcase: {
    family: 'suitcase',
    steps: [
      { pose: 'suitcase', title: 'Hold on one side', instruction: 'Stand tall with one dumbbell beside your thigh.' },
      { pose: 'suitcase', title: 'Stay stacked', instruction: 'Keep your shoulders and hips level; do not lean toward the weight.' },
      { pose: 'suitcase', title: 'Switch hands', instruction: 'Set the weight down safely, then repeat on the other side.' },
    ],
  },
};

function withInstructions(guide: Guide, instructions: readonly [string, string, string]): Guide {
  return {
    family: guide.family,
    steps: [
      { ...guide.steps[0], instruction: instructions[0] },
      { ...guide.steps[1], instruction: instructions[1] },
      { ...guide.steps[2], instruction: instructions[2] },
    ],
  };
}

function getGuide(name: string): Guide {
  const move = name.toLowerCase();
  if (/goblet squat/.test(move)) return guides.gobletSquat;
  if (/dumbbell reverse lunge/.test(move)) {
    return withInstructions(guides.lunge, [
      'Stand tall with a dumbbell hanging at each side.',
      'Step back into a lunge while keeping the weights steady.',
      'Push through the front foot and return without swinging the weights.',
    ]);
  }
  if (/barbell squat/.test(move)) {
    return withInstructions(guides.squat, [
      'Set the bar across your upper back and brace before moving.',
      'Sit between your hips while keeping the bar balanced.',
      'Drive through your feet and stand without letting the bar roll.',
    ]);
  }
  if (/romanian deadlift/.test(move)) {
    return withInstructions(guides.hinge, [
      'Stand with the weights in front of your thighs and knees soft.',
      'Send your hips back as the weights track close along your legs.',
      'Drive your hips forward to stand; keep your spine long.',
    ]);
  }
  if (/weighted calf raise/.test(move)) {
    return withInstructions(guides.calf, [
      'Stand steady with a dumbbell in each hand at your sides.',
      'Rise onto the balls of your feet without rolling your ankles.',
      'Lower your heels slowly while keeping the weights still.',
    ]);
  }
  if (/dumbbell floor press/.test(move)) {
    return withInstructions(guides.floorPress, [
      'Lie back with a dumbbell in each hand and elbows resting near the floor.',
      'Press both weights over your chest without clanging them together.',
      'Lower until your upper arms meet the floor softly.',
    ]);
  }
  if (/bent-over rows/.test(move)) {
    return withInstructions(guides.row, [
      'Hinge forward with a dumbbell in each hand and arms hanging.',
      'Draw both elbows toward your ribs; keep your torso still.',
      'Lower the weights slowly without rounding your back.',
    ]);
  }
  if (/shoulder press/.test(move)) {
    return withInstructions(guides.press, [
      'Start with a dumbbell in each hand at shoulder height.',
      'Press overhead while keeping your ribs stacked over your hips.',
      'Lower both weights back to shoulder height with control.',
    ]);
  }
  if (/hammer curls/.test(move)) {
    return withInstructions(guides.curl, [
      'Stand with dumbbells at your sides and palms facing inward.',
      'Curl the weights toward your shoulders without moving your elbows forward.',
      'Lower slowly until your arms are long again.',
    ]);
  }
  if (/dumbbell march/.test(move)) {
    return withInstructions(guides.carry, [
      'Hold light dumbbells by your sides and stand tall.',
      'March in place without leaning or letting the weights swing.',
      'Set your feet, breathe, and reset your grip.',
    ]);
  }
  if (/farmer carry/.test(move)) {
    return withInstructions(guides.carry, [
      'Hold a challenging weight in each hand with shoulders relaxed.',
      'Walk steadily with an even stride and weights at your sides.',
      'Stop, set the weights down safely, and reset your posture.',
    ]);
  }
  if (/weighted dead bugs/.test(move)) {
    return withInstructions(guides.deadBug, [
      'Lie on your back with knees bent and hold a light dumbbell above your chest.',
      'Keep the weighted arm steady as you extend one leg; keep your back grounded.',
      'Return to center, then switch sides without arching your back.',
    ]);
  }
  if (/dumbbell twists/.test(move)) {
    return withInstructions(guides.twist, [
      'Sit tall holding one dumbbell close to your chest.',
      'Rotate your rib cage gently with the weight; keep your hips steady.',
      'Return to center, then turn the other way.',
    ]);
  }
  if (/alternating step-back/.test(move)) {
    return withInstructions(guides.lunge, [
      'Stand tall with light dumbbells held at your sides.',
      'Step one foot back and lower both knees within a comfortable range.',
      'Return to center smoothly, then alternate sides.',
    ]);
  }
  if (/march to high knees/.test(move)) return guides.highKnees;
  if (/leg press/.test(move)) return guides.legPress;
  if (/chest press/.test(move)) return guides.chestPress;
  if (/lat pulldown/.test(move)) return guides.latPulldown;
  if (/seated cable row/.test(move)) return guides.seatedCableRow;
  if (/^rower$/.test(move)) return guides.rower;
  if (/treadmill/.test(move)) return guides.treadmill;
  if (/bike/.test(move)) return guides.bike;
  if (/squat to press/.test(move)) return guides.squatToPress;
  if (/seated calf raise/.test(move)) return guides.seatedCalf;
  if (/tricep dip/.test(move)) return guides.tricepDip;
  if (/step jack/.test(move)) return guides.stepJacks;
  if (/mountain climber/.test(move)) return guides.mountainClimber;
  if (/plank dumbbell drag/.test(move)) return guides.plankDrag;
  if (/cable crunch/.test(move)) return guides.cableCrunch;
  if (/pallof/.test(move)) return guides.pallof;
  if (/dead bug/.test(move)) return guides.deadBug;
  if (/suitcase hold/.test(move)) return guides.suitcase;
  if (/incline push-up|incline pushup/.test(move)) return guides.inclinePushUp;
  if (/forearm plank/.test(move)) return guides.forearmPlank;
  if (/calf raise/.test(move)) return guides.calf;
  if (/glute bridge|bridge/.test(move)) return guides.bridge;
  if (/superman/.test(move)) return guides.superman;
  if (/bird dog/.test(move)) return guides.birdDog;
  if (/side plank/.test(move)) return guides.sidePlank;
  if (/hanging knee raise/.test(move)) return guides.hanging;
  if (/twist/.test(move)) return guides.twist;
  if (/floor press/.test(move)) return guides.floorPress;
  if (/skater/.test(move)) return guides.skater;
  if (/lunge|step-back|step back|alternating step-back/.test(move)) return guides.lunge;
  if (/deadlift|hip hinge/.test(move)) return guides.hinge;
  if (/squat/.test(move)) return guides.squat;
  if (/push-up|pushup/.test(move)) return guides.push;
  if (/plank/.test(move)) return guides.plank;
  if (/bird dog|superman|crunch|knee raise|twist|hanging/.test(move)) return guides.core;
  if (/row/.test(move)) return guides.row;
  if (/curl/.test(move)) return guides.curl;
  if (/shoulder press|press overhead/.test(move)) return guides.press;
  if (/carry|march|suitcase hold/.test(move)) return guides.carry;
  if (/step jack|skater|interval|treadmill|bike|rower/.test(move)) return guides.cardio;
  return guides.core;
}

export function ExerciseGuide({ name, equipment }: { name: string; equipment?: Equipment }) {
  const guide = useMemo(() => getGuide(name), [name]);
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
    <section className="exercise-guide exercise-guide-clear" aria-label={`${name} illustrated movement guide`} data-testid="exercise-guide">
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
            <span className="clear-visual-label">BRODY · MOVEMENT GUIDE</span>
            <span className="clear-floor-mark" aria-hidden="true" />
            <ExerciseArt name={name} family={guide.family} step={activeStep} equipment={equipment} />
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