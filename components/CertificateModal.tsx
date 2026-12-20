'use client';
import React from 'react';
import { PairProfile } from '@/lib/supabase';

interface Props {
  pair: PairProfile;
  onClose: () => void;
}

export default function CertificateModal({ pair, onClose }: Props) {
  const isBoys = pair.section === 'boys';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl relative">
        <div className="flex justify-between items-center mb-4 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold"
          >
            ✕ إغلاق
          </button>
          <button
            onClick={handlePrint}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg flex items-center gap-2"
          >
            <span>🖨️</span>
            <span>طباعة الشهادة أو حفظها PDF</span>
          </button>
        </div>

        <div
          id="printable-certificate"
          dir="rtl"
          className="border-8 border-double border-amber-500 rounded-2xl p-8 bg-gradient-to-br from-amber-50 via-white to-sky-50 text-center relative overflow-hidden"
        >
          <div className="text-sm font-bold text-emerald-700 mb-1">
            المملكة العربية السعودية • وزارة التعليم
          </div>
          <div className="inline-block px-5 py-1.5 rounded-full bg-amber-100 text-amber-800 font-extrabold text-sm mb-4 border border-amber-300">
            مبادرة {isBoys ? 'رفقاء التعلم' : 'رفيقات التعلم'} — برنامج «رفيقي سر تميزي»
          </div>

          <h1 className="text-4xl font-black text-sky-900 mb-3">
            شَهَادَةُ شُكْرٍ وَتَمَيُّزٍ
          </h1>

          <p className="text-lg text-gray-600 mb-4 font-semibold">
            «يَدًا بِيَدٍ نَتَعَلَّمُ، وَبِالتَّعَاوُنِ نَتَمَيَّزُ»
          </p>

          <p className="text-xl text-gray-800 leading-relaxed mb-4">
            تُهنِّئُ معلمةُ مادةِ <strong>لُغَتِي</strong> بالصف الثالث الابتدائي الثنائيةَ المبدعةَ:
          </p>

          <div className="bg-white/90 border-2 border-sky-300 rounded-2xl py-4 px-6 mb-5 shadow-sm inline-block min-w-[70%]">
            <div className="text-2xl font-black text-amber-600 mb-2">
              🌟 {pair.pair_name} 🌟
            </div>
            <div className="text-xl font-extrabold text-sky-950">
              {isBoys ? 'الطالبان المتميزان:' : 'الطالبتان المتميزتان:'}{' '}
              <span className="text-emerald-700">{pair.student1_name}</span> و{' '}
              <span className="text-emerald-700">{pair.student2_name}</span>
            </div>
          </div>

          <p className="text-lg text-gray-700 leading-relaxed max-w-xl mx-auto mb-6">
            وذلك نظيرَ تعاونِهما المثمرِ واجتهادِهما الرائعِ في مراجعةِ مهاراتِ الفصلِ الدراسيِّ الأول،
            وحصولِهما على مجموعِ <strong className="text-amber-600 text-xl">{pair.total_points} نقطة</strong>.
            <br />
            <span className="text-sm text-gray-500 italic">
              «قد أكون سببًا في نجاح رفيقي، ويكون رفيقي سببًا في تميزي»
            </span>
          </p>

          <div className="flex justify-around items-end pt-4 border-t border-amber-200 text-gray-700 font-bold">
            <div>
              <div className="text-sm text-gray-500 mb-1">ختم المبادرة</div>
              <div className="text-2xl">🏅</div>
            </div>
            <div>
              <div className="text-sm text-gray-500 mb-1">معلمة المادة</div>
              <div className="text-base text-sky-900">أ. معلمة الصف الثالث</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
