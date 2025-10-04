import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navigation from './components/Navigation';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Items from './pages/Items';
import ItemDetail from './pages/ItemDetail';
import AddItem from './pages/AddItem';
import EditItem from './pages/EditItem';
import Locations from './pages/Locations';
import AddLocation from './pages/AddLocation';
import EditLocation from './pages/EditLocation';
import Search from './pages/Search';
import Settings from './pages/Settings';

import SlideBasedTutorial from './components/SlideBasedTutorial';
import { MobileService } from './services/mobile';
import { storageService } from './services/storage';

function AppContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('Monotoco - モノトコ - 初期化中...');
        
        // Add a small delay to ensure DOM is ready
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Check LocalStorage availability first
        let isTutorialCompleted = false;
        try {
          isTutorialCompleted = storageService.isTutorialCompleted();
        } catch (storageError) {
          console.warn('LocalStorage エラー、デフォルト値を使用:', storageError);
          // If storage fails, assume tutorial is completed to avoid showing it
          isTutorialCompleted = true;
        }
        
        // Show tutorial only if it hasn't been completed before and storage is working
        if (!isTutorialCompleted) {
          setShowTutorial(true);
        }
        
        console.log('初期化完了');
        setIsLoading(false);
      } catch (err) {
        console.error('アプリの初期化エラー:', err);
        // Even if initialization fails, try to show the app
        setError(null);
        setIsLoading(false);
        setShowTutorial(false);
      }
    };

    initializeApp();
  }, []);

  // Setup back button handler with improved initialization
  useEffect(() => {
    if (!isLoading && navigate) {
      console.log('🔧 Initializing back button handler with navigate:', !!navigate);
      
      // Add delay to ensure Capacitor is fully loaded
      const timer = setTimeout(async () => {
        try {
          await MobileService.setupBackButtonHandler(navigate);
          console.log('✅ Back button handler initialized successfully');
        } catch (error) {
          console.error('❌ Error setting up back button handler:', error);
          // Retry once after additional delay
          setTimeout(async () => {
            try {
              await MobileService.setupBackButtonHandler(navigate);
              console.log('✅ Back button handler initialized on retry');
            } catch (retryError) {
              console.error('❌ Failed to setup back button handler on retry:', retryError);
            }
          }, 500);
        }
      }, 200); // Increased delay for better reliability
      
      return () => {
        clearTimeout(timer);
        // Cleanup listeners when component unmounts
        if (MobileService.isMobile()) {
          console.log('🧹 Cleaning up back button listeners');
          try {
            const { App } = require('@capacitor/app');
            App.removeAllListeners();
            console.log('✅ Back button listeners cleaned up');
          } catch (error) {
            console.error('❌ Error cleaning up listeners:', error);
          }
        }
      };
    }
  }, [isLoading, navigate]);

  if (isLoading) {
    return (
      <LoadingSpinner 
        size="large" 
        message="Monotoco - モノトコ - 読み込み中..." 
        fullScreen={true}
      />
    );
  }

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    try {
      // Mark tutorial as completed to prevent repetition
      storageService.setTutorialCompleted();
      // Clear any existing data to start with a clean slate
      storageService.clearAllData();
    } catch (error) {
      console.warn('チュートリアル完了処理でエラーが発生しましたが、続行します:', error);
    }
    // Navigate to home to start fresh
    navigate('/');
  };

  if (error) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        flexDirection: 'column',
        gap: '1rem',
        padding: '2rem',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#dc2626', marginBottom: '1rem' }}>エラーが発生しました</h1>
        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>{error}</p>
        <button 
          onClick={() => window.location.reload()}
          style={{
            padding: '0.75rem 1.5rem',
            backgroundColor: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer'
          }}
        >
          再読み込み
        </button>
      </div>
    );
  }

  return (
    <div className="app">
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/items" element={<Items />} />
          <Route path="/items/:id" element={<ItemDetail />} />
          <Route path="/items/:id/edit" element={<EditItem />} />
          <Route path="/add-item" element={<AddItem />} />
          <Route path="/locations" element={<Locations />} />
          <Route path="/add-location" element={<AddLocation />} />
          <Route path="/locations/:id/edit" element={<EditLocation />} />
          <Route path="/search" element={<Search />} />
          <Route path="/settings" element={<Settings />} />
          
        </Routes>
      </main>
      <Navigation />
      {/* Debug component for development */}

      {showTutorial && (
        <SlideBasedTutorial onComplete={handleTutorialComplete} />
      )}
    </div>
  );
}



const App = () => {
  return (
    <ErrorBoundary>
      <Router>
        <AppContent />
      </Router>
    </ErrorBoundary>
  );
}

export default App;