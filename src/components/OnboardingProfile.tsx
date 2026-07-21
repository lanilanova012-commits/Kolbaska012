import React from "react";
import { motion } from "motion/react";
import { User, Camera, Upload } from "lucide-react";

interface OnboardingProfileProps {
  isSavingProfile: boolean;
  setupStage: number;
  profileName: string;
  setProfileName: (val: string) => void;
  profileAge: number;
  setProfileAge: (val: number) => void;
  profileAttractiveness: number;
  setProfileAttractiveness: (val: number) => void;
  profileTraits: string;
  setProfileTraits: (val: string) => void;
  profileBio: string;
  setProfileBio: (val: string) => void;
  isEvaluatingPhoto: boolean;
  profilePhoto: string | null;
  setProfilePhoto: (val: string | null) => void;
  handlePhotoUploadAndEvaluation: (file: File) => void;
  evaluationError: string | null;
  faceScore: number;
  setFaceScore: (val: number) => void;
  profileFace: string;
  setProfileFace: (val: string) => void;
  chestScore: number;
  setChestScore: (val: number) => void;
  profileChest: string;
  setProfileChest: (val: string) => void;
  waistScore: number;
  setWaistScore: (val: number) => void;
  profileWaist: string;
  setProfileWaist: (val: string) => void;
  hipsScore: number;
  setHipsScore: (val: number) => void;
  profileHips: string;
  setProfileHips: (val: string) => void;
  vaginaScore: number;
  setVaginaScore: (val: number) => void;
  profileVagina: string;
  setProfileVagina: (val: string) => void;
  setProfileIntimate: (val: string) => void;
  anusScore: number;
  setAnusScore: (val: number) => void;
  profileAnus: string;
  setProfileAnus: (val: string) => void;
  legsScore: number;
  setLegsScore: (val: number) => void;
  profileLegs: string;
  setProfileLegs: (val: string) => void;
  profileOverall: string;
  setProfileOverall: (val: string) => void;
  profileDetailedAnalysis: string | null;
  profileImageSceneDescription: string | null;
  profilePlotContext: string | null;
  profileFormError: string | null;
  handleSaveProfile: (e: React.FormEvent) => void;
}

const getPartRatingText = (score: number): string => {
  if (score <= 15) return "Уродливо 🤢";
  if (score <= 35) return "Ниже среднего 😕";
  if (score <= 55) return "Обычное / Нормальное 🙂";
  if (score <= 75) return "Очень привлекательное 😊";
  if (score <= 85) return "Сексуально и сочно 🍓";
  if (score <= 95) return "Невероятно горячо 🔥";
  return "Божественно / Идеал мечты 👑";
};

export const OnboardingProfile: React.FC<OnboardingProfileProps> = ({
  isSavingProfile,
  setupStage,
  profileName,
  setProfileName,
  profileAge,
  setProfileAge,
  profileAttractiveness,
  setProfileAttractiveness,
  profileTraits,
  setProfileTraits,
  profileBio,
  setProfileBio,
  isEvaluatingPhoto,
  profilePhoto,
  setProfilePhoto,
  handlePhotoUploadAndEvaluation,
  evaluationError,
  faceScore,
  setFaceScore,
  profileFace,
  setProfileFace,
  chestScore,
  setChestScore,
  profileChest,
  setProfileChest,
  waistScore,
  setWaistScore,
  profileWaist,
  setProfileWaist,
  hipsScore,
  setHipsScore,
  profileHips,
  setProfileHips,
  vaginaScore,
  setVaginaScore,
  profileVagina,
  setProfileVagina,
  setProfileIntimate,
  anusScore,
  setAnusScore,
  profileAnus,
  setProfileAnus,
  legsScore,
  setLegsScore,
  profileLegs,
  setProfileLegs,
  profileOverall,
  setProfileOverall,
  profileDetailedAnalysis,
  profileImageSceneDescription,
  profilePlotContext,
  profileFormError,
  handleSaveProfile,
}) => {
  return (
    <div id="profile-setup-screen" className="min-h-screen bg-neutral-950 text-neutral-100 font-sans flex items-center justify-center p-4 relative overflow-hidden bg-[radial-gradient(#1e1e1e_1px,transparent_1px)] [background-size:24px_24px]">
      <div className="absolute inset-0 bg-neutral-950/60 backdrop-blur-sm z-0"></div>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-xl bg-neutral-900 border border-neutral-800 p-6 sm:p-8 rounded-3xl shadow-2xl relative z-10 overflow-hidden"
      >
        {isSavingProfile ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-8 text-center">
            <div className="relative">
              {/* Outer spin halo */}
              <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
              {/* Inner reverse spin pulse */}
              <div className="absolute inset-2 border-2 border-purple-500/15 border-b-purple-500 rounded-full animate-spin [animation-duration:1.5s] [animation-direction:reverse]"></div>
              <div className="absolute inset-0 flex items-center justify-center font-black text-indigo-400 text-xs animate-pulse">ИИ</div>
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-extrabold text-neutral-100 animate-pulse tracking-wide">
                Инициализация Сюжетной Линии
              </h2>
              <p className="text-xs text-neutral-400 max-w-xs leading-relaxed">
                Пожалуйста, подождите. ИИ-система подготавливает вашу личность и рассчитывает стартовые параметры...
              </p>
            </div>

            {/* Stages Stagger Progress */}
            <div className="w-full max-w-sm bg-neutral-950/60 border border-neutral-800 p-5 rounded-2xl space-y-4 text-left">
              {[
                { id: 1, title: "Чтение анкеты и характера ГГ", desc: "Анализ сильных и слабых сторон вашей личности" },
                { id: 2, title: "Синхронизация уровня вожделения", desc: "Персонажи изучают вашу внешность и параметры" },
                { id: 3, title: "Генерация стартового сюжета", desc: "Построение связей и подготовка истории" },
                { id: 4, title: "Запуск игрового мира", desc: "Инициализация 21+ интерактивного окружения" }
              ].map((stage) => {
                const isActive = setupStage === stage.id;
                const isCompleted = setupStage > stage.id;
                return (
                  <div key={stage.id} className="flex items-start gap-3 transition-opacity duration-300">
                    <div className="mt-0.5 shrink-0">
                      {isCompleted ? (
                        <div className="w-5 h-5 bg-green-500/20 border border-green-500 text-green-400 rounded-full flex items-center justify-center text-[10px] font-black">✓</div>
                      ) : isActive ? (
                        <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <div className="w-5 h-5 bg-neutral-900 border border-neutral-800 rounded-full flex items-center justify-center text-[9px] font-bold text-neutral-600">{stage.id}</div>
                      )}
                    </div>
                    <div>
                      <h4 className={`text-xs font-bold ${isActive ? "text-indigo-400 animate-pulse" : isCompleted ? "text-neutral-300 line-through opacity-75" : "text-neutral-500"}`}>
                        {stage.title}
                      </h4>
                      <p className="text-[10px] text-neutral-500 leading-tight">{stage.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {/* Glowing Accents */}
            <div className="absolute top-0 left-1/4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-1/4 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl"></div>

            <div className="text-center mb-6 space-y-2">
              <div className="mx-auto w-12 h-12 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-900/30">
                <User className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-neutral-50 via-neutral-200 to-neutral-400 bg-clip-text text-transparent">
                Инициализация Вашей Личности
              </h1>
              <p className="text-xs text-neutral-400 leading-relaxed max-w-sm mx-auto">
                Перед началом ролевой переписки настройте своего главного героя. Персонажи ИИ будут реагировать на ваше имя, пол, возраст и черты характера!
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-neutral-400 mb-1.5 uppercase">Ваше имя (Никнейм) *</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Например: Влад, Кристина"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-400 mb-1.5 uppercase">Возраст *</label>
                  <input
                    type="number"
                    required
                    min={18}
                    max={99}
                    value={profileAge}
                    onChange={(e) => setProfileAge(parseInt(e.target.value) || 20)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-100 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-400 mb-1.5 uppercase">Ваш пол *</label>
                <div className="flex items-center gap-2.5 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-200 font-semibold text-xs select-none">
                  <span className="text-rose-500 font-extrabold text-sm">♀</span> Женский (Сюжет разыгрывается от лица девушки)
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-neutral-400 uppercase">Уровень привлекательности главной героини: <span className="text-rose-400 font-extrabold">{profileAttractiveness}%</span></label>
                  <span className="text-[10px] text-rose-300 font-semibold">
                    {profileAttractiveness >= 85 ? "🔥 Сногсшибательная" : profileAttractiveness >= 65 ? "✨ Привлекательная" : profileAttractiveness >= 40 ? "😊 Обычная" : "🥶 Невзрачная"}
                  </span>
                </div>
                <div className="flex items-center gap-4 bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={profileAttractiveness}
                    onChange={(e) => setProfileAttractiveness(parseInt(e.target.value))}
                    className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-xs font-black text-rose-400 w-8 text-right">{profileAttractiveness}%</span>
                </div>
                <p className="text-[10px] text-neutral-500 mt-1 leading-normal">
                  Позволяет наглядно настроить базовое вожделение и силу reactions всех мужских персонажей в игре на вашу внешность.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-400 mb-1.5 uppercase">Черты характера (через запятую) *</label>
                <input
                  type="text"
                  required
                  value={profileTraits}
                  onChange={(e) => setProfileTraits(e.target.value)}
                  placeholder="Саркастичный, скромный, прямолинейный, отзывчивый"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-400 mb-1.5 uppercase">Короткая Биография / Род Деятельности *</label>
                <textarea
                  required
                  rows={3}
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  placeholder="Студент-программист, подрабатываю в кофейне, живу отдельно от родителей за городом."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Photo Upload Box */}
              <div className="border-t border-neutral-800/60 pt-4 space-y-3">
                <div className="flex items-center gap-1.5 text-indigo-400">
                  <Camera className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold uppercase tracking-wider">Фотография вашего героя *</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Загрузите фото для автоматической оценки ИИ. <strong className="text-amber-400">Без фото вожделение персонажей начнется с 0%</strong> и не будет расти, пока вы не загрузите снимок!
                </p>

                <div className="flex flex-col items-center justify-center border-2 border-dashed border-neutral-800 hover:border-indigo-500/50 bg-neutral-950/40 p-5 rounded-2xl transition-all relative">
                  {isEvaluatingPhoto ? (
                    <div className="py-6 flex flex-col items-center space-y-3">
                      <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-xs text-neutral-300 font-bold animate-pulse">ИИ изучает контуры лица и тела...</p>
                      <p className="text-[9px] text-neutral-500 text-center">Это займет всего пару секунд для точной оценки</p>
                    </div>
                  ) : (
                    <>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePhotoUploadAndEvaluation(file);
                        }}
                        className="hidden"
                        id="initial-photo-upload"
                      />
                      {profilePhoto ? (
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-24 h-24 rounded-2xl overflow-hidden border border-neutral-700 shadow-md">
                            <img src={profilePhoto} alt="Hero avatar" className="w-full h-full object-cover" />
                          </div>
                          <div className="flex gap-2">
                            <label
                              htmlFor="initial-photo-upload"
                              className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-bold rounded-xl cursor-pointer transition-all"
                            >
                              Заменить фото
                            </label>
                            <button
                              type="button"
                              onClick={() => {
                                setProfilePhoto(null);
                                // Reset parameters
                                setProfileFace("Привлекательное, чистое лицо");
                                setProfileChest("Упругая, округлая грудь");
                                setProfileWaist("Тонкая талия, плоский живот");
                                setProfileHips("Выразительные, округлые бёдра");
                                setProfileIntimate("Аккуратные, ухоженные интимные зоны");
                                setProfileLegs("Стройные, длинные ноги");
                                setProfileOverall("Здоровое, спортивное и ухоженное тело без уродств");
                              }}
                              className="px-3 py-1.5 bg-red-950/40 hover:bg-red-900/40 text-red-300 text-xs font-bold rounded-xl cursor-pointer border border-red-900/30 transition-all"
                            >
                              Удалить
                            </button>
                          </div>
                        </div>
                      ) : (
                        <label
                          htmlFor="initial-photo-upload"
                          className="w-full flex flex-col items-center justify-center py-4 cursor-pointer"
                        >
                          <Upload className="w-8 h-8 text-neutral-600 mb-2 group-hover:text-indigo-400" />
                          <span className="text-xs font-bold text-neutral-300">Нажмите для выбора снимка</span>
                          <span className="text-[10px] text-neutral-500 mt-1">Поддерживаются PNG, JPG до 5МБ</span>
                        </label>
                      )}
                    </>
                  )}
                </div>

                {evaluationError && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-[11px] text-amber-400 leading-relaxed text-left">
                    ⚠️ {evaluationError}
                  </div>
                )}
              </div>

              {/* Appearance Section */}
              <div className="border-t border-neutral-800/60 pt-4 space-y-4 text-left">
                <div className="flex items-center gap-1.5 text-rose-400">
                  <span>🍒</span>
                  <span className="text-xs font-bold uppercase tracking-wider">Параметры внешности героини (21+)</span>
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Настройте детальные параметры внешности вашей героини. Возле каждого параметра находится числовой слайдер (рейтинг привлекательности данной части тела от 0 до 100). Итоговый <strong className="text-rose-300">уровень привлекательности</strong> вычисляется автоматически по формуле среднего арифметического.
                </p>

                <div className="space-y-3.5">
                  {/* Лицо */}
                  <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-extrabold text-neutral-300 uppercase tracking-wide">👩 Лицо</label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md font-bold">{getPartRatingText(faceScore)}</span>
                        <span className="text-xs font-black text-rose-400">{faceScore}/100</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={profileFace}
                        onChange={(e) => setProfileFace(e.target.value)}
                        placeholder="Например: Милое личико, чувственные губы, аккуратный носик"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={faceScore}
                          onChange={(e) => setFaceScore(parseInt(e.target.value))}
                          className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Сиськи/Грудь */}
                  <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-extrabold text-neutral-300 uppercase tracking-wide">🍈 Сиськи / Грудь</label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md font-bold">{getPartRatingText(chestScore)}</span>
                        <span className="text-xs font-black text-rose-400">{chestScore}/100</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={profileChest}
                        onChange={(e) => setProfileChest(e.target.value)}
                        placeholder="Например: Упругая грудь 3-го размера, розовые соски"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={chestScore}
                          onChange={(e) => setChestScore(parseInt(e.target.value))}
                          className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Талия */}
                  <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-extrabold text-neutral-300 uppercase tracking-wide">⏳ Талия</label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md font-bold">{getPartRatingText(waistScore)}</span>
                        <span className="text-xs font-black text-rose-400">{waistScore}/100</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={profileWaist}
                        onChange={(e) => setProfileWaist(e.target.value)}
                        placeholder="Например: Тонкая осиная талия, плоский животик, пирсинг"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={waistScore}
                          onChange={(e) => setWaistScore(parseInt(e.target.value))}
                          className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Бедра */}
                  <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-extrabold text-neutral-300 uppercase tracking-wide">🍑 Бёдра</label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md font-bold">{getPartRatingText(hipsScore)}</span>
                        <span className="text-xs font-black text-rose-400">{hipsScore}/100</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={profileHips}
                        onChange={(e) => setProfileHips(e.target.value)}
                        placeholder="Например: Широкие, округлые аппетитные бёдра"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={hipsScore}
                          onChange={(e) => setHipsScore(parseInt(e.target.value))}
                          className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Вагина/Пах */}
                  <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-extrabold text-neutral-300 uppercase tracking-wide">🐱 Вагина / Пах</label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md font-bold">{getPartRatingText(vaginaScore)}</span>
                        <span className="text-xs font-black text-rose-400">{vaginaScore}/100</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={profileVagina}
                        onChange={(e) => {
                          setProfileVagina(e.target.value);
                          setProfileIntimate(e.target.value);
                        }}
                        placeholder="Например: Нежная, гладко выбритая узкая вагина"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={vaginaScore}
                          onChange={(e) => setVaginaScore(parseInt(e.target.value))}
                          className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Анус/Попа */}
                  <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-extrabold text-neutral-300 uppercase tracking-wide">🍩 Анус / Попа</label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md font-bold">{getPartRatingText(anusScore)}</span>
                        <span className="text-xs font-black text-rose-400">{anusScore}/100</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={profileAnus}
                        onChange={(e) => setProfileAnus(e.target.value)}
                        placeholder="Например: Подтянутая круглая попка, отбеленный анус"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={anusScore}
                          onChange={(e) => setAnusScore(parseInt(e.target.value))}
                          className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ноги */}
                  <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-extrabold text-neutral-300 uppercase tracking-wide">🦵 Ноги</label>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-md font-bold">{getPartRatingText(legsScore)}</span>
                        <span className="text-xs font-black text-rose-400">{legsScore}/100</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <input
                        type="text"
                        required
                        value={profileLegs}
                        onChange={(e) => setProfileLegs(e.target.value)}
                        placeholder="Например: Длинные стройные ножки, нежная кожа"
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={legsScore}
                          onChange={(e) => setLegsScore(parseInt(e.target.value))}
                          className="flex-1 accent-rose-500 h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-neutral-950/45 border border-neutral-850 p-3.5 rounded-2xl">
                  <label className="block text-[10px] font-bold text-neutral-400 mb-1 uppercase">Общее описание тела & Здоровье *</label>
                  <textarea
                    required
                    rows={2}
                    value={profileOverall}
                    onChange={(e) => setProfileOverall(e.target.value)}
                    placeholder="Например: Спортивное телосложение, ухоженная кожа, без дефектов"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-neutral-100 placeholder-neutral-700 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* AI Detailed Analysis under physical traits */}
              {(profileDetailedAnalysis || profileImageSceneDescription || profilePlotContext) && (
                <div className="border-t border-neutral-800/60 pt-4 space-y-4 text-left">
                  <div className="flex items-center gap-1.5 text-indigo-400">
                    <span>🔮</span>
                    <span className="text-xs font-bold uppercase tracking-wider">Углубленный ИИ-Анализ Внешности и Сюжета</span>
                  </div>
                  
                  <div className="space-y-3">
                    {profileDetailedAnalysis && (
                      <div className="bg-indigo-950/25 border border-indigo-900/30 p-3.5 rounded-xl space-y-1">
                        <span className="font-bold text-[9px] text-indigo-300 uppercase tracking-wider block">🎨 Психофизический Анализ & Харизма:</span>
                        <p className="text-neutral-300 text-xs leading-relaxed whitespace-pre-wrap">{profileDetailedAnalysis}</p>
                      </div>
                    )}

                    {profileImageSceneDescription && (
                      <div className="bg-purple-950/25 border border-purple-900/30 p-3.5 rounded-xl space-y-1">
                        <span className="font-bold text-[9px] text-purple-300 uppercase tracking-wider block">📸 Описание сцены & одежды на фото:</span>
                        <p className="text-neutral-300 text-xs leading-relaxed whitespace-pre-wrap">{profileImageSceneDescription}</p>
                      </div>
                    )}

                    {profilePlotContext && (
                      <div className="bg-rose-950/25 border border-rose-900/30 p-3.5 rounded-xl space-y-1">
                        <span className="font-bold text-[9px] text-rose-300 uppercase tracking-wider block">📖 Влияние на Сюжет & Реакции Окружающих:</span>
                        <p className="text-neutral-300 text-xs leading-relaxed whitespace-pre-wrap">{profilePlotContext}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {profileFormError && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-semibold text-center select-none animate-pulse">
                  ⚠️ {profileFormError}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className={`w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold tracking-wide shadow-lg shadow-purple-950/40 transition-all flex items-center justify-center gap-2 ${
                    isSavingProfile ? "opacity-75 cursor-not-allowed" : "cursor-pointer active:scale-[0.99]"
                  }`}
                >
                  {isSavingProfile ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Инициализация сюжетной линии...</span>
                    </>
                  ) : (
                    <>
                      <span>Начать Сюжетную Игру 🚀</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
};
