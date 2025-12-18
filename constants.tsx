
import { Lesson, Badge } from './types';

export const LESSONS: Lesson[] = [
  {
    id: 'plant-life',
    title: '植物的世界',
    category: '植物',
    description: '探索根、莖、葉的功能，認識光合作用、蒸散作用與各種繁殖方式。',
    icon: '🌱'
  },
  {
    id: 'solar-stars',
    title: '太陽與星空',
    category: '天文',
    description: '觀測太陽升落與高度角變化，學習使用星座盤與辨識四季主要星座。',
    icon: '✨'
  },
  {
    id: 'force-motion',
    title: '力與運動',
    category: '力與運動',
    description: '了解力的大小與方向，學習摩擦力、彈力及其在生活中的應用。',
    icon: '🏃'
  },
  {
    id: 'light-sound',
    title: '聲光奧秘',
    category: '聲音與光',
    description: '認識光的反射與折射（彩虹現象），以及聲音的產生與三要素（高低、強弱、音色）。',
    icon: '🌈'
  }
];

export const INITIAL_BADGES: Badge[] = [
  { id: 'first_step', name: '科學探險家', icon: '🕵️', description: '完成第一個課程單元', unlocked: false },
  { id: 'qa_master', name: '問題小博士', icon: '🎓', description: '向 AI 老師提問超過 5 次', unlocked: false },
  { id: 'quiz_hero', name: '測驗英雄', icon: '🏆', description: '測驗滿分', unlocked: false },
  { id: 'eye_care', name: '護眼小尖兵', icon: '👀', description: '聽從護眼提醒休息 1 次', unlocked: false }
];
