import React, { useState } from 'react';

interface TutorialSlide {
  id: number;
  title: string;
  content: string;
  image?: string;
}

interface SlideBasedTutorialProps {
  onComplete: () => void;
}

const tutorialSlides: TutorialSlide[] = [
  {
    id: 1,
    title: "Monotoco - モノトコ へようこそ！",
    content: "このアプリは、あなたの持ち物を効率的に管理するためのツールです。アイテムの場所を記録し、簡単に見つけることができます。"
  },
  {
    id: 2,
    title: "アイテムの管理",
    content: "持ち物を登録して、どこに置いたかを記録できます。写真を撮って、詳細な情報と一緒に保存しましょう。"
  },
  {
    id: 3,
    title: "場所の管理",
    content: "家の中の部屋や収納場所を登録して、アイテムがどこにあるかを整理できます。"
  },
  {
    id: 4,
    title: "検索機能",
    content: "アイテム名や場所で簡単に検索できます。探し物がすぐに見つかります。"
  },
  {
    id: 5,
    title: "始めましょう！",
    content: "準備完了です！早速アイテムを登録して、整理整頓を始めてみましょう。"
  }
];

const SlideBasedTutorial: React.FC<SlideBasedTutorialProps> = ({ onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => {
    if (currentSlide < tutorialSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onComplete();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const skipTutorial = () => {
    onComplete();
  };

  const currentSlideData = tutorialSlides[currentSlide];

  return (
    <div className="tutorial-overlay">
      <div className="tutorial-background" onClick={skipTutorial}></div>
      <div className="tutorial-slide-container">
        <div className="tutorial-slide">
          <div className="tutorial-slide-header">
            <h2>{currentSlideData.title}</h2>
            <button className="tutorial-skip-btn" onClick={skipTutorial}>
              スキップ
            </button>
          </div>
          
          <div className="tutorial-slide-content">
            <p>{currentSlideData.content}</p>
          </div>
          
          <div className="tutorial-slide-footer">
            <div className="tutorial-progress">
              {tutorialSlides.map((_, index) => (
                <div
                  key={index}
                  className={`tutorial-progress-dot ${index === currentSlide ? 'active' : ''}`}
                />
              ))}
            </div>
            
            <div className="tutorial-slide-controls">
              {currentSlide > 0 && (
                <button className="tutorial-btn tutorial-btn-secondary" onClick={prevSlide}>
                  戻る
                </button>
              )}
              <button className="tutorial-btn tutorial-btn-primary" onClick={nextSlide}>
                {currentSlide === tutorialSlides.length - 1 ? '開始' : '次へ'}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        .tutorial-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 50000;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .tutorial-background {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(4px);
        }
        
        .tutorial-slide-container {
          position: relative;
          z-index: 50001;
          max-width: 500px;
          width: 90%;
          max-height: 80vh;
          margin: 0 auto;
        }
        
        .tutorial-slide {
          background: white;
          border-radius: 16px;
          padding: 2rem;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
          animation: slideIn 0.3s ease-out;
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .tutorial-slide-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        
        .tutorial-slide-header h2 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 600;
          color: #1f2937;
        }
        
        .tutorial-skip-btn {
          background: none;
          border: none;
          color: #6b7280;
          cursor: pointer;
          font-size: 0.875rem;
          padding: 0.5rem;
          border-radius: 4px;
          transition: color 0.2s;
        }
        
        .tutorial-skip-btn:hover {
          color: #374151;
          background-color: #f3f4f6;
        }
        
        .tutorial-slide-content {
          margin-bottom: 2rem;
        }
        
        .tutorial-slide-content p {
          margin: 0;
          font-size: 1rem;
          line-height: 1.6;
          color: #4b5563;
        }
        
        .tutorial-slide-footer {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .tutorial-progress {
          display: flex;
          justify-content: center;
          gap: 0.5rem;
        }
        
        .tutorial-progress-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #d1d5db;
          transition: background-color 0.2s;
        }
        
        .tutorial-progress-dot.active {
          background-color: #667eea;
        }
        
        .tutorial-slide-controls {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
        }
        
        .tutorial-btn {
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
          min-width: 80px;
        }
        
        .tutorial-btn-primary {
          background-color: #667eea;
          color: white;
        }
        
        .tutorial-btn-primary:hover {
          background-color: #5a67d8;
          transform: translateY(-1px);
        }
        
        .tutorial-btn-secondary {
          background-color: #f3f4f6;
          color: #374151;
        }
        
        .tutorial-btn-secondary:hover {
          background-color: #e5e7eb;
        }
        
        @media (max-width: 640px) {
          .tutorial-slide {
            padding: 1.5rem;
          }
          
          .tutorial-slide-header h2 {
            font-size: 1.25rem;
          }
          
          .tutorial-slide-controls {
            flex-direction: column;
          }
          
          .tutorial-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default SlideBasedTutorial;