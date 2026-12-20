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
  const [currentWeek, setCurrentWeek] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  const [selectedPairForLogin, setSelectedPairForLogin] = useState<PairProfile | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [loggedInPair, setLoggedInPair] = useState<PairProfile | null>(null);
  const [loggedInPin, setLoggedInPin] = useState<string>('');

  const [activeGameMode, setActiveGameMode] = useState<{
    title: string;
    filterUnit?: number;
    filterGameType?: string;
  } | null>(null);
  const [certificatePair, setCertificatePair] = useState<PairProfile | null>(null);

  const fetchSectionData = async (sec: 'boys' | 'girls') => {
    setLoading(true);
    try {
      const { data: pairsData } = await supabase
        .from('public_pairs')
        .select('*')
        .eq('section', sec)
        .order('total_points', { ascending: false });

      if (pairsData) setPairs(pairsData as PairProfile[]);

      const { data: qData } = await supabase.from('questions').select('*');
      if (qData && qData.length > 0) {
        setQuestions(qData as QuestionItem[]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (section === 'boys' || section === 'girls') {
      setLoggedInPair(null);
      setLoggedInPin('');
      setActiveTab('pairs');
      fetchSectionData(section);
    }
  }, [section]);

  const handlePairLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPairForLogin) return;
    setLoginError('');

    const { data, error } = await supabase.rpc('verify_pair_login', {
      p_pair_id: selectedPairForLogin.id,
      p_pin: pinInput.trim(),
    });

    if (error || !data?.success) {
      setLoginError(data?.message || 'رقم الدخول غير صحيح، تأكدا من الرقم المكون من خانتين.');
      return;
    }

    setLoggedInPair(data.pair);
    setLoggedInPin(pinInput.trim());
    setSelectedPairForLogin(null);
    setPinInput('');
    setActiveTab('games');
  };

  const handleProgressUpdated = (updatedPair: PairProfile) => {
    setLoggedInPair(updatedPair);
    setPairs((prev) =>
      prev
        .map((p) => (p.id === updatedPair.id ? updatedPair : p))
        .sort((a, b) => b.total_points - a.total_points)
    );
  };

  if (section === 'teacher') {
    return (
      <TeacherDashboard
        onBack={() => setSection('home')}
        defaultQuestions={OFFICIAL_QUESTION_BANK}
      />
    );
  }

  if (section === 'home') {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-gradient-to-b from-sky-100 via-amber-50 to-emerald-50 flex flex-col justify-between p-4 md:p-8 font-sans"
      >
        <header className="flex justify-between items-center max-w-6xl mx-auto w-full">
          <div className="flex items-center gap-3 bg-white/90 px-4 py-2 rounded-2xl shadow-sm border border-sky-200">
            <span className="text-3xl">🌟</span>
            <div>
              <span className="text-xs font-bold text-sky-600 block">الصف الثالث الابتدائي • لغتي</span>
              <span className="font-extrabold text-gray-800">مبادرة رفقاء التعلم</span>
            </div>
          </div>

          <button
            onClick={() => setSection('teacher')}
            className="px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-bold shadow-md transition flex items-center gap-2"
          >
            <span>🔐</span>
            <span>لوحة المعلمة</span>
          </button>
        </header>

        <main className="max-w-5xl mx-auto w-full text-center my-8">
          <div className="inline-block bg-amber-400/20 border-2 border-amber-400 text-amber-900 px-6 py-2 rounded-full font-extrabold text-base md:text-lg mb-4 shadow-sm">
            ✨ «يدًا بيد نتعلم، وبالتعاون نتميز» ✨
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-sky-950 mb-4 tracking-tight">
            برنامج <span className="text-amber-500">«رفيقي سر تميزي»</span>
          </h1>

          <p className="text-lg md:text-2xl font-bold text-emerald-800 bg-white/80 backdrop-blur-sm max-w-3xl mx-auto py-4 px-6 rounded-3xl shadow-sm border border-emerald-200 mb-10">
            «قد أكون سببًا في نجاح رفيقي، ويكون رفيقي سببًا في تميزي»
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <button
              onClick={() => setSection('boys')}
              className="group bg-gradient-to-br from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all border-4 border-white text-center"
            >
              <div className="text-7xl mb-4 group-hover:scale-110 transition-transform">👦🏻🤝👦🏻</div>
              <h2 className="text-3xl font-black mb-2">الصف الثالث بنين</h2>
              <p className="text-sky-100 font-bold text-lg">بوابة رفقاء التعلم</p>
              <div className="mt-5 inline-block bg-white text-blue-700 font-extrabold px-6 py-2 rounded-full text-sm shadow">
                دخول الفصل ⬅️
              </div>
            </button>

            <button
              onClick={() => setSection('girls')}
              className="group bg-gradient-to-br from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all border-4 border-white text-center"
            >
              <div className="text-7xl mb-4 group-hover:scale-110 transition-transform">👧🏻🤝👧🏻</div>
              <h2 className="text-3xl font-black mb-2">الصف الثالث بنات</h2>
              <p className="text-pink-100 font-bold text-lg">بوابة رفيقات التعلم</p>
              <div className="mt-5 inline-block bg-white text-rose-600 font-extrabold px-6 py-2 rounded-full text-sm shadow">
                دخول الفصل ⬅️
              </div>
            </button>
          </div>
        </main>

        <footer className="text-center text-gray-600 font-semibold text-sm">
          مبادرة المراجعة التفاعلية الشاملة للفصل الدراسي الأول • جميع الأسئلة بنظام الاختيار التفاعلي
        </footer>
      </div>
    );
  }

  const isBoys = section === 'boys';
  const companionLabel = isBoys ? 'رفقاء التعلم' : 'رفيقات التعلم';
  const themeGradient = isBoys ? 'from-sky-600 to-blue-700' : 'from-pink-500 to-rose-600';

  const topPair = pairs[0];
  const weeklyTopPair = [...pairs].sort((a, b) => {
    const key = `week${currentWeek}_points` as keyof PairProfile;
    return (Number(b[key]) || 0) - (Number(a[key]) || 0);
  })[0];
  const mostImprovedPair = [...pairs].sort(
    (a, b) => (b.answered_question_ids?.length || 0) - (a.answered_question_ids?.length || 0)
  )[0];

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 pb-12">
      <div className={`bg-gradient-to-r ${themeGradient} text-white p-4 md:p-6 shadow-lg`}>
        <div className="max-w-6xl mx-auto flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSection('home')}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-xl font-bold text-sm transition"
            >
              🏠 الرئيسية
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-black">
                {isBoys ? 'الصف الثالث بنين' : 'الصف الثالث بنات'} — {companionLabel}
              </h1>
              <p className="text-xs md:text-sm opacity-90">«يدًا بيد نتعلم، وبالتعاون نتميز»</p>
            </div>
          </div>

          {loggedInPair ? (
            <div className="bg-white text-gray-900 px-4 py-2 rounded-2xl shadow flex items-center gap-3">
              <span className="text-2xl">🌟</span>
              <div>
                <div className="text-xs text-gray-500 font-bold">الفريق النشط الآن:</div>
                <div className="font-black text-sm text-emerald-700">
                  {loggedInPair.pair_name} ({loggedInPair.total_points} نقطة)
                </div>
              </div>
              <button
                onClick={() => {
                  setLoggedInPair(null);
                  setLoggedInPin('');
                }}
                className="text-xs bg-red-100 text-red-700 px-2.5 py-1 rounded-lg font-bold hover:bg-red-200"
              >
                خروج
              </button>
            </div>
          ) : (
            <div className="bg-white/20 px-4 py-2 rounded-2xl text-sm font-bold">
              👋 اختارا اسم ثنائيتكما للبدء في التحديات
            </div>
          )}
        </div>
      </div>

      <nav className="max-w-6xl mx-auto px-4 mt-6">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { id: 'pairs', label: `1. ${companionLabel}`, icon: '🤝' },
            { id: 'skills', label: '2. مهارات المراجعة', icon: '📚' },
            { id: 'games', label: '3. تحدي الرفيقين', icon: '🎮' },
