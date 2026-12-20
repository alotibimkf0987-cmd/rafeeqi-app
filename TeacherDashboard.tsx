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
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<'pairs' | 'questions' | 'settings'>('pairs');

  const [pairs, setPairs] = useState<PairProfile[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [loading, setLoading] = useState(false);

  const [newSection, setNewSection] = useState<'boys' | 'girls'>('boys');
  const [newPairName, setNewPairName] = useState('');
  const [newStudent1, setNewStudent1] = useState('');
  const [newStudent2, setNewStudent2] = useState('');
  const [newPin, setNewPin] = useState('');

  const [qUnit, setQUnit] = useState(1);
  const [qCategory, setQCategory] = useState<QuestionItem['skill_category']>('القراءة والفهم');
  const [qPassage, setQPassage] = useState('');
  const [qText, setQText] = useState('');
  const [qOpt0, setQOpt0] = useState('');
  const [qOpt1, setQOpt1] = useState('');
  const [qOpt2, setQOpt2] = useState('');
  const [qOpt3, setQOpt3] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qPoints, setQPoints] = useState(10);

  const [newPasswordInput, setNewPasswordInput] = useState('');

  const callAdmin = async (action: string, payload: Record<string, unknown> = {}) => {
    setLoading(true);
    const { data, error } = await supabase.rpc('teacher_admin_action', {
      p_password: password,
      p_action: action,
      p_payload: payload,
    });
    setLoading(false);
    if (error || !data?.success) {
      alert(data?.message || 'حدث خطأ أثناء تنفيذ العملية');
      return null;
    }
    return data;
  };

  const loadDashboardData = async (pw: string) => {
    setLoading(true);
    const { data, error } = await supabase.rpc('teacher_admin_action', {
      p_password: pw,
      p_action: 'get_all_data',
    });
    setLoading(false);

    if (error || !data?.success) {
      setAuthError('كلمة المرور غير صحيحة!');
      return;
    }

    setIsAuthenticated(true);
    setPairs(data.data.pairs || []);
    setQuestions(data.data.questions || []);
    setCurrentWeek(data.data.settings?.current_week || 1);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    loadDashboardData(password);
  };

  const handleAddPair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[0-9]{2}$/.test(newPin) || newPin === '00') {
      alert('رقم الدخول يجب أن يتكون من رقمين من 01 إلى 99');
      return;
    }
    const res = await callAdmin('add_pair', {
      section: newSection,
      pair_name: newPairName,
      student1_name: newStudent1,
      student2_name: newStudent2,
      pin_code: newPin,
    });
    if (res) {
      setNewPairName('');
      setNewStudent1('');
      setNewStudent2('');
      setNewPin('');
      loadDashboardData(password);
    }
  };

  const handleDeletePair = async (id: string) => {
    if (!confirm('هل أنتِ متأكدة من حذف هذه الثنائية؟')) return;
    const res = await callAdmin('delete_pair', { id });
    if (res) loadDashboardData(password);
  };

  const handleSeedOfficialQuestions = async () => {
    if (!confirm('سيتم تحميل جميع أسئلة كتاب لغتي المعتمدة إلى قاعدة البيانات. هل تودين المتابعة؟')) return;
    for (const q of defaultQuestions) {
      await callAdmin('upsert_question', q as unknown as Record<string, unknown>);
    }
    alert('تم استيراد بنك الأسئلة الرسمي بنجاح! ✅');
    loadDashboardData(password);
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const unitTitles: Record<number, string> = {
      0: 'مراجعة المكتسبات السابقة',
      1: 'التعامل مع الآخرين',
      2: 'ربوع من بلادي',
      3: 'أخلاق المسلم',
      4: 'وسائل الاتصالات',
    };
    const options = [qOpt0, qOpt1, qOpt2, qOpt3].filter((o) => o.trim() !== '');
    const res = await callAdmin('upsert_question', {
      unit_number: qUnit,
      unit_title: unitTitles[qUnit],
      skill_category: qCategory,
      game_type: qPassage.trim() ? 'reading' : 'quiz',
      passage: qPassage,
      question_text: qText,
      options,
      correct_index: qCorrect,
      points: qPoints,
    });
    if (res) {
      setQText('');
      setQPassage('');
      setQOpt0('');
      setQOpt1('');
      setQOpt2('');
      setQOpt3('');
      loadDashboardData(password);
    }
  };

  if (!isAuthenticated) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center">
          <div className="text-5xl mb-3">🔐</div>
          <h1 className="text-2xl font-black text-gray-900 mb-2">لوحة تحكم المعلمة</h1>
          <p className="text-sm text-gray-500 mb-6">
            أدخلي كلمة المرور لإدارة الثنائيات، النقاط، الأسئلة، والأسابيع الثلاثة.
          </p>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="كلمة المرور (الافتراضية: teacher2026)"
            className="w-full p-3.5 border-2 border-gray-300 rounded-2xl mb-3 text-center font-bold outline-none focus:border-sky-500"
          />
          {authError && <p className="text-red-600 font-bold text-sm mb-3">{authError}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={onBack} className="flex-1 py-3 rounded-xl bg-gray-100 font-bold">
              رجوع
            </button>
            <button type="submit" className="flex-1 py-3 rounded-xl bg-sky-600 text-white font-black">
              دخول الإدارة
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg flex flex-wrap justify-between items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-black">👩‍🏫 لوحة إدارة مبادرة «رفيقي سر تميزي»</h1>
            <p className="text-slate-300 text-sm">الأسبوع النشط حاليًا: الأسبوع ({currentWeek}) من 3</p>
          </div>
          <button onClick={onBack} className="px-5 py-2.5 bg-white text-slate-900 rounded-xl font-black">
            العودة للمنصة 🏠
          </button>
        </div>

        <div className="flex gap-3 mb-6">
          {[
            { id: 'pairs', label: `إدارة الثنائيات والطلاب (${pairs.length})` },
            { id: 'questions', label: `بنك الأسئلة (${questions.length})` },
            { id: 'settings', label: 'الأسابيع وإعدادات الأمان' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as 'pairs' | 'questions' | 'settings')}
              className={`px-5 py-3 rounded-2xl font-black text-sm ${
                activeTab === t.id ? 'bg-amber-400 text-amber-950 shadow' : 'bg-white text-gray-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'pairs' && (
          <div className="space-y-6">
            <form onSubmit={handleAddPair} className="bg-white p-6 rounded-3xl shadow-sm">
              <h2 className="text-xl font-black mb-4">➕ إضافة ثنائية جديدة</h2>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                <select
                  value={newSection}
                  onChange={(e) => setNewSection(e.target.value as 'boys' | 'girls')}
                  className="p-3 border rounded-xl font-bold"
                >
                  <option value="boys">الصف الثالث بنين</option>
                  <option value="girls">الصف الثالث بنات</option>
                </select>
                <input
                  required
                  placeholder="اسم الثنائية (مثلاً: أبطال الضاد)"
                  value={newPairName}
                  onChange={(e) => setNewPairName(e.target.value)}
                  className="p-3 border rounded-xl font-bold"
                />
                <input
                  required
                  placeholder="اسم الرفيق الأول"
                  value={newStudent1}
                  onChange={(e) => setNewStudent1(e.target.value)}
                  className="p-3 border rounded-xl font-bold"
                />
                <input
                  required
                  placeholder="اسم الرفيق الثاني"
                  value={newStudent2}
                  onChange={(e) => setNewStudent2(e.target.value)}
                  className="p-3 border rounded-xl font-bold"
                />
                <input
                  required
                  maxLength={2}
                  placeholder="رمز الدخول (01-99)"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  className="p-3 border rounded-xl font-bold text-center"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-4 px-6 py-3 bg-emerald-600 text-white rounded-xl font-black"
              >
                حفظ الثنائية ✅
              </button>
            </form>

            <div className="bg-white p-6 rounded-3xl shadow-sm overflow-x-auto">
              <h2 className="text-xl font-black mb-4">📋 قائمة الثنائيات المسجلة</h2>
              <table className="w-full text-right">
