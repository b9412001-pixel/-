
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { LESSONS, INITIAL_BADGES } from './constants';
import { Lesson, UserStats, Badge, Message } from './types';
import { getScienceExplanation, generateQuiz, getLessonContent } from './services/gemini';
import EyeTimer from './components/EyeTimer';
import Dashboard from './components/Dashboard';
import QuizView from './components/QuizView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'learn' | 'stats'>('home');
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [stats, setStats] = useState<UserStats>({
    points: 0,
    completedLessons: [],
    quizzesTaken: 0,
    correctAnswers: 0
  });
  const [badges, setBadges] = useState<Badge[]>(INITIAL_BADGES);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [view, setView] = useState<'content' | 'quiz'>('content');
  const [showShareToast, setShowShareToast] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // 播放可愛的點擊音效
  const playClickSound = useCallback(() => {
    const context = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(500, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, context.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.1, context.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 0.1);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const unlockBadge = useCallback((badgeId: string) => {
    setBadges(prev => {
      const isAlreadyUnlocked = prev.find(b => b.id === badgeId)?.unlocked;
      if (isAlreadyUnlocked) return prev;
      return prev.map(b => b.id === badgeId ? { ...b, unlocked: true } : b);
    });
  }, []);

  const handleRest = () => {
    playClickSound();
    unlockBadge('eye_care');
    setStats(prev => ({ ...prev, points: prev.points + 10 }));
  };

  const handleShare = async () => {
    playClickSound();
    const shareData = {
      title: '小萌老師的自然實驗室',
      text: '快來跟我一起學習國小五年級自然科學，還有可愛的小萌老師喔！',
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share cancelled or failed');
      }
    } else {
      // Fallback: Copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2000);
    }
  };

  const handleAskAi = async () => {
    if (!userInput.trim() || !selectedLesson || isAiLoading) return;
    
    playClickSound();
    const question = userInput;
    setUserInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: question }]);
    setIsAiLoading(true);

    try {
      const answer = await getScienceExplanation(selectedLesson.title, question);
      setChatMessages(prev => [...prev, { role: 'model', text: answer || '老師現在想不出來，等一下再問我好嗎？' }]);
      
      const qaCount = chatMessages.filter(m => m.role === 'user').length + 1;
      if (qaCount >= 5) unlockBadge('qa_master');
      
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'model', text: '抱歉，我的大腦當機了，請稍後再試！' }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const startQuiz = async () => {
    playClickSound();
    if (!selectedLesson) return;
    setIsQuizLoading(true);
    try {
      const q = await generateQuiz(selectedLesson.title);
      setQuizQuestions(q);
      setView('quiz');
    } catch (e) {
      alert('無法開啟測驗，請稍後再試！');
    } finally {
      setIsQuizLoading(false);
    }
  };

  const handleQuizComplete = (score: number) => {
    playClickSound();
    setStats(prev => ({
      ...prev,
      points: prev.points + score * 10,
      quizzesTaken: prev.quizzesTaken + 1,
      correctAnswers: prev.correctAnswers + score
    }));
    
    if (score === quizQuestions.length) unlockBadge('quiz_hero');
    setView('content');
    setQuizQuestions([]);
  };

  const selectLesson = async (lesson: Lesson) => {
    playClickSound();
    setSelectedLesson(lesson);
    setActiveTab('learn');
    setView('content');
    setIsAiLoading(true);
    setChatMessages([{ role: 'model', text: `正在為你準備「${lesson.title}」的精采課文，請稍等喔... 📚` }]);

    try {
      const content = await getLessonContent(lesson.title);
      setChatMessages([
        { role: 'model', text: `嗨！我是小萌老師。今天要來學習「${lesson.title}」喔！😊` },
        { role: 'model', text: content || '糟糕，老師忘記帶課本了，你直接問我問題吧！' }
      ]);
    } catch (error) {
      setChatMessages([{ role: 'model', text: `哎呀！老師剛才跌倒了。我們直接開始提問互動吧！你有什麼想了解的嗎？` }]);
    } finally {
      setIsAiLoading(false);
    }

    if (!stats.completedLessons.includes(lesson.id)) {
      setStats(prev => ({ ...prev, completedLessons: [...prev.completedLessons, lesson.id], points: prev.points + 50 }));
      unlockBadge('first_step');
    }
  };

  const changeTab = (tab: 'home' | 'learn' | 'stats') => {
    playClickSound();
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen pb-24 max-w-4xl mx-auto px-4 pt-6">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 bg-white/50 backdrop-blur p-4 rounded-3xl border border-white shadow-sm">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => changeTab('home')}>
          <div className="w-12 h-12 bg-green-400 rounded-full flex items-center justify-center text-2xl shadow-inner animate-bounce-short">
            🌱
          </div>
          <div>
            <h1 className="text-xl font-bold text-green-700 font-kids">小萌老師的自然實驗室</h1>
            <p className="text-xs text-green-600 font-medium">國小五年級 ‧ 互動學習</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Share Button */}
          <button 
            onClick={handleShare}
            className="relative bg-white hover:bg-gray-50 text-gray-600 p-2.5 rounded-2xl border-2 border-gray-100 shadow-sm transition-all active:scale-90 flex items-center group"
            title="分享給好朋友"
          >
            <i className="fas fa-share-nodes text-lg"></i>
            {showShareToast && (
              <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap animate-in fade-in zoom-in duration-200">
                已複製連結！
              </span>
            )}
          </button>

          {/* Points Display */}
          <div className="bg-yellow-100 px-4 py-2 rounded-2xl flex items-center space-x-2 border-2 border-yellow-200 shadow-sm">
            <span className="text-yellow-600 font-bold">⭐ {stats.points}</span>
            <span className="text-xs text-yellow-700 font-bold">積分</span>
          </div>
        </div>
      </header>

      {/* Main Navigation */}
      <nav className="flex space-x-2 mb-8 bg-gray-200/30 p-1.5 rounded-2xl backdrop-blur-sm">
        {[
          { id: 'home', label: '課程單元', icon: 'fa-book-open' },
          { id: 'learn', label: '互動教學', icon: 'fa-graduation-cap' },
          { id: 'stats', label: '學習成就', icon: 'fa-chart-pie' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => changeTab(tab.id as any)}
            className={`flex-1 flex items-center justify-center py-3.5 rounded-xl font-bold transition-all duration-300 ${
              activeTab === tab.id 
              ? 'bg-white text-green-600 shadow-md scale-[1.02]' 
              : 'text-gray-500 hover:text-green-500 hover:bg-white/50'
            }`}
          >
            <i className={`fas ${tab.icon} mr-2`}></i>
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Content Area */}
      <main className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {activeTab === 'home' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="col-span-1 sm:col-span-2 bg-gradient-to-r from-green-500 to-emerald-400 rounded-3xl p-8 text-white relative overflow-hidden mb-2 shadow-xl">
              <div className="relative z-10">
                <h2 className="text-3xl font-kids mb-3">準備好探索大自然了嗎？</h2>
                <p className="opacity-95 max-w-md text-lg leading-relaxed">選一個你喜歡的主題，小萌老師會主動教你重點知識，還可以跟我聊天提問喔！</p>
              </div>
              <span className="absolute -right-10 -bottom-10 text-[12rem] opacity-20 transform -rotate-12 pointer-events-none">🔬</span>
            </div>
            {LESSONS.map(lesson => (
              <button
                key={lesson.id}
                onClick={() => selectLesson(lesson)}
                className="bg-white p-6 rounded-3xl shadow-sm border border-transparent hover:border-green-300 hover:shadow-lg transition-all text-left flex items-start space-x-4 group active:scale-[0.98]"
              >
                <div className="text-4xl bg-gray-50 w-16 h-16 rounded-2xl flex items-center justify-center group-hover:bg-green-50 transition-colors group-hover:rotate-6">
                  {lesson.icon}
                </div>
                <div className="flex-1">
                  <span className="text-[11px] font-black text-green-500 uppercase tracking-widest">{lesson.category}</span>
                  <h3 className="text-lg font-bold text-gray-800 mb-1 group-hover:text-green-600 transition-colors">{lesson.title}</h3>
                  <p className="text-sm text-gray-500 leading-snug">{lesson.description}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        {activeTab === 'learn' && (
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden min-h-[550px] flex flex-col">
            {!selectedLesson ? (
              <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                <div className="text-7xl mb-6 animate-bounce">🎒</div>
                <h3 className="text-2xl font-bold text-gray-700 mb-3 font-kids">還沒選擇課程喔！</h3>
                <p className="text-gray-500 mb-8 max-w-xs">請先到課程單元挑選一個你想探索的世界，小萌老師在那邊等你！</p>
                <button 
                  onClick={() => changeTab('home')}
                  className="bg-green-500 text-white font-bold py-4 px-10 rounded-full shadow-lg hover:bg-green-600 transition-all hover:scale-105 active:scale-95"
                >
                  去選課囉！
                </button>
              </div>
            ) : view === 'content' ? (
              <>
                <div className="bg-green-50 p-5 border-b border-green-100 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <span className="text-3xl">{selectedLesson.icon}</span>
                    <div>
                      <h3 className="font-bold text-green-800 text-lg leading-none">{selectedLesson.title}</h3>
                      <p className="text-xs text-green-600 mt-1">互動教學中</p>
                    </div>
                  </div>
                  <button 
                    onClick={startQuiz}
                    disabled={isQuizLoading}
                    className="bg-orange-400 hover:bg-orange-500 text-white text-sm font-bold py-2.5 px-5 rounded-xl shadow-md disabled:opacity-50 transition-all active:scale-95 flex items-center"
                  >
                    <i className="fas fa-pencil-alt mr-2"></i>
                    {isQuizLoading ? '準備中...' : '隨堂挑戰'}
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-5 space-y-5 max-h-[450px] bg-slate-50/30">
                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                      <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
                        msg.role === 'user' 
                        ? 'bg-green-500 text-white rounded-tr-none' 
                        : 'bg-white text-gray-700 rounded-tl-none border border-gray-100'
                      }`}>
                        {msg.role === 'model' && (
                          <div className="flex items-center space-x-2 mb-1.5 border-b border-gray-50 pb-1">
                            <span className="text-xs font-black text-green-600">小萌老師 👩‍🏫</span>
                          </div>
                        )}
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                  {isAiLoading && (
                    <div className="flex justify-start">
                      <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                        <div className="flex space-x-1.5">
                          <div className="w-2.5 h-2.5 bg-green-300 rounded-full animate-bounce"></div>
                          <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-5 bg-white border-t border-gray-100">
                  <div className="relative group">
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAskAi()}
                      placeholder="針對老師剛才教的內容提問吧..."
                      className="w-full pl-5 pr-16 py-4 rounded-2xl border-2 border-gray-100 focus:outline-none focus:border-green-400 focus:ring-4 focus:ring-green-100 bg-white transition-all text-sm"
                    />
                    <button
                      onClick={handleAskAi}
                      disabled={!userInput.trim() || isAiLoading}
                      className="absolute right-2.5 top-2.5 bottom-2.5 px-5 bg-green-500 text-white rounded-xl shadow-md disabled:opacity-50 hover:bg-green-600 transition-all active:scale-90"
                    >
                      <i className="fas fa-paper-plane"></i>
                    </button>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 text-center">提示：可以問老師「光為什麼會折射？」或「太陽高度角怎麼量？」</p>
                </div>
              </>
            ) : (
              <QuizView 
                questions={quizQuestions} 
                onComplete={handleQuizComplete} 
                onCancel={() => { playClickSound(); setView('content'); }}
              />
            )}
          </div>
        )}

        {activeTab === 'stats' && (
          <Dashboard stats={stats} badges={badges} />
        )}
      </main>

      {/* Eye Care Reminder Component */}
      <EyeTimer onRest={handleRest} />

      {/* Footer Branding */}
      <footer className="mt-12 text-center">
        <div className="flex justify-center space-x-4 mb-4 grayscale opacity-50">
           <span className="text-2xl">🔬</span>
           <span className="text-2xl">🔭</span>
           <span className="text-2xl">🌡️</span>
           <span className="text-2xl">🍃</span>
        </div>
        <p className="text-gray-400 text-sm font-medium">© 2024 小萌老師自然科學工作室 ‧ 讓孩子愛上科學</p>
      </footer>
    </div>
  );
};

export default App;
