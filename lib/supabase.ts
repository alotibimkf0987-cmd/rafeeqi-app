import { createClient } from '@supabase/supabase-js';

const supabaseUrl = ['https://', 'zqgnjhfwimunlxgptszd', '.supabase.co'].join('');
const supabaseAnonKey = 'sb_publishable_s-fh5PXU5AOn2C-RmCsekw__HIv2rFV';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface PairProfile {
  id: string;
  section: 'boys' | 'girls';
  pair_name: string;
  student1_name: string;
  student2_name: string;
  total_points: number;
  week1_points: number;
  week2_points: number;
  week3_points: number;
  completed_skills: string[];
  earned_badges: string[];
  answered_question_ids: string[];
  last_active?: string;
}

export const ALL_BADGES = [
  { id: 'وسام الرفيق المتعاون', icon: '🤝', desc: 'الوصول إلى 30 نقطة بالتعاون المشترك', color: 'bg-amber-100 border-amber-400 text-amber-800' },
  { id: 'وسام إتقان القراءة', icon: '📖', desc: 'التميز في نصوص القراءة والفهم القرائي', color: 'bg-sky-100 border-sky-400 text-sky-800' },
  { id: 'وسام تحدي الرفيقين', icon: '⚡', desc: 'اجتياز تحدي الرفيقين بنجاح', color: 'bg-purple-100 border-purple-400 text-purple-800' },
  { id: 'وسام التقدم والإنجاز', icon: '🚀', desc: 'تجاوز حاجز 100 نقطة في المبادرة', color: 'bg-emerald-100 border-emerald-400 text-emerald-800' },
  { id: 'وسام التميز اللغوي', icon: '👑', desc: 'إتقان 15 مهارة لغوية وإملائية متنوعة', color: 'bg-rose-100 border-rose-400 text-rose-800' },
  { id: 'وسام إتمام جميع المهارات', icon: '🏆', desc: 'إكمال جميع مهارات المراجعة بنجاح', color: 'bg-yellow-100 border-yellow-500 text-yellow-900' },
];
