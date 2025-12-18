
import React, { useState } from 'react';

interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

interface QuizViewProps {
  questions: QuizQuestion[];
  onComplete: (score: number) => void;
  onCancel: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ questions, onComplete, onCancel }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const handleSelect = (idx: number) => {
    if (showFeedback) return;
    setSelected(idx);
  };

  const handleNext = () => {
    const isCorrect = selected === questions[currentIdx].answerIndex;
    if (isCorrect) setScore(s => s + 1);
    
    setShowFeedback(true);
    
    setTimeout(() => {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(c => c + 1);
        setSelected(null);
        setShowFeedback(false);
      } else {
        setIsFinished(true);
      }
    }, 2500);
  };

  if (isFinished) {
    return (
      <div className="text-center py-10">
        <div className="text-6xl mb-6">🎉</div>
        <h3 className="text-3xl font-kids text-green-600 mb-2">太棒了！測驗完成！</h3>
        <p className="text-xl text-gray-600 mb-8">你的分數是：<span className="font-bold text-blue-500">{score} / {questions.length}</span></p>
        <button 
          onClick={() => onComplete(score)}
          className="bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-10 rounded-full shadow-lg transition-transform active:scale-95"
        >
          領取獎勵並返回
        </button>
      </div>
    );
  }

  const q = questions[currentIdx];

  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm font-bold text-gray-400">問題 {currentIdx + 1} / {questions.length}</span>
        <button onClick={onCancel} className="text-gray-400 hover:text-red-500 transition-colors">
          <i className="fas fa-times text-xl"></i>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mb-6">
        <h4 className="text-xl font-bold text-gray-800 mb-8 leading-relaxed">
          {q.question}
        </h4>

        <div className="space-y-4">
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={showFeedback}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all font-medium ${
                selected === i 
                  ? (showFeedback 
                    ? (i === q.answerIndex ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500')
                    : 'bg-blue-50 border-blue-500 ring-2 ring-blue-100')
                  : (showFeedback && i === q.answerIndex ? 'bg-green-100 border-green-500' : 'bg-white border-gray-100 hover:border-blue-200')
              }`}
            >
              <span className="inline-block w-8 h-8 rounded-full bg-gray-100 text-gray-600 text-center leading-8 mr-3 font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              {opt}
            </button>
          ))}
        </div>
      </div>

      {showFeedback && (
        <div className={`p-4 rounded-2xl mb-6 text-center animate-bounce-short ${selected === q.answerIndex ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          <p className="font-bold mb-1">{selected === q.answerIndex ? '✨ 答對了！你真優秀！' : '😯 哎呀！下次會更好！'}</p>
          <p className="text-sm opacity-80">{q.explanation}</p>
        </div>
      )}

      <button
        onClick={handleNext}
        disabled={selected === null || showFeedback}
        className={`w-full py-4 rounded-2xl font-bold text-lg shadow-lg transition-all ${
          selected !== null && !showFeedback
          ? 'bg-blue-500 text-white hover:bg-blue-600 active:scale-[0.98]'
          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        {currentIdx === questions.length - 1 ? '查看結果' : '下一題'}
      </button>
    </div>
  );
};

export default QuizView;
