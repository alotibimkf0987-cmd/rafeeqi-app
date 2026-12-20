'use client';
import React, { useState, useMemo } from 'react';
import { supabase, PairProfile } from '@/lib/supabase';
import { QuestionItem } from '@/data/questionBank';

interface Props {
  pair: PairProfile;
  pin: string;
  questions: QuestionItem[];
  modeTitle: string;
  filterUnit?: number;
  filterGameType?: string;
  onClose: () => void;
  onProgressUpdated: (updatedPair: PairProfile) => void;
}

export default function GameArena({
  pair,
  pin,
  questions,
  modeTitle,
  filterUnit,
  filterGameType,
  onClose,
  onProgressUpdated,
}: Props) {
  const sessionQuestions = useMemo(() => {
    let filtered = questions;
    if (filterUnit !== undefined) {
      filtered = filtered.filter((q) => q.unit_number === filterUnit);
    }
    if (filterGameType) {
      filtered = filtered.filter((q) => q.game_type === filterGameType);
    }
    if (filtered.length === 0) filtered = questions;

    const unanswered = filtered.filter((q) => !pair.answered_question_ids?.includes(q.id));
    const answered = filtered.filter((q) => pair.answered_question_ids?.includes(q.id));

    const shuffle = (arr: QuestionItem[]) => [...arr].sort(() => Math.random() - 0.5);
    return [...shuffle(unanswered), ...shuffle(answered)];
  }, [questions, filterUnit, filterGameType, pair.answered_question_ids]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string; points: number } | null>(null);
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelReady, setWheelReady] = useState(!modeTitle.includes('عجلة'));
  const [saving, setSaving] = useState(false);

  const currentQuestion = sessionQuestions[currentIndex];

  const handleSpinWheel = () => {
    setWheelSpinning(true);
    setTimeout(() => {
      setWheelSpinning(false);
      setWheelReady(true);
    }, 1500);
  };

  const handleSelectAnswer = async (optionIdx: number) => {
    if (isSubmitted || saving || !currentQuestion) return;

    setSelectedOption(optionIdx);
    setIsSubmitted(true);
    setSaving(true);

    const isCorrect = optionIdx === currentQuestion.correct_index;

    try {
      const { data } = await supabase.rpc('submit_pair_answer', {
        p_pair_id: pair.id,
        p_pin: pin,
        p_question_id: currentQuestion.id,
        p_game_name: modeTitle,
        p_is_correct: isCorrect,
        p_points: currentQuestion.points,
        p_skill_category: currentQuestion.skill_category,
      });

      if (data?.success && data.pair) {
        onProgressUpdated(data.pair as PairProfile);
        setFeedback({
          correct: isCorrect,
          points: data.points_earned || 0,
          message: isCorrect
            ? currentQuestion.encouragement_msg
            : 'محاولة رائعة يا أبطال! لا تُخصم أي نقاط، راجعا الإجابة الصحيحة المظللة بالأخضر وتابعا التقدم 💪',
        });
      } else {
        setFeedback({
          correct: isCorrect,
          points: isCorrect ? currentQuestion.points : 0,
          message: isCorrect
            ? currentQuestion.encouragement_msg
            : 'محاولة جميلة! تعلما من الإجابة الصحيحة وتابعا التحدي 🌟',
        });
      }
    } catch {
      setFeedback({
        correct: isCorrect,
        points: 0,
        message: isCorrect ? currentQuestion.encouragement_msg : 'محاولة جيدة! تابعا التحدي.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsSubmitted(false);
    setFeedback(null);
    if (modeTitle.includes('عجلة')) setWheelReady(false);

    if (currentIndex + 1 < sessionQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  if (!currentQuestion) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center shadow-lg">
        <p className="text-xl font-bold text-gray-700 mb-4">لا توجد أسئلة متاحة في هذا القسم حاليًا.</p>
        <button onClick={onClose} className="px-6 py-2 bg-sky-600 text-white rounded-xl font-bold">
          العودة
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border-4 border-amber-300">
      <div className="flex flex-wrap justify-between items-center gap-3 pb-4 mb-6 border-b-2 border-gray-100">
        <div>
          <span className="bg-amber-100 text-amber-800 text-xs font-black px-3 py-1 rounded-full">
            {currentQuestion.unit_title} • {currentQuestion.skill_category}
          </span>
          <h2 className="text-2xl font-black text-sky-950 mt-1">🎮 {modeTitle}</h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-2xl text-center">
            <span className="text-xs text-emerald-700 font-bold block">رصيد الفريق</span>
            <span className="text-xl font-black text-emerald-800">{pair.total_points} ⭐</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold"
          >
            إنهاء الجولة ✕
          </button>
        </div>
      </div>

      {!wheelReady ? (
        <div className="text-center py-10">
          <div
            className={`text-8xl mb-6 inline-block transition-transform duration-1000 ${
              wheelSpinning ? 'animate-spin' : ''
            }`}
          >
            🎡
          </div>
          <h3 className="text-2xl font-black text-gray-800 mb-3">
            أديرا عجلة الحظ لاختيار تحدي الرفيقين!
          </h3>
          <button
            onClick={handleSpinWheel}
            disabled={wheelSpinning}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xl font-black shadow-lg hover:scale-105 transition"
          >
            {wheelSpinning ? 'جاري تدوير العجلة... ✨' : 'تدوير العجلة الآن! 🎯'}
          </button>
        </div>
      ) : (
        <div>
          {currentQuestion.passage && (
            <div className="bg-sky-50 border-r-4 border-sky-500 p-5 rounded-2xl mb-6 text-lg md:text-xl leading-loose font-semibold text-gray-800">
              <div className="text-xs font-black text-sky-700 mb-1">📖 اقرآ النص بتعاون ثم أجيبا:</div>
              {currentQuestion.passage}
            </div>
          )}

          <div className="mb-6">
            <div className="text-sm font-bold text-gray-400 mb-1">
              سؤال رقم {currentIndex + 1} من {sessionQuestions.length} (قيمة السؤال: {currentQuestion.points} نقاط)
            </div>
            <h3 className="text-xl md:text-2xl font-black text-gray-900 leading-relaxed">
              {currentQuestion.question_text}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {currentQuestion.options.map((opt, idx) => {
              let btnStyle = 'bg-slate-50 hover:bg-amber-50 border-slate-200 hover:border-amber-400 text-gray-800';
              if (isSubmitted) {
                if (idx === currentQuestion.correct_index) {
                  btnStyle = 'bg-emerald-500 border-emerald-600 text-white shadow-lg scale-[1.01]';
                } else if (idx === selectedOption) {
                  btnStyle = 'bg-rose-100 border-rose-400 text-rose-900';
                } else {
                  btnStyle = 'bg-gray-50 border-gray-200 text-gray-400 opacity-60';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isSubmitted}
                  onClick={() => handleSelectAnswer(idx)}
                  className={`p-5 rounded-2xl border-2 text-right font-extrabold text-lg md:text-xl transition flex items-center gap-3 ${btnStyle}`}
                >
                  <span className="w-9 h-9 rounded-full bg-white/80 text-gray-800 flex items-center justify-center text-sm font-black shrink-0 border">
                    {['أ', 'ب', 'ج', 'د'][idx] || idx + 1}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`p-5 rounded-2xl mb-6 border-2 flex flex-wrap items-center justify-between gap-4 ${
                feedback.correct
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                  : 'bg-amber-50 border-amber-400 text-amber-950'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-4xl">{feedback.correct ? '🎉' : '💡'}</span>
                <div>
                  <div className="font-black text-lg">
                    {feedback.correct
                      ? feedback.points > 0
                        ? `إجابة صحيحة! حصلتما على +${feedback.points} نقاط`
                        : 'إجابة صحيحة! (سبق حل هذا السؤال)'
                      : 'لا بأس يا أبطال! المحاولة طريق التميز'}
                  </div>
                  <p className="font-semibold text-base">{feedback.message}</p>
                </div>
              </div>

              <button
                onClick={handleNextQuestion}
                className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-black shadow-md"
              >
                السؤال التالي ⬅️
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
