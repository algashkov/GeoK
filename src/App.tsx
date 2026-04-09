import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, 
  BookOpen, 
  CheckCircle2, 
  Trophy, 
  ArrowRight, 
  RotateCcw, 
  MapPin, 
  Info,
  Sparkles,
  Loader2,
  ArrowLeft
} from "lucide-react";
import confetti from "canvas-confetti";
import { processNomenclature, LocationData } from "./services/geminiService";
import MapComponent from "./components/MapComponent";
import { cn } from "./lib/utils";

type Step = "setup" | "processing" | "learning" | "quiz-choice" | "quiz-map" | "result";

export default function App() {
  const [step, setStep] = useState<Step>("setup");
  const [input, setInput] = useState("");
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [quizOptions, setQuizOptions] = useState<LocationData[]>([]);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [viewedLocations, setViewedLocations] = useState<Set<string>>(new Set());

  // Mark as viewed when selected
  useEffect(() => {
    if (selectedLocation) {
      setViewedLocations(prev => new Set(prev).add(selectedLocation.name));
    }
  }, [selectedLocation]);

  // Handle nomenclature processing
  const handleStartLearning = async () => {
    if (!input.trim()) return;
    setStep("processing");
    const data = await processNomenclature(input);
    if (data.length > 0) {
      setLocations(data);
      setStep("learning");
      setSelectedLocation(data[0]);
    } else {
      setStep("setup");
      alert("Что-то пошло не так. Пожалуйста, попробуйте другой список.");
    }
  };

  // Prepare Quiz Choice Options
  useEffect(() => {
    if ((step === "quiz-choice" || step === "quiz-map") && locations.length > 0) {
      const current = locations[quizIndex];
      const others = locations.filter(l => l.name !== current.name);
      const shuffledOthers = [...others].sort(() => 0.5 - Math.random()).slice(0, 3);
      const options = [...shuffledOthers, current].sort(() => 0.5 - Math.random());
      setQuizOptions(options);
    }
  }, [step, quizIndex, locations]);

  const handleChoiceSelect = (choice: LocationData) => {
    const current = locations[quizIndex];
    if (choice.name === current.name) {
      setScore(s => s + 1);
      setFeedback({ correct: true, message: "Правильно! Отличная работа! 🎉" });
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } else {
      setFeedback({ correct: false, message: `Ой! Это был(а) ${choice.name}. Попробуй еще раз! 🧐` });
    }

    setTimeout(() => {
      setFeedback(null);
      if (quizIndex < locations.length - 1) {
        setQuizIndex(i => i + 1);
      } else {
        setStep("quiz-map");
        setQuizIndex(0);
      }
    }, 2000);
  };

  const handleMapPoint = (loc: LocationData) => {
    if (step !== "quiz-map") return;
    const current = locations[quizIndex];
    
    if (loc.name === current.name) {
      setScore(s => s + 1);
      setFeedback({ correct: true, message: "Идеально! Ты нашел это место! 📍" });
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#3B82F6', '#F97316', '#10B981']
      });
    } else {
      setFeedback({ correct: false, message: `Не совсем! Это был(а) ${loc.name}.` });
    }

    setTimeout(() => {
      setFeedback(null);
      if (quizIndex < locations.length - 1) {
        setQuizIndex(i => i + 1);
      } else {
        setStep("result");
      }
    }, 2000);
  };

  const reset = () => {
    setStep("setup");
    setLocations([]);
    setQuizIndex(0);
    setScore(0);
    setInput("");
    setViewedLocations(new Set());
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-[#FDFCF9]">
      <main className={cn(
        "flex-1 flex flex-col relative overflow-hidden",
        step === "learning" ? "p-0" : "p-4 md:p-8 max-w-7xl mx-auto w-full"
      )}>
        <AnimatePresence mode="wait">
          {/* Step: Setup */}
          {step === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto space-y-8 py-12"
            >
              <div className="flex flex-col items-center gap-4 mb-8">
                <div className="w-20 h-20 bg-orange-500 rounded-[2rem] flex items-center justify-center shadow-2xl shadow-orange-200">
                  <Globe className="text-white w-10 h-10" />
                </div>
                <div className="text-center">
                  <h1 className="text-4xl font-display font-bold tracking-tight text-slate-800">ГеоДетки</h1>
                  <p className="text-sm font-bold text-orange-500 uppercase tracking-widest mt-1">Исследователь Географии</p>
                </div>
              </div>

              <div className="text-center space-y-4">
                <h2 className="text-3xl font-display font-bold text-slate-700">Что будем учить сегодня?</h2>
                <p className="text-lg text-slate-500">Введи список стран, городов или достопримечательностей.</p>
              </div>

              <div className="glass p-8 rounded-[2rem] space-y-6 card-shadow">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-700">Список объектов</h3>
                  <button 
                    onClick={() => setInput(`Острова: Новая Зеландия, Сахалин, Мадагаскар\nПолуострова: Камчатка, Скандинавский\nМоря: Черное, Средиземное\nВодопады: Анхель, Виктория`)}
                    className="text-xs font-bold text-orange-500 hover:text-orange-600 bg-orange-50 px-3 py-1 rounded-full transition-colors"
                  >
                    Загрузить пример
                  </button>
                </div>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Например: Франция, Токио, река Нил, Эверест..."
                  className="w-full h-48 p-6 bg-slate-50 rounded-2xl border-2 border-slate-100 focus:border-orange-400 focus:ring-0 transition-all text-lg resize-none"
                />
                <button
                  onClick={handleStartLearning}
                  disabled={!input.trim()}
                  className="w-full py-5 bg-orange-500 text-white rounded-2xl font-bold text-xl shadow-xl shadow-orange-200 hover:bg-orange-600 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
                >
                  Начать приключение <ArrowRight />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { icon: BookOpen, title: "Учи", desc: "Интересные факты" },
                  { icon: CheckCircle2, title: "Тест", desc: "Проверь знания" },
                  { icon: MapPin, title: "Изучай", desc: "Найди на карте" }
                ].map((item, i) => (
                  <div key={i} className="p-4 bg-white rounded-2xl border border-slate-100 flex flex-col items-center text-center gap-2">
                    <item.icon className="text-orange-500" size={24} />
                    <h3 className="font-bold text-slate-800">{item.title}</h3>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Step: Processing */}
          {step === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-[60vh] gap-6"
            >
              <div className="relative">
                <Loader2 className="w-16 h-16 text-orange-500 animate-spin" />
                <Sparkles className="absolute -top-2 -right-2 text-yellow-400 animate-pulse" />
              </div>
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-display font-bold text-slate-800">Готовим твою карту...</h2>
                <p className="text-slate-500">Искусственный интеллект ищет лучшие места для тебя!</p>
              </div>
            </motion.div>
          )}

          {/* Step: Learning */}
          {step === "learning" && (
            <motion.div
              key="learning"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative w-full h-screen overflow-hidden"
            >
              {/* Full Screen Map */}
              <div className="absolute inset-0 z-0">
                <MapComponent 
                  locations={locations} 
                  onMarkerClick={setSelectedLocation}
                  highlightedLocation={selectedLocation}
                />
              </div>

              {/* Top Left: Back Button */}
              <button
                onClick={reset}
                className="absolute top-6 left-6 z-20 p-4 bg-white/90 backdrop-blur shadow-xl rounded-2xl text-slate-700 hover:bg-white transition-all active:scale-95"
              >
                <ArrowLeft size={24} />
              </button>

              {/* Left Sidebar: List of Locations */}
              <div className="absolute top-24 left-6 bottom-32 w-72 z-10 flex flex-col">
                <div className="glass p-5 rounded-[2rem] card-shadow flex flex-col h-full overflow-hidden">
                  <h3 className="font-display font-bold text-slate-800 mb-4 flex items-center justify-between">
                    <span>Список</span>
                    <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full">
                      {viewedLocations.size} / {locations.length}
                    </span>
                  </h3>
                  <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                    {locations.map((loc, idx) => (
                      <button
                        key={loc.name}
                        onClick={() => setSelectedLocation(loc)}
                        className={cn(
                          "w-full p-3 rounded-xl text-left flex items-center gap-3 transition-all active:scale-[0.98]",
                          selectedLocation?.name === loc.name 
                            ? "bg-orange-500 text-white shadow-lg shadow-orange-200" 
                            : viewedLocations.has(loc.name)
                            ? "bg-green-50 text-slate-700 border border-green-100"
                            : "bg-white text-slate-600 border border-slate-100 hover:bg-slate-50"
                        )}
                      >
                        <span className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                          selectedLocation?.name === loc.name 
                            ? "bg-white/20" 
                            : "bg-slate-100"
                        )}>
                          {idx + 1}
                        </span>
                        <span className="truncate font-medium flex-1">{loc.name}</span>
                        {viewedLocations.has(loc.name) && (
                          <CheckCircle2 size={14} className={selectedLocation?.name === loc.name ? "text-white" : "text-green-500"} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Bar */}
              <div className="absolute bottom-6 left-6 right-6 h-24 z-10 flex gap-4">
                <div className="flex-1 glass p-6 rounded-[2rem] card-shadow flex items-center gap-4 overflow-hidden">
                  <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center shrink-0">
                    <Info className="text-orange-500" size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <AnimatePresence mode="wait">
                      {selectedLocation ? (
                        <motion.div
                          key={selectedLocation.name}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider truncate">
                            {selectedLocation.category}: {selectedLocation.name}
                          </h4>
                          <p className="text-slate-700 font-medium line-clamp-2 italic">
                            "{selectedLocation.funFact}"
                          </p>
                        </motion.div>
                      ) : (
                        <p className="text-slate-400">Выбери место на карте или в списке!</p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setStep("quiz-choice");
                    setQuizIndex(0);
                  }}
                  className="px-10 bg-blue-600 text-white rounded-[2rem] font-bold text-xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-[0.98] shrink-0"
                >
                  Начать тест <CheckCircle2 />
                </button>
              </div>
            </motion.div>
          )}

          {/* Step: Quiz Choice */}
          {step === "quiz-choice" && (
            <motion.div
              key="quiz-choice"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto space-y-8 py-8 relative"
            >
              {/* Back Button */}
              <button
                onClick={() => setStep("learning")}
                className="absolute -top-4 -left-12 p-3 bg-white shadow-lg rounded-xl text-slate-600 hover:bg-slate-50 transition-all"
              >
                <ArrowLeft size={20} />
              </button>

              <div className="text-center space-y-2">
                <span className="text-sm font-bold text-blue-500 uppercase tracking-widest">Этап 1: Опознание</span>
                <h2 className="text-3xl font-display font-bold text-slate-800">
                  Где находится <span className="text-orange-500">{locations[quizIndex].name}</span>?
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                <div className="h-[40vh] lg:h-[50vh]">
                  <MapComponent 
                    locations={locations} 
                    showMarkers={true}
                    highlightedLocation={feedback?.correct ? locations[quizIndex] : null}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {quizOptions.map((option, i) => (
                    <button
                      key={i}
                      disabled={!!feedback}
                      onClick={() => handleChoiceSelect(option)}
                      className={cn(
                        "p-6 rounded-2xl border-2 text-left text-xl font-bold transition-all active:scale-[0.98]",
                        feedback?.correct && option.name === locations[quizIndex].name 
                          ? "bg-green-500 border-green-500 text-white shadow-lg shadow-green-200" 
                          : feedback && !feedback.correct && option.name === locations[quizIndex].name
                          ? "bg-green-100 border-green-500 text-green-700"
                          : "bg-white border-slate-100 text-slate-700 hover:border-blue-400 hover:bg-blue-50"
                      )}
                    >
                      {option.name}
                    </button>
                  ))}
                </div>
              </div>

              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className={cn(
                      "p-4 rounded-xl text-center font-bold text-lg",
                      feedback.correct ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}
                  >
                    {feedback.message}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Step: Quiz Map */}
          {step === "quiz-map" && (
            <motion.div
              key="quiz-map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-5xl mx-auto space-y-8 py-8 h-full flex flex-col relative"
            >
              {/* Back Button */}
              <button
                onClick={() => setStep("learning")}
                className="absolute top-0 -left-12 p-3 bg-white shadow-lg rounded-xl text-slate-600 hover:bg-slate-50 transition-all"
              >
                <ArrowLeft size={20} />
              </button>

              <div className="text-center space-y-2">
                <span className="text-sm font-bold text-orange-500 uppercase tracking-widest">Этап 2: Точность</span>
                <h2 className="text-3xl font-display font-bold text-slate-800">
                  Укажи на <span className="text-blue-600">{locations[quizIndex].name}</span> на карте!
                </h2>
              </div>

              <div className="flex-1 min-h-[50vh] relative">
                <MapComponent 
                  locations={locations} 
                  onMarkerClick={handleMapPoint}
                  showMarkers={true} 
                  highlightedLocation={feedback?.correct ? locations[quizIndex] : null}
                />
                
                <AnimatePresence>
                  {feedback && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="absolute top-4 left-1/2 -translate-x-1/2 z-10"
                    >
                      <div className={cn(
                        "px-8 py-4 rounded-2xl shadow-2xl font-bold text-xl",
                        feedback.correct ? "bg-green-500 text-white" : "bg-red-500 text-white"
                      )}>
                        {feedback.message}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* Step: Result */}
          {step === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-2xl mx-auto text-center py-20 space-y-12"
            >
              <div className="relative inline-block">
                <div className="w-48 h-48 bg-yellow-400 rounded-full flex items-center justify-center shadow-2xl shadow-yellow-200 mx-auto">
                  <Trophy className="text-white w-24 h-24" />
                </div>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-4 border-dashed border-yellow-200 rounded-full -m-4"
                />
              </div>

              <div className="space-y-4">
                <h2 className="text-5xl font-display font-bold text-slate-800">Мастер Географии!</h2>
                <p className="text-2xl text-slate-600">
                  Ты набрал(а) <span className="font-bold text-orange-500">{score}</span> очков из {locations.length * 2}!
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={reset}
                  className="px-10 py-5 bg-slate-800 text-white rounded-2xl font-bold text-xl hover:bg-slate-900 transition-all flex items-center justify-center gap-3"
                >
                  <RotateCcw /> Новый список
                </button>
                <button
                  onClick={() => {
                    setStep("learning");
                    setQuizIndex(0);
                    setScore(0);
                  }}
                  className="px-10 py-5 bg-orange-500 text-white rounded-2xl font-bold text-xl shadow-xl shadow-orange-200 hover:bg-orange-600 transition-all flex items-center justify-center gap-3"
                >
                  Повторить карту
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-slate-400 text-sm">
        <p>© 2026 ГеоДетки • Сделано для любознательных умов</p>
      </footer>
    </div>
  );
}
