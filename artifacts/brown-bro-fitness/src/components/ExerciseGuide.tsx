import { useEffect, useMemo, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import './ExerciseGuide.css';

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
  marchOther: pose(
    [50, 13], [50, 30], [50, 51], [41, 38], [40, 54], [59, 38], [60, 54],
    [34, 56], [23, 46], [56, 69], [57, 89],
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
  stepJack: pose(
    [50, 14], [50, 31], [50, 52], [39, 28], [33, 19], [61, 38], [68, 45],
    [35, 69], [25, 88], [58, 69], [59, 89],
  ),
  stepJackOther: pose(
    [50, 14], [50, 31], [50, 52], [39, 38], [32, 45], [61, 28], [67, 19],
    [42, 69], [41, 89], [66, 69], [77, 88],
  ),
  climber: pose(
    [15, 49], [29, 52], [55, 53], [31, 61], [27, 74], [38, 61], [38, 75],
    [51, 54], [43, 69], [69, 56], [88, 59],
  ),
  climberOther: pose(
    [15, 49], [29, 52], [55, 53], [31, 61], [27, 74], [38, 61], [38, 75],
    [67, 55], [84, 58], [52, 56], [43, 69],
  ),
  gobletStand: pose(
    [50, 13], [50, 30], [50, 51], [39, 38], [46, 44], [61, 38], [54, 44],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  gobletDown: pose(
    [46, 17], [47, 33], [50, 53], [37, 40], [46, 46], [58, 41], [54, 46],
    [33, 68], [25, 88], [66, 66], [76, 85],
  ),
  dipStart: pose(
    [50, 25], [50, 40], [50, 57], [38, 46], [35, 57], [62, 46], [65, 57],
    [39, 68], [31, 84], [61, 68], [70, 84],
  ),
  dipLower: pose(
    [50, 34], [50, 48], [50, 65], [38, 54], [35, 65], [62, 54], [65, 65],
    [39, 72], [31, 88], [61, 72], [70, 88],
  ),
  inclinePush: pose(
    [15, 39], [28, 44], [55, 56], [30, 52], [32, 63], [40, 55], [43, 65],
    [67, 63], [85, 75], [70, 64], [91, 77],
  ),
  inclinePushDown: pose(
    [17, 47], [29, 51], [55, 60], [32, 57], [32, 65], [42, 60], [43, 67],
    [67, 66], [85, 77], [70, 67], [91, 79],
  ),
  squatPress: pose(
    [46, 17], [47, 33], [50, 53], [37, 40], [38, 48], [58, 41], [62, 48],
    [33, 68], [25, 88], [66, 66], [76, 85],
  ),
  legPress: pose(
    [22, 49], [34, 54], [50, 64], [33, 62], [28, 72], [44, 62], [47, 70],
    [62, 53], [79, 41], [68, 58], [85, 50],
  ),
  legPressDrive: pose(
    [22, 49], [34, 54], [50, 64], [33, 62], [28, 72], [44, 62], [47, 70],
    [70, 43], [86, 31], [75, 48], [89, 36],
  ),
  chestPress: pose(
    [50, 17], [50, 33], [50, 54], [38, 40], [30, 42], [62, 40], [70, 42],
    [40, 68], [36, 85], [60, 68], [64, 85],
  ),
  chestPressOut: pose(
    [50, 17], [50, 33], [50, 54], [34, 36], [20, 36], [66, 36], [80, 36],
    [40, 68], [36, 85], [60, 68], [64, 85],
  ),
  pulldownStart: pose(
    [50, 19], [50, 35], [50, 57], [37, 25], [31, 12], [63, 25], [69, 12],
    [40, 68], [34, 84], [60, 68], [66, 84],
  ),
  pulldownPull: pose(
    [50, 19], [50, 35], [50, 57], [35, 44], [40, 48], [65, 44], [60, 48],
    [40, 68], [34, 84], [60, 68], [66, 84],
  ),
  seatedRowReach: pose(
    [50, 18], [50, 34], [50, 56], [38, 41], [23, 43], [62, 41], [77, 43],
    [62, 64], [81, 68], [67, 68], [86, 72],
  ),
  seatedRowPull: pose(
    [50, 18], [50, 34], [50, 56], [39, 42], [43, 45], [61, 42], [57, 45],
    [62, 64], [81, 68], [67, 68], [86, 72],
  ),
  treadmillWalk: pose(
    [50, 14], [50, 31], [50, 52], [40, 39], [36, 48], [60, 38], [64, 47],
    [43, 68], [38, 87], [60, 62], [72, 78],
  ),
  treadmillStride: pose(
    [50, 14], [50, 31], [50, 52], [39, 36], [33, 45], [61, 39], [68, 47],
    [39, 65], [28, 79], [65, 65], [77, 85],
  ),
  rowerCatch: pose(
    [61, 22], [58, 37], [47, 57], [51, 42], [64, 43], [65, 42], [76, 44],
    [61, 63], [80, 67], [70, 67], [88, 71],
  ),
  rowerDrive: pose(
    [51, 20], [50, 35], [49, 56], [44, 40], [51, 44], [57, 40], [64, 44],
    [58, 64], [78, 68], [67, 67], [87, 71],
  ),
  bikeEasy: pose(
    [47, 20], [49, 36], [53, 56], [39, 41], [35, 48], [60, 42], [65, 48],
    [61, 62], [75, 72], [66, 69], [52, 77],
  ),
  bikePush: pose(
    [47, 20], [49, 36], [53, 56], [39, 41], [35, 48], [60, 42], [65, 48],
    [60, 67], [52, 77], [66, 61], [76, 70],
  ),
  calfSeated: pose(
    [50, 21], [50, 37], [50, 58], [41, 45], [40, 55], [59, 45], [60, 55],
    [40, 68], [33, 84], [60, 68], [67, 84],
  ),
  calfSeatedRise: pose(
    [50, 21], [50, 37], [50, 58], [41, 45], [40, 55], [59, 45], [60, 55],
    [40, 68], [37, 79], [60, 68], [63, 79],
  ),
  cableCrunchStart: pose(
    [46, 21], [49, 37], [51, 58], [38, 25], [34, 14], [61, 25], [66, 14],
    [40, 72], [36, 86], [61, 72], [66, 86],
  ),
  cableCrunchDown: pose(
    [39, 36], [45, 48], [51, 62], [37, 45], [34, 35], [54, 49], [60, 39],
    [40, 72], [36, 86], [61, 72], [66, 86],
  ),
  pallofReady: pose(
    [50, 14], [50, 31], [50, 52], [40, 38], [34, 46], [60, 38], [66, 46],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  pallofPress: pose(
    [50, 14], [50, 31], [50, 52], [34, 38], [21, 38], [66, 38], [79, 38],
    [44, 69], [43, 89], [56, 69], [57, 89],
  ),
  deadBug: pose(
    [15, 74], [28, 76], [49, 76], [26, 65], [25, 54], [39, 65], [40, 54],
    [62, 62], [62, 49], [73, 62], [73, 49],
  ),
  deadBugReach: pose(
    [15, 74], [28, 76], [49, 76], [25, 64], [16, 54], [39, 65], [40, 54],
    [61, 64], [71, 78], [73, 62], [73, 49],
  ),
  plankDrag: pose(
    [15, 49], [29, 52], [55, 53], [30, 61], [27, 74], [42, 58], [50, 48],
    [67, 55], [84, 58], [69, 56], [90, 59],
  ),
  suitcase: pose(
    [50, 13], [50, 30], [50, 51], [41, 38], [40, 54], [59, 38], [60, 54],
    [44, 69], [43, 89], [56, 69], [57, 89],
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
      'Lie on your back and hold one dumbbell above your chest with both hands.',
      'Reach one arm and the opposite leg away while keeping the weight steady.',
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

function Segment({ from, to, width = 5 }: { from: Point; to: Point; width?: number }) {
  return (
    <>
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#593923" strokeWidth={width + 2} strokeLinecap="round" />
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#A9673D" strokeWidth={width} strokeLinecap="round" />
    </>
  );
}

function EquipmentDrawing({ family, poseName }: { family: GuideFamily; poseName: PoseName }) {
  const metal = '#80664e';
  const softMetal = '#b99c7d';

  switch (family) {
    case 'inclinePushUp':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 66H51M26 66V83M48 66V83M23 83H52" strokeWidth="3" />
        </g>
      );
    case 'legPress':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M55 78L68 20M63 82L78 20M55 78H30" strokeWidth="2.5" />
          <path d="M76 27L92 32L87 47L72 42Z" fill="#d7bea0" strokeWidth="2" />
          <path d="M30 77H66" strokeWidth="4" />
          <path d="M30 77V87M66 77V87" strokeWidth="2" />
        </g>
      );
    case 'chestPress': {
      const handleY = poseName === 'chestPressOut' ? 36 : 42;
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M48 54V78M55 54V78M39 78H64" strokeWidth="3" />
          <path d="M34 53H66" strokeWidth="4" />
          <path d={`M31 ${handleY - 5}H22V${handleY}M69 ${handleY - 5}H78V${handleY}`} strokeWidth="3" />
          <circle cx="22" cy={handleY} r="2.5" fill={softMetal} stroke="none" />
          <circle cx="78" cy={handleY} r="2.5" fill={softMetal} stroke="none" />
        </g>
      );
    }
    case 'latPulldown': {
      const barY = poseName === 'pulldownPull' ? 48 : 13;
      const barX1 = poseName === 'pulldownPull' ? 38 : 27;
      const barX2 = poseName === 'pulldownPull' ? 62 : 73;
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 87V12H78V87M22 12H78" strokeWidth="2.5" />
          <path d="M50 13V8" strokeWidth="2.5" />
          <circle cx="50" cy="12" r="3" fill="#d7bea0" strokeWidth="1.5" />
          <path d={`M50 15V${barY - 2}M${barX1} ${barY}H${barX2}`} strokeWidth="2.5" />
          <path d="M38 59H62M42 59V65M58 59V65M35 65H65" strokeWidth="3" />
        </g>
      );
    }
    case 'seatedCableRow': {
      const cableX = poseName === 'seatedRowPull' ? 57 : 77;
      const cableY = poseName === 'seatedRowPull' ? 45 : 43;
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 77H88M26 74L31 66M84 72L89 44" strokeWidth="3" />
          <path d={`M84 45L${cableX} ${cableY}M31 66H41`} strokeWidth="3" />
          <path d={`M88 44L${cableX} ${cableY}`} strokeWidth="1.5" strokeDasharray="2 2" />
          <path d="M80 80V85M34 78V86" strokeWidth="3" />
        </g>
      );
    }
    case 'treadmill':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M13 86H87L91 89H16Z" fill="#d7bea0" strokeWidth="2" />
          <path d="M23 84L29 62M29 62H41M76 84L68 59M68 59H59" strokeWidth="2.5" />
          <circle cx="22" cy="88" r="2" fill={softMetal} stroke="none" />
          <circle cx="85" cy="88" r="2" fill={softMetal} stroke="none" />
        </g>
      );
    case 'rower':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 81H91M31 77L73 77" strokeWidth="3" />
          <circle cx="25" cy="68" r="10" fill="#ead8bf" strokeWidth="2.5" />
          <path d="M70 72V79M80 68V79M67 68H84" strokeWidth="2.5" />
          <path d="M25 68L74 44" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
        </g>
      );
    case 'bike':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <circle cx="77" cy="73" r="13" strokeWidth="2.5" />
          <path d="M77 73L56 57L48 74L77 73M56 57H44M44 57V52M48 74H39" strokeWidth="2.5" />
          <path d="M49 53H61M60 43H68M59 43L64 48" strokeWidth="3" />
          <circle cx="62" cy="71" r="3" fill={softMetal} strokeWidth="1.5" />
        </g>
      );
    case 'seatedCalf':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 56H65M43 56V77M61 56V77M37 77H67" strokeWidth="3" />
          <path d="M34 61H67M37 61V66M64 61V66" strokeWidth="4" />
          <path d="M35 86H70" strokeWidth="3" />
        </g>
      );
    case 'cableCrunch': {
      const hand = poseName === 'cableCrunchDown' ? 'M64 23L60 39' : 'M81 20L66 14';
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M81 12V20M76 12H87" strokeWidth="2" />
          <circle cx="81" cy="19" r="3" fill="#d7bea0" strokeWidth="1.5" />
          <path d={hand} strokeWidth="1.7" strokeDasharray="2 2" />
          <path d="M34 87H67" strokeWidth="3" />
        </g>
      );
    }
    case 'pallof': {
      const handX = poseName === 'pallofPress' ? 21 : 34;
      const handY = poseName === 'pallofPress' ? 38 : 46;
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 46H34M8 46V34" strokeWidth="2" />
          <circle cx="10" cy="46" r="3" fill="#d7bea0" strokeWidth="1.5" />
          <path d={`M13 46L${handX} ${handY}`} strokeWidth="1.5" strokeDasharray="2.5 2.5" />
        </g>
      );
    }
    case 'tricepDip':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M31 57H69M35 57V85M65 57V85M30 85H70" strokeWidth="3" />
          <path d="M31 56V50M69 56V50" strokeWidth="3" />
        </g>
      );
    case 'deadBug':
      return (
        <g fill="none" stroke={softMetal} strokeLinecap="round">
          <path d="M28 84H53" strokeWidth="2" strokeDasharray="3 3" />
        </g>
      );
    case 'plankDrag':
      return (
        <g fill="none" stroke={metal} strokeLinecap="round" strokeLinejoin="round">
          <path d="M47 47H54M47 43V51M54 43V51" strokeWidth="2.5" />
          <circle cx="46" cy="47" r="3" fill="#80664e" stroke="none" />
          <circle cx="55" cy="47" r="3" fill="#80664e" stroke="none" />
          <path d="M47 54H57" strokeWidth="1.5" strokeDasharray="2 2" />
        </g>
      );
    default:
      return null;
  }
}

function FormFigure({ name, poseName, family }: { name: string; poseName: PoseName; family: GuideFamily }) {
  const p = POSES[poseName];
  const hasSingleWeight = /weighted dead bugs|dumbbell twists/i.test(name);
  const hasHandWeights = /dumbbell|weighted|weight|farmer|goblet|romanian deadlift/i.test(name)
    && !/weighted dead bugs|dumbbell twists|plank dumbbell drag|suitcase hold/i.test(name);
  const isBarbell = /barbell/i.test(name);
  const isGoblet = /goblet/i.test(name);
  return (
    <svg className="exercise-figure" viewBox="0 0 100 100" role="img" aria-label={`${name} schematic form illustration`}>
      <title>{name} schematic movement position</title>
      <path d="M8 91H92" stroke="#BD9B77" strokeWidth="2" strokeLinecap="round" />
      <circle cx="80" cy="22" r="19" fill="#F5D7A7" opacity=".42" />
      <EquipmentDrawing family={family} poseName={poseName} />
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
      {hasSingleWeight && (
        <g>
          <path d="M43 51H57" stroke="#493025" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="43" cy="51" r="4" fill="#493025" />
          <circle cx="57" cy="51" r="4" fill="#493025" />
        </g>
      )}
      {hasHandWeights && !isGoblet && (
        <>
          <g stroke="#493025" strokeWidth="1.8" strokeLinecap="round">
            <path d={`M${p.leftHand[0] - 4} ${p.leftHand[1]}H${p.leftHand[0] + 4}`} />
            <path d={`M${p.rightHand[0] - 4} ${p.rightHand[1]}H${p.rightHand[0] + 4}`} />
          </g>
          <circle cx={p.leftHand[0] - 4} cy={p.leftHand[1]} r="2.8" fill="#493025" />
          <circle cx={p.leftHand[0] + 4} cy={p.leftHand[1]} r="2.8" fill="#493025" />
          <circle cx={p.rightHand[0] - 4} cy={p.rightHand[1]} r="2.8" fill="#493025" />
          <circle cx={p.rightHand[0] + 4} cy={p.rightHand[1]} r="2.8" fill="#493025" />
        </>
      )}
      {isGoblet && (
        <g>
          <path d="M46 44H54" stroke="#493025" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="44.5" cy="44" r="3.2" fill="#493025" />
          <circle cx="55.5" cy="44" r="3.2" fill="#493025" />
        </g>
      )}
      {isBarbell && (
        <g stroke="#493025" strokeLinecap="round">
          <path d={`M18 ${p.shoulder[1] - 3}H82`} strokeWidth="2.3" />
          <path d={`M20 ${p.shoulder[1] - 7}V${p.shoulder[1] + 1}M24 ${p.shoulder[1] - 8}V${p.shoulder[1] + 2}M76 ${p.shoulder[1] - 8}V${p.shoulder[1] + 2}M80 ${p.shoulder[1] - 7}V${p.shoulder[1] + 1}`} strokeWidth="2.5" />
        </g>
      )}
      {family === 'suitcase' && (
        <g fill="#493025" stroke="#302522" strokeWidth="1">
          <rect x="67" y="52" width="8" height="10" rx="2" />
          <path d="M69 52V49H73V52" fill="none" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}

export function ExerciseGuide({ name }: { name: string }) {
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
            <span className="clear-visual-label">SCHEMATIC · FORM GUIDE</span>
            <span className="clear-floor-mark" aria-hidden="true" />
            <FormFigure name={name} poseName={guide.steps[activeStep].pose} family={guide.family} />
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