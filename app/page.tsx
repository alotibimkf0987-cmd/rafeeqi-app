'use client';
import React, { useState, useEffect } from 'react';
import { supabase, PairProfile, ALL_BADGES } from '@/lib/supabase';
import { OFFICIAL_QUESTION_BANK, QuestionItem } from '@/data/questionBank';
import GameArena from '@/components/GameArena';
import TeacherDashboard from '@/components/TeacherDashboard';
import CertificateModal from '@/components/CertificateModal';

type SectionType = 'home' | 'boys' | 'girls' | 'teacher';
type TabType = 'pairs' | 'skills' | 'games' | 'badges' | 'leaderboard';

export default function RafeeqiPlatform() {
  const [section, setSection] = useState<SectionType>('home');
  const [activeTab, setActiveTab] = useState<TabType>('pairs');
  const [pairs, setPairs] = useState<PairProfile[]>([]);
  const [questions, setQuestions] = useState<QuestionItem[]>(OFFICIAL_QUESTION_BANK);
  const [loading, setLoading] = useState(false);
  const [selectedPair, setSelectedPair] = useState<PairProfile | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggedInPair, setLoggedInPair] = useState<PairProfile | null>(null);
  const [loggedInPin, setLoggedInPin] = useState('');
  const [gameMode, setGameMode] = useState<{ title: string; unit?: number; type?: string } | null>(null);
  const [certPair, setCertPair] = useState<PairProfile | null>(null);

  const loadData = async (sec: 'boys' | 'girls') => {
    setLoading(true);
    const { data: pData } = await supabase.from('public_pairs').select('*').eq('section', sec).order('total_points', { ascending: false });
    if (pData) setPairs(pData as PairProfile[]);
    const { data: qData } = await supabase.from('questions').select('*');
    if (qData && qData.length > 0) setQuestions(qData as QuestionItem[]);
    setLoading(false);
  };

  useEffect(() => {
    if (section === 'boys' || section === 'girls') {
      setLoggedInPair(null);
      setActiveTab('pairs');
      loadData(section);
    }
  }, [section]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPair) return;
    const { data, error } = await supabase.rpc('verify_pair_login', { p_pair_id: selectedPair.id, p_pin: pinInput.trim() });
    if (error || !data?.success) {
      setLoginError(data?.message || 'رقم الدخول غير صحيح');
      return;
    }
    setLoggedInPair(data.pair);
    setLoggedInPin(pinInput.trim());
    setSelectedPair(null);
    setPinInput('');
    setActiveTab('games');
  };

  if (section === 'teacher') return <TeacherDashboard onBack={() => setSection('home')} defaultQuestions={OFFICIAL_QUESTION_BANK} />;

  if (section === 'home') {
    return (
      <div dir="rtl" className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-50 flex flex-col justify-between p-6 text-center">
        <header className="flex justify-between items-center max-w-5xl mx-auto w-full">
          <div className="bg-white px-4 py-2 rounded-2xl shadow-sm font-black text-sky-900">🌟 مبادرة رفقاء التعلم</div>
          <button onClick={() => setSection('teacher')} className="px-4 py-2 rounded-xl bg-slate-800 text-white font-bold text-sm">🔐 لوحة المعلمة</button>
        </header>
        <main className="max-w-4xl mx-auto my-8">
          <div className="inline-block bg-amber-200/60 text-amber-950 px-5 py-1.5 rounded-full font-black mb-4">✨ «يدًا بيد نتعلم، وبالتعاون نتميز» ✨</div>
          <h1 className="text-4xl md:text-6xl font-black text-sky-950 mb-4">برنامج <span className="text-amber-500">«رفيقي سر تميزي»</span></h1>
          <p className="text-lg md:text-xl font-bold text-emerald-800 bg-white/80 p-4 rounded-2xl mb-8">«قد أكون سببًا في نجاح رفيقي، ويكون رفيقي سببًا في تميزي»</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <button onClick={() => setSection('boys')} className="bg-gradient-to-br from-sky-500 to-blue-600 text-white rounded-3xl p-8 shadow-xl border-4 border-white">
              <div className="text-6xl mb-3">👦🏻🤝👦🏻</div>
              <h2 className="text-3xl font-black">الصف الثالث بنين</h2>
              <p className="text-sky-100 font-bold mt-1">بوابة رفقاء التعلم</p>
            </button>
            <button onClick={() => setSection('girls')} className="bg-gradient-to-br from-pink-500 to-rose-500 text-white rounded-3xl p-8 shadow-xl border-4 border-white">
              <div className="text-6xl mb-3">👧🏻🤝👧🏻</div>
              <h2 className="text-3xl font-black">الصف الثالث بنات</h2>
              <p className="text-pink-100 font-bold mt-1">بوابة رفيقات التعلم</p>
            </button>
          </div>
        </main>
        <footer className="text-sm text-gray-600 font-bold">الصف الثالث الابتدائي • مادة لغتي</footer>
      </div>
    );
  }
  const isBoys = section === 'boys';
  const label = isBoys ? 'رفقاء التعلم' : 'رفيقات التعلم';
  const topPair = pairs[0];

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 pb-12">
      <div className={`bg-gradient-to-r ${isBoys ? 'from-sky-600 to-blue-700' : 'from-pink-500 to-rose-600'} text-white p-5 shadow`}>
        <div className="max-w-5xl mx-auto flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setSection('home')} className="bg-white/20 px-3 py-1.5 rounded-xl font-bold text-sm">🏠 الرئيسية</button>
            <h1 className="text-2xl font-black">{isBoys ? 'الصف الثالث بنين' : 'الصف الثالث بنات'} — {label}</h1>
          </div>
          {loggedInPair && (
            <div className="bg-white text-gray-900 px-4 py-1.5 rounded-xl font-black text-sm flex items-center gap-2">
              <span>⭐ {loggedInPair.pair_name} ({loggedInPair.total_points} نقطة)</span>
              <button onClick={() => setLoggedInPair(null)} className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">خروج</button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-5 grid grid-cols-2 sm:grid-cols-5 gap-2">
        {[
          { id: 'pairs', t: `1. ${label}`, i: '🤝' },
          { id: 'skills', t: '2. المهارات', i: '📚' },
          { id: 'games', t: '3. التحديات', i: '🎮' },
          { id: 'badges', t: '4. الأوسمة', i: '🏅' },
          { id: 'leaderboard', t: '5. النتائج', i: '🏆' },
        ].map((tab) => (
          <button key={tab.id} onClick={() => { setGameMode(null); setActiveTab(tab.id as TabType); }} className={`p-3 rounded-2xl font-black text-sm border-2 ${activeTab === tab.id ? 'bg-amber-400 border-amber-500' : 'bg-white border-gray-200'}`}>
            {tab.i} {tab.t}
          </button>
        ))}
      </div>

      <main className="max-w-5xl mx-auto px-4 mt-5">
        {gameMode && loggedInPair && (
          <GameArena pair={loggedInPair} pin={loggedInPin} questions={questions} modeTitle={gameMode.title} filterUnit={gameMode.unit} filterGameType={gameMode.type} onClose={() => setGameMode(null)} onProgressUpdated={(u) => { setLoggedInPair(u); setPairs((prev) => prev.map((p) => (p.id === u.id ? u : p)).sort((a, b) => b.total_points - a.total_points)); }} />
        )}

        {!gameMode && activeTab === 'pairs' && (
          <div className="bg-white p-6 rounded-3xl shadow-sm">
            <h2 className="text-xl font-black mb-4">🤝 اختارا ثنائيتكما للدخول</h2>
            {loading ? <p>جاري التحميل...</p> : pairs.length === 0 ? <p className="text-amber-800 font-bold">لم تُضف ثنائيات بعد من لوحة المعلمة.</p> : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {pairs.map((p) => (
                  <div key={p.id} onClick={() => { setSelectedPair(p); setLoginError(''); setPinInput(''); }} className="cursor-pointer border-2 border-sky-200 hover:border-amber-400 p-4 rounded-2xl bg-sky-50/40">
                    <div className="flex justify-between font-black mb-2"><span>{p.pair_name}</span><span className="text-emerald-600">{p.total_points} ⭐</span></div>
                    <div className="font-bold text-gray-800">{p.student1_name} و {p.student2_name}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!gameMode && activeTab === 'skills' && (
          <div className="bg-white p-6 rounded-3xl shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { u: 0, t: 'مراجعة المكتسبات السابقة' },
              { u: 1, t: 'الوحدة 1: التعامل مع الآخرين' },
              { u: 2, t: 'الوحدة 2: ربوع من بلادي' },
              { u: 3, t: 'الوحدة 3: أخلاق المسلم' },
              { u: 4, t: 'الوحدة 4: وسائل الاتصالات' },
            ].map((item) => (
              <button key={item.u} onClick={() => loggedInPair ? setGameMode({ title: item.t, unit: item.u }) : alert('ادخلا برمز الثنائية أولاً!')} className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-200 font-black text-right hover:bg-emerald-100">
                📚 {item.t}
              </button>
            ))}
          </div>
        )}

        {!gameMode && activeTab === 'games' && (
          <div className="bg-white p-6 rounded-3xl shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { t: '🎡 عجلة الحظ', f: undefined },
              { t: '🤝 تحدي الرفيقين', f: undefined },
              { t: '🏎️ سباق الإجابات', f: 'quiz' },
              { t: '💎 كنز اللغة', f: undefined },
              { t: '📖 تحدي القراءة', f: 'reading' },
              { t: '✔️ صح أو خطأ', f: 'true_false' },
              { t: '🧩 إكمال الفراغ', f: 'fill_blank' },
              { t: '🔢 ترتيب الجمل', f: 'word_order' },
              { t: '🔗 المطابقة', f: 'matching' },
            ].map((g) => (
              <button key={g.t} onClick={() => loggedInPair ? setGameMode({ title: g.t, type: g.f }) : alert('ادخلا برمز الثنائية أولاً!')} className="p-5 rounded-2xl bg-amber-100 border-2 border-amber-300 font-black text-lg hover:bg-amber-200">
                {g.t}
              </button>
            ))}
          </div>
        )}

        {!gameMode && activeTab === 'badges' && (
          <div className="bg-white p-6 rounded-3xl shadow-sm">
            {loggedInPair && <button onClick={() => setCertPair(loggedInPair)} className="mb-4 px-5 py-2.5 bg-amber-500 text-white rounded-xl font-black">🎓 طباعة شهادة {loggedInPair.pair_name}</button>}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {ALL_BADGES.map((b) => {
                const ok = loggedInPair?.earned_badges?.includes(b.id);
                return <div key={b.id} className={`p-4 rounded-2xl border-2 ${ok ? b.color : 'opacity-50 bg-gray-50'}`}><div className="text-3xl">{b.icon}</div><div className="font-black">{b.id}</div><div className="text-xs">{b.desc}</div></div>;
              })}
            </div>
          </div>
        )}

        {!gameMode && activeTab === 'leaderboard' && (
          <div className="bg-white p-6 rounded-3xl shadow-sm space-y-4">
            {topPair && <div className="p-4 rounded-2xl bg-amber-300 font-black text-lg">🏆 المتصدر: {topPair.pair_name} ({topPair.student1_name} و {topPair.student2_name}) — {topPair.total_points} نقطة</div>}
            {pairs.map((p, i) => (
              <div key={p.id} className="flex justify-between items-center p-3 border-b font-bold">
                <span>#{i + 1} {p.pair_name} ({p.student1_name} و {p.student2_name})</span>
                <div className="flex items-center gap-3">
                  <span className="text-emerald-700 font-black">{p.total_points} نقطة</span>
                  <button onClick={() => setCertPair(p)} className="text-xs bg-sky-100 px-2.5 py-1 rounded-lg">شهادة 📄</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedPair && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleLogin} className="bg-white p-6 rounded-3xl max-w-sm w-full text-center space-y-3">
            <h3 className="text-xl font-black">{selectedPair.pair_name}</h3>
            <p className="text-sm text-gray-600">أدخلا الرقم السري (رقمان من 01 إلى 99)</p>
            <input type="text" maxLength={2} required value={pinInput} onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))} className="w-28 text-center text-3xl font-black border-2 border-sky-400 rounded-xl py-2 mx-auto block" />
            {loginError && <p className="text-red-600 text-xs font-bold">{loginError}</p>}
            <div className="flex gap-2">
              <button type="button" onClick={() => setSelectedPair(null)} className="flex-1 py-2 bg-gray-100 rounded-xl font-bold">إلغاء</button>
              <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded-xl font-black">دخول</button>
            </div>
          </form>
        </div>
      )}

      {certPair && <CertificateModal pair={certPair} onClose={() => setCertPair(null)} />}
    </div>
  );
}
