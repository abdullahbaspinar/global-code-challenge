// public/robot altındaki maskot pozları ve piksel boyutları
export const ROBOTS = {
  "thumbs": [526, 1000],
  "hips": [493, 1000],
  "wave": [574, 1000],
  "point": [685, 1000],
  "think": [409, 1000],
  "peace": [511, 1000],
  "salute": [486, 1000],
  "present": [599, 1000],
  "heart": [434, 1000],
  "run": [570, 1000],
  "wide": [735, 1000],
  "jump": [739, 1000],
  "balance": [738, 1000],
  "meditate": [734, 1000],
  "walk": [564, 1000],
  "kneel": [595, 1000],
  "crossed": [367, 1000],
  "down": [521, 1000],
  "star": [658, 1000],
  "shrug": [682, 1000],
  "clap": [350, 1000],
  "bow": [390, 1000],
  "kiss": [506, 1000],
  "idea": [527, 1000],
  "ok": [541, 1000],
  "cheer": [531, 1000],
  "greet": [529, 1000],
  "flex": [627, 1000],
  "sit": [784, 1000]
} as const;

export type RobotPose = keyof typeof ROBOTS;
