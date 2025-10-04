import React, { useState, useEffect, memo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { loadSampleDataAndClear } from '../services/sampleData';

interface TutorialOverlayProps {
  onComplete: () => void;
}

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const tutorialSteps = [
    {
      title: 'Monotoco へようこそ！',
      content: 'このアプリで持ち物管理を始めましょう。',
      highlight: 'welcome',
      targetPath: '/',
      targetElement: null,
      actionText: '次へボタンをタップしてください'
    },
    {
      title: 'アイテム管理',
      content: 'アイテムページでアイテムを管理できます。',
      highlight: 'items-tab',
      targetPath: '/',
      targetElement: 'a[href="/items"]',
      actionText: 'アイテムタブをタップしてください'
    },
    {
      title: 'アイテムを確認',
      content: 'サンプルアイテムが登録されています。下にスクロールしてアイテムを確認してください。',
      highlight: 'items',
      targetPath: '/items',
      targetElement: '.card, .item-grid, .item-list',
      actionText: '下にスクロールしてアイテムを確認してください',
      requiresScroll: true
    },
    {
      title: 'アイテムを追加',
      content: '新しいアイテムを追加してみましょう。',
      highlight: 'add-item',
      targetPath: '/items',
      targetElement: 'a[href="/add-item"], .btn-primary[href="/add-item"], .page-actions a[href="/add-item"]',
      actionText: '次へボタンをタップしてください'
    },
    {
      title: 'アイテム追加画面',
      content: 'ここでアイテム追加することができます。下にスクロールして入力フォームを確認してください。',
      highlight: 'add-item-form',
      targetPath: '/add-item',
      targetElement: '.card, .form-group, form',
      actionText: '下にスクロールしてフォームを確認してください',
      requiresScroll: true
    },
     {
       title: '保管場所に移動',
       content: 'フォームを確認できました。保管場所ボタンが強調表示されています。次へボタンをタップして保管場所ページに移動しましょう。',
       highlight: 'storage-location',
       targetPath: '/add-item',
       targetElement: 'a[href="/locations"]',
       actionText: '次へボタンをタップしてください',
       highlightOnly: true
     },
    {
       title: '保管場所を確認',
       content: '保管場所ページで保管場所を管理できます。',
       highlight: 'locations',
       targetPath: '/locations',
       targetElement: '.location-tree, .compact-location-tree',
       actionText: '次へボタンをタップしてください'
     },
    {
      title: 'ホームに戻る',
      content: 'ホーム画面に戻ってチュートリアルを完了しましょう。',
      highlight: 'home',
      targetPath: '/locations',
      targetElement: '.nav-menu a[href="/"]',
      actionText: '次へボタンをタップしてください'
    },
    {
      title: 'チュートリアル完了',
      content: 'サンプルデータを削除して開始しましょう！',
      highlight: 'complete',
      targetPath: '/',
      targetElement: null,
      actionText: '完了ボタンをタップ'
    }
  ];

  // Auto-advance based on navigation and auto-navigate to target path
  useEffect(() => {
    const currentStepData = tutorialSteps[currentStep];
    
    // Auto-navigate to target path if not already there
    if (currentStepData.targetPath && location.pathname !== currentStepData.targetPath) {
      const timer = setTimeout(() => {
        navigate(currentStepData.targetPath);
      }, 500);
      return () => clearTimeout(timer);
    }
    
    // 自動進行を無効化 - 手動ボタンでのみ進行
  }, [location.pathname, currentStep, tutorialSteps, navigate]);

  // 手動でのステップ進行のみ（自動進行を無効化）
  const handleNextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  // ホーム画面戻り時の即座データ削除
  useEffect(() => {
    if (location.pathname === '/' && currentStep > 0 && currentStep < tutorialSteps.length - 1) {
      // サンプルデータを削除
      localStorage.removeItem('items');
      localStorage.removeItem('locations');
      localStorage.removeItem('categories');
    }
  }, [location.pathname, currentStep]);

  // Add highlight effect to target elements and handle clicks
  useEffect(() => {
    if (currentStep >= tutorialSteps.length) return;
    
    const step = tutorialSteps[currentStep];
    if (!step.targetElement) return;
    
    const timer = setTimeout(() => {
      const elements = document.querySelectorAll(step.targetElement);
      
      // スクロール要求の場合
         if (step.requiresScroll) {
           let scrollTimeout: NodeJS.Timeout | undefined;
           let hasScrolled = false;
           
           const scrollHandler = () => {
             if (!hasScrolled) {
               hasScrolled = true;
               if (scrollTimeout) clearTimeout(scrollTimeout);
               // 自動進行を無効化 - スクロール時も手動ボタンでのみ進行
               window.removeEventListener('scroll', scrollHandler);
             }
           };
           
           window.addEventListener('scroll', scrollHandler, { passive: true });
           
           // スクロールハイライト効果とクリックハンドラー
           elements.forEach(element => {
             element.classList.add('tutorial-scroll-highlight');
             (element as HTMLElement).style.pointerEvents = 'auto';
             (element as HTMLElement).style.position = 'relative';
             (element as HTMLElement).style.zIndex = '10001';
             
             const handleClick = (e: Event) => {
               const target = e.target as HTMLElement;
               
               // Check if the clicked element matches the tutorial target selector
               const targetElements = document.querySelectorAll(step.targetElement);
               let isTargetElement = false;
               
               targetElements.forEach(targetEl => {
                 if (targetEl.contains(target) || targetEl === target) {
                   isTargetElement = true;
                 }
               });
               
               // Only handle tutorial interactions for target elements
               if (isTargetElement) {
                 e.preventDefault();
                 e.stopPropagation();
                 
                 // Remove highlight
                 element.classList.remove('tutorial-scroll-highlight');
                 
                 // Navigate to target path if specified
                 if (step.targetPath) {
                   setTimeout(() => {
                     navigate(step.targetPath);
                   }, 100);
                 }
               }
             };
             
             element.addEventListener('click', handleClick, false);
           });
           
           // 自動進行を無効化
           
           return () => {
             if (scrollTimeout) clearTimeout(scrollTimeout);
             window.removeEventListener('scroll', scrollHandler);
             elements.forEach(element => {
               element.classList.remove('tutorial-scroll-highlight');
               (element as HTMLElement).style.pointerEvents = '';
               (element as HTMLElement).style.position = '';
               (element as HTMLElement).style.zIndex = '';
             });
           };
         }
      

      
      // highlightOnlyフラグの場合はハイライトのみでクリック無効
      if (step.highlightOnly) {
        elements.forEach(element => {
          element.classList.add('tutorial-highlight');
          // クリックイベントは無効化
          (element as HTMLElement).style.pointerEvents = 'none';
        });
        
        return () => {
          elements.forEach(element => {
            element.classList.remove('tutorial-highlight');
            (element as HTMLElement).style.pointerEvents = '';
          });
        };
      }
      

      
      // 通常のハイライト処理
      elements.forEach(element => {
        element.classList.add('tutorial-highlight');
        // チュートリアル対象要素のみポインターイベントを有効化
        (element as HTMLElement).style.pointerEvents = 'auto';
        (element as HTMLElement).style.position = 'relative';
        (element as HTMLElement).style.zIndex = '10001';
        
        const handleClick = (e: Event) => {
          const target = e.target as HTMLElement;
          
          // Check if the clicked element matches the tutorial target selector
          const targetElements = document.querySelectorAll(step.targetElement);
          let isTargetElement = false;
          
          targetElements.forEach(targetEl => {
            if (targetEl.contains(target) || targetEl === target) {
              isTargetElement = true;
            }
          });
          
          // Only handle tutorial interactions for target elements
          if (isTargetElement) {
            e.preventDefault();
            e.stopPropagation();
            
            // Remove highlight
            element.classList.remove('tutorial-highlight');
            
            // Navigate to target path if specified
            if (step.targetPath) {
              setTimeout(() => {
                navigate(step.targetPath);
              }, 100);
            }
            
            // 自動進行を無効化 - 手動ボタンでのみ進行
          }
          // For non-target elements, let the event bubble normally without interference
        };
        
        element.addEventListener('click', handleClick, false);
        
        // Cleanup function
        return () => {
          element.removeEventListener('click', handleClick, false);
          element.classList.remove('tutorial-highlight');
          (element as HTMLElement).style.pointerEvents = '';
          (element as HTMLElement).style.position = '';
          (element as HTMLElement).style.zIndex = '';
        };
      });
    }, 500);
    
    return () => clearTimeout(timer);
  }, [currentStep, navigate]);

  // Initialize tutorial on home page only
  useEffect(() => {
    if (currentStep === 0 && location.pathname !== '/') {
      navigate('/');
    }
  }, []);

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      // Clear all tutorial highlights before completing
      const allHighlightedElements = document.querySelectorAll('.tutorial-highlight, .tutorial-scroll-highlight, .tutorial-light-highlight');
      allHighlightedElements.forEach(element => {
        element.classList.remove('tutorial-highlight', 'tutorial-scroll-highlight', 'tutorial-light-highlight');
        (element as HTMLElement).style.pointerEvents = '';
        (element as HTMLElement).style.position = '';
        (element as HTMLElement).style.zIndex = '';
      });
      
      // Load sample data and then clear all data
      await loadSampleDataAndClear();
      console.log('Tutorial completed with sample data load and clear');
      
      // Trigger custom event to update home page statistics
      window.dispatchEvent(new CustomEvent('dataUpdated'));
      
      // Navigate to home
      navigate('/');
      
      // Complete the tutorial
      onComplete();
      
    } catch (error) {
      console.error('Error completing tutorial:', error);
      alert('チュートリアルの完了処理でエラーが発生しました');
    } finally {
      setIsCompleting(false);
    }
  };

  const currentStepData = tutorialSteps[currentStep];
  const isLastStep = currentStep === tutorialSteps.length - 1;

  return (
    <>
      {/* CSS for highlight effect */}
      <style>
        {`
          .tutorial-overlay {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            background: rgba(0, 0, 0, 0.7) !important;
            z-index: 50000 !important;
            backdrop-filter: blur(2px) !important;
            -webkit-backdrop-filter: blur(2px) !important;
          }
          .tutorial-highlight {
             position: relative !important;
             z-index: 50002 !important;
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.9), 0 0 30px rgba(59, 130, 246, 0.7), inset 0 0 0 2px rgba(255, 255, 255, 0.8) !important;
            border-radius: 12px !important;
            animation: tutorial-pulse 2s infinite;
            cursor: pointer !important;
            background-color: rgba(255, 255, 255, 0.95) !important;
            transform: scale(1.05) !important;
            transition: all 0.3s ease !important;
            outline: none !important;
          }
          .tutorial-scroll-highlight {
             position: relative !important;
             z-index: 50002 !important;
            box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.9), 0 0 30px rgba(34, 197, 94, 0.7), inset 0 0 0 2px rgba(255, 255, 255, 0.8) !important;
            border-radius: 12px !important;
            animation: tutorial-scroll-pulse 2s infinite;
            background-color: rgba(255, 255, 255, 0.95) !important;
            transform: scale(1.02) !important;
            transition: all 0.3s ease !important;
            outline: none !important;
          }
          .tutorial-light-highlight {
            position: relative !important;
            z-index: 50002 !important;
            box-shadow: 0 0 0 2px rgba(156, 163, 175, 0.5), 0 0 15px rgba(156, 163, 175, 0.3) !important;
            border-radius: 8px !important;
            background-color: rgba(255, 255, 255, 0.9) !important;
            transition: all 0.3s ease !important;
            outline: none !important;
          }
          .tutorial-highlight:hover {
            box-shadow: 0 0 0 5px rgba(59, 130, 246, 1), 0 0 40px rgba(59, 130, 246, 0.9), inset 0 0 0 2px rgba(255, 255, 255, 1) !important;
            background-color: rgba(255, 255, 255, 1) !important;
            transform: scale(1.08) !important;
          }
          .tutorial-highlight::before {
            content: '';
            position: absolute;
            top: -8px;
            left: -8px;
            right: -8px;
            bottom: -8px;
            background: linear-gradient(45deg, rgba(59, 130, 246, 0.3), rgba(147, 51, 234, 0.3));
            border-radius: 16px;
            z-index: -1;
            animation: tutorial-glow 2s infinite;
          }
          @keyframes tutorial-pulse {
            0%, 100% { 
              box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.9), 0 0 30px rgba(59, 130, 246, 0.7), inset 0 0 0 2px rgba(255, 255, 255, 0.8);
            }
            50% { 
              box-shadow: 0 0 0 6px rgba(59, 130, 246, 0.7), 0 0 45px rgba(59, 130, 246, 0.9), inset 0 0 0 2px rgba(255, 255, 255, 1);
            }
          }
          @keyframes tutorial-glow {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 0.8; }
          }
          @keyframes tutorial-scroll-pulse {
            0%, 100% { 
              box-shadow: 0 0 0 4px rgba(34, 197, 94, 0.9), 0 0 30px rgba(34, 197, 94, 0.7), inset 0 0 0 2px rgba(255, 255, 255, 0.8);
            }
            50% { 
              box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.7), 0 0 45px rgba(34, 197, 94, 0.9), inset 0 0 0 2px rgba(255, 255, 255, 1);
            }
          }
        `}
      </style>
      
      {/* 全画面を覆う背景レイヤー */}
      <div className="tutorial-overlay" />
      
      {/* チュートリアルコンテンツレイヤー */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 50001,
        padding: '1rem',
        paddingBottom: '6rem',
        pointerEvents: 'none'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '1rem',
          padding: '1rem 1.25rem',
          maxWidth: '95%',
          width: '100%',
          minHeight: '140px',
          maxHeight: '160px',
          overflow: 'visible',
          position: 'relative',
          boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15), 0 -2px 10px rgba(0, 0, 0, 0.1)',
          border: '2px solid #f0f9ff',
          pointerEvents: 'auto',
          zIndex: 50003
        }}>
          {/* Content */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
            <div style={{ flex: 1 }}>
              <h3 style={{
                margin: '0 0 0.5rem 0',
                fontSize: '1rem',
                color: '#1f2937',
                fontWeight: '600',
                lineHeight: '1.2'
              }}>
                {currentStepData.title}
              </h3>
              <p style={{
                margin: '0 0 0.5rem 0',
                fontSize: '0.85rem',
                color: '#6b7280',
                lineHeight: '1.4',
                wordBreak: 'break-word'
              }}>
                {currentStepData.content}
              </p>

            </div>

            {/* Right side - Progress and completion */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.5rem',
              marginLeft: '1rem'
            }}>
              {/* Progress indicator */}
              <div style={{
                display: 'flex',
                gap: '0.2rem'
              }}>
                {tutorialSteps.map((_, index) => (
                  <div
                    key={index}
                    style={{
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      backgroundColor: index <= currentStep ? '#22c55e' : '#e5e7eb',
                      transition: 'background-color 0.3s'
                    }}
                  />
                ))}
              </div>
              
              <span style={{
                fontSize: '0.65rem',
                color: '#6b7280',
                fontWeight: '500'
              }}>
                {currentStep + 1}/{tutorialSteps.length}
              </span>

              {/* Navigation buttons */}
              <div style={{
                display: 'flex',
                gap: '0.3rem',
                alignItems: 'center'
              }}>
                {currentStep > 0 && (
                  <button
                    onClick={() => setCurrentStep(currentStep - 1)}
                    style={{
                      padding: '0.3rem 0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.25rem',
                      backgroundColor: 'white',
                      color: '#6b7280',
                      cursor: 'pointer',
                      fontSize: '0.6rem',
                      fontWeight: '500'
                    }}
                  >
                    ← 戻る
                  </button>
                )}
                
                {!isLastStep && (
                  <button
                    onClick={handleNextStep}
                    style={{
                      padding: '0.3rem 0.5rem',
                      border: 'none',
                      borderRadius: '0.25rem',
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      cursor: 'pointer',
                      fontSize: '0.6rem',
                      fontWeight: '500'
                    }}
                  >
                    次へ →
                  </button>
                )}
                
                {isLastStep && (
                  <button
                    onClick={handleComplete}
                    disabled={isCompleting}
                    style={{
                      padding: '0.4rem 0.8rem',
                      border: 'none',
                      borderRadius: '0.3rem',
                      backgroundColor: '#22c55e',
                      color: 'white',
                      cursor: isCompleting ? 'not-allowed' : 'pointer',
                      fontSize: '0.65rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.2rem'
                    }}
                  >
                    {isCompleting ? (
                      <>
                        <div style={{
                          width: '12px',
                          height: '12px',
                          border: '2px solid #ffffff',
                          borderTop: '2px solid transparent',
                          borderRadius: '50%',
                          animation: 'spin 1s linear infinite',
                          marginRight: '6px'
                        }} />
                        データ処理中...
                        <style>
                          {`
                            @keyframes spin {
                              0% { transform: rotate(0deg); }
                              100% { transform: rotate(360deg); }
                            }
                          `}
                        </style>
                      </>
                    ) : (
                      <>
                        <CheckCircle size={10} />
                        完了
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
     </>
   );
};

export default memo(TutorialOverlay);