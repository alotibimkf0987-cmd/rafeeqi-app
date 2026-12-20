'use client';
import React, { useState } from 'react';
import { supabase, PairProfile } from '@/lib/supabase';
import { QuestionItem } from '@/data/questionBank';

interface Props {
  onBack: () => void;
  defaultQuestions: QuestionItem[];
}

export default function TeacherDashboard({ onBack, defaultQuestions }: Props) {
  const [password, setPassword] = useState('');
  const [auth, setAuth] = useState(false);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<'pairs' | 'questions' | 'settings'>('pairs');
  const [pairs, setPairs] = useState<(PairProfile & { pin_code?: string })[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [week, setWeek] = useState(1);
  const [loading, setLoading] = useState(false);

  const [sec, setSec] = useState<'boys' | 'girls'>('boys');
  const [pName, setPName] = useState('');
  const [s1, setS1] = useState('');
  const [s2, setS2] = useState('');
  const [pin, setPin] = useState('');

  const [qUnit, setQUnit] = useState(1);
  const [qCat, setQCat] = useState<QuestionItem['skill_category']>('القراءة والفهم');
  const [qPass, setQPass] = useState('');
  const [qText, setQText] = useState('');
  const [o0, setO0] = useState('');
  const [o1, setO1] = useState('');
  const [o2, setO2] = useState('');
  const [o3, setO3] = useState('');
  const [qCorr, setQCorr] = useState(0);
  const [qPts, setQPts] = useState(10);
  const [newPw, setNewPw] = useState('');

  const runAdmin = async (action: string, payload: Record<string, unknown> = {}) => {
    setLoading(true);
    const { data, error } = await supabase.rpc('teacher_admin_action', { p_password: password, p_action: action, p_payload: payload });
    setLoading(false);
    if (error || !data?.success) { alert(data?.message || 'خطأ'); return null; }
    return data;
  };

  const loadAll = async (pw: string) => {
    setLoading(true);
    const { data, error } = await supabase.rpc('teacher_admin_action', { p_password: pw, p_action: 'get_all_data' });
    setLoading(false);
    if (error || !data?.success) { setErr('كلمة المرور غير صحيحة!'); return; }
    setAuth(true);
    setPairs(data.data.pairs || []);
    setQuestions(data.data.questions || []);
    setWeek(data.data.settings?.current_week || 1);
  };

  const addPair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[0-9]{2}$/.test(pin) || pin === '00') { alert('الرمز يجب أن يكون رقمين من 01 إلى 99'); return; }
    if (await runAdmin('add_pair', { section: sec, pair_name: pName, student1_name: s1, student2_name: s2, pin_code: pin })) {
      setPName(''); setS1(''); setS2(''); setPin(''); loadAll(password);
    }
  };

  const seedQuestions = async () => {
    if (!confirm('تحميل أسئلة كتاب لغتي الجاهزة؟')) return;
    for (const q of defaultQuestions) await runAdmin('upsert_question', q as unknown as Record<string, unknown>);
    alert('تم استيراد الأسئلة بنجاح ✅'); loadAll(password);
  };

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const titles: Record<number, string> = { 0: 'مراجعة المكتسبات السابقة', 1: 'التعامل مع الآخرين', 2: 'ربوع من بلادي', 3: 'أخلاق المسلم', 4: 'وسائل الاتصالات' };
    const options = [o0, o1, o2, o3].filter((x) => x.trim() !== '');
    if (await runAdmin('upsert_question', { unit_number: qUnit, unit_title: titles[qUnit], skill_category: qCat, game_type: qPass.trim() ? 'reading' : 'quiz', passage: qPass, question_text: qText, options, correct_index: qCorr, points: qPts })) {
      setQText(''); setQPass(''); setO0(''); setO1(''); setO2(''); setO3(''); loadAll(password);
    }
  };

  if (!auth) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <form onSubmit={(e) => { e.preventDefault(); setErr(''); loadAll(password); }} className="bg-white rounded-3xl p-8 max-w-md w-full text-center space-y-4">
          <div className="text-5xl">🔐</div>
          <h1 className="text-2xl font-black">لوحة تحكم المعلمة</h1>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور (teacher2026)" className="w-full p-3 border-2 rounded-2xl text-center font-bold" />
          {err && <p className="text-red-600 font-bold text-sm">{err}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onBack} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold">رجوع</button>
            <button type="submit" className="flex-1 py-3 bg-sky-600 text-white rounded-xl font-black">دخول</button>
          </div>
        </form>
      </div>
    );
  }
  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="bg-slate-900 text-white p-6 rounded-3xl flex justify-between items-center">
          <div><h1 className="text-xl font-black">👩‍🏫 لوحة إدارة «رفيقي سر تميزي»</h1><p className="text-xs text-slate-300">الأسبوع الحالي: ({week}) من 3</p></div>
          <button onClick={onBack} className="px-4 py-2 bg-white text-slate-900 rounded-xl font-black text-sm">الرئيسية 🏠</button>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setTab('pairs')} className={`px-4 py-2.5 rounded-xl font-black text-sm ${tab === 'pairs' ? 'bg-amber-400' : 'bg-white'}`}>الثنائيات ({pairs.length})</button>
          <button onClick={() => setTab('questions')} className={`px-4 py-2.5 rounded-xl font-black text-sm ${tab === 'questions' ? 'bg-amber-400' : 'bg-white'}`}>الأسئلة ({questions.length})</button>
          <button onClick={() => setTab('settings')} className={`px-4 py-2.5 rounded-xl font-black text-sm ${tab === 'settings' ? 'bg-amber-400' : 'bg-white'}`}>الإعدادات</button>
        </div>

        {tab === 'pairs' && (
          <div className="space-y-4">
            <form onSubmit={addPair} className="bg-white p-5 rounded-3xl space-y-3">
              <h2 className="font-black text-lg">➕ إضافة ثنائية جديدة</h2>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                <select value={sec} onChange={(e) => setSec(e.target.value as 'boys' | 'girls')} className="p-2.5 border rounded-xl font-bold"><option value="boys">بنين</option><option value="girls">بنات</option></select>
                <input required placeholder="اسم الثنائية" value={pName} onChange={(e) => setPName(e.target.value)} className="p-2.5 border rounded-xl" />
                <input required placeholder="الرفيق الأول" value={s1} onChange={(e) => setS1(e.target.value)} className="p-2.5 border rounded-xl" />
                <input required placeholder="الرفيق الثاني" value={s2} onChange={(e) => setS2(e.target.value)} className="p-2.5 border rounded-xl" />
                <input required maxLength={2} placeholder="الرمز (01-99)" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} className="p-2.5 border rounded-xl text-center" />
              </div>
              <button type="submit" disabled={loading} className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-black">حفظ الثنائية ✅</button>
            </form>
            <div className="bg-white p-5 rounded-3xl overflow-x-auto">
              <table className="w-full text-right text-sm">
                <thead><tr className="border-b text-gray-500"><th className="p-2">الفصل</th><th className="p-2">الثنائية</th><th className="p-2">الطلاب</th><th className="p-2">الرمز</th><th className="p-2">النقاط</th><th className="p-2">حذف</th></tr></thead>
                <tbody>
                  {pairs.map((p) => (
                    <tr key={p.id} className="border-b">
                      <td className="p-2 font-bold">{p.section === 'boys' ? '👦🏻 بنين' : '👧🏻 بنات'}</td>
                      <td className="p-2 font-black">{p.pair_name}</td>
                      <td className="p-2">{p.student1_name} و {p.student2_name}</td>
                      <td className="p-2 font-mono font-black text-amber-600">{p.pin_code}</td>
                      <td className="p-2 font-black text-emerald-700">{p.total_points}</td>
                      <td className="p-2"><button onClick={async () => { if (confirm('حذف؟') && await runAdmin('delete_pair', { id: p.id })) loadAll(password); }} className="px-2.5 py-1 bg-red-100 text-red-700 rounded font-bold text-xs">حذف</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'questions' && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-300 p-4 rounded-2xl flex justify-between items-center">
              <span className="font-black text-amber-950">استيراد أسئلة كتاب لغتي المعتمدة تلقائيًا:</span>
              <button onClick={seedQuestions} className="px-4 py-2 bg-amber-500 text-white rounded-xl font-black text-sm">📥 استيراد الأسئلة الجاهزة</button>
            </div>
            <form onSubmit={addQuestion} className="bg-white p-5 rounded-3xl space-y-3">
              <h2 className="font-black text-lg">➕ إضافة سؤال اختيار من متعدد</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <select value={qUnit} onChange={(e) => setQUnit(Number(e.target.value))} className="p-2.5 border rounded-xl font-bold"><option value={0}>المكتسبات السابقة</option><option value={1}>الوحدة 1</option><option value={2}>الوحدة 2</option><option value={3}>الوحدة 3</option><option value={4}>الوحدة 4</option></select>
                <select value={qCat} onChange={(e) => setQCat(e.target.value as QuestionItem['skill_category'])} className="p-2.5 border rounded-xl font-bold"><option value="القراءة والفهم">القراءة والفهم</option><option value="التراكيب والقواعد">التراكيب والقواعد</option><option value="الإملاء والظواهر الصوتية">الإملاء</option><option value="المفردات والمعاني">المفردات</option><option value="الأساليب اللغوية">الأساليب</option></select>
                <input type="number" value={qPts} onChange={(e) => setQPts(Number(e.target.value))} placeholder="النقاط" className="p-2.5 border rounded-xl" />
              </div>
              <textarea placeholder="نص القراءة (اختياري)" value={qPass} onChange={(e) => setQPass(e.target.value)} className="w-full p-2.5 border rounded-xl" rows={2} />
              <input required placeholder="نص السؤال..." value={qText} onChange={(e) => setQText(e.target.value)} className="w-full p-2.5 border rounded-xl font-bold" />
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="الخيار 1 (أ)" value={o0} onChange={(e) => setO0(e.target.value)} className="p-2.5 border rounded-xl" />
                <input required placeholder="الخيار 2 (ب)" value={o1} onChange={(e) => setO1(e.target.value)} className="p-2.5 border rounded-xl" />
                <input placeholder="الخيار 3 (ج)" value={o2} onChange={(e) => setO2(e.target.value)} className="p-2.5 border rounded-xl" />
                <input placeholder="الخيار 4 (د)" value={o3} onChange={(e) => setO3(e.target.value)} className="p-2.5 border rounded-xl" />
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm">الإجابة الصحيحة:</span>
                <select value={qCorr} onChange={(e) => setQCorr(Number(e.target.value))} className="p-2 border rounded-xl font-bold"><option value={0}>أ</option><option value={1}>ب</option><option value={2}>ج</option><option value={3}>د</option></select>
                <button type="submit" className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl font-black mr-auto">حفظ السؤال ✅</button>
              </div>
            </form>
          </div>
        )}

        {tab === 'settings' && (
          <div className="bg-white p-5 rounded-3xl space-y-5">
            <div>
              <h3 className="font-black mb-2">📅 الأسبوع الحالي:</h3>
              <div className="flex gap-2">{[1, 2, 3].map((w) => <button key={w} onClick={async () => { if (await runAdmin('set_week', { week: w })) setWeek(w); }} className={`px-5 py-2 rounded-xl font-black ${week === w ? 'bg-sky-600 text-white' : 'bg-gray-100'}`}>الأسبوع {w}</button>)}</div>
            </div>
            <div className="border-t pt-4 flex gap-2 max-w-md">
              <input placeholder="كلمة المرور الجديدة" value={newPw} onChange={(e) => setNewPw(e.target.value)} className="flex-1 p-2.5 border rounded-xl" />
              <button onClick={async () => { if (newPw.trim() && await runAdmin('change_password', { new_password: newPw.trim() })) { setPassword(newPw.trim()); setNewPw(''); alert('تم التغيير'); } }} className="px-4 py-2 bg-slate-800 text-white rounded-xl font-bold">تحديث</button>
            </div>
            <div className="border-t pt-4 flex gap-2">
              <button onClick={async () => { if (confirm('تصفير البنين؟') && await runAdmin('reset_points', { section: 'boys' })) loadAll(password); }} className="px-4 py-2 bg-red-50 text-red-700 rounded-xl font-bold text-sm">تصفير البنين</button>
              <button onClick={async () => { if (confirm('تصفير البنات؟') && await runAdmin('reset_points', { section: 'girls' })) loadAll(password); }} className="px-4 py-2 bg-red-50 text-red-700 rounded-xl font-bold text-sm">تصفير البنات</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
