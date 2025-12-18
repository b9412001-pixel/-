
export interface Lesson {
  id: string;
  title: string;
  category: '植物' | '天文' | '力與運動' | '聲音與光';
  description: string;
  icon: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export interface UserStats {
  points: number;
  completedLessons: string[];
  quizzesTaken: number;
  correctAnswers: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}
