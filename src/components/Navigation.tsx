import React, { memo, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Package, MapPin, Settings, Plus } from 'lucide-react';

// Track navigation time to prevent back button handler interference
const trackNavigation = () => {
  if (typeof window !== 'undefined') {
    window.lastNavigationTime = Date.now();
  }
};

const Navigation: React.FC = () => {
  const location = useLocation();

  // Enhanced touch handling for better mobile experience
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const target = e.currentTarget as HTMLElement;
    target.style.transform = 'scale(0.98)';
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    const target = e.currentTarget as HTMLElement;
    setTimeout(() => {
      target.style.transform = '';
    }, 150);
  }, []);

  // Enhanced click handling
  const handleClick = useCallback(() => {
    trackNavigation();
  }, []);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className="bottom-navbar">
      <div className="bottom-nav-container">
        <Link 
          to="/" 
          className={`bottom-nav-link ${isActive('/') ? 'active' : ''}`}
          onClick={() => handleClick()}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Home size={20} />
          <span>ホーム</span>
        </Link>
        
        <div className="item-group">
          <Link 
            to="/items" 
            className={`bottom-nav-link ${isActive('/items') ? 'active' : ''}`}
            onClick={() => handleClick()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <Package size={20} />
            <span>アイテム</span>
          </Link>
          
          <Link 
            to="/add-item" 
            className={`bottom-nav-link add-button ${isActive('/add-item') ? 'active' : ''}`}
            onClick={() => handleClick()}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="add-icon-container">
              <Plus size={24} />
            </div>
          </Link>
        </div>
        
        <Link 
          to="/locations" 
          className={`bottom-nav-link ${isActive('/locations') ? 'active' : ''}`}
          onClick={() => handleClick()}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <MapPin size={20} />
          <span>保管場所</span>
        </Link>
        
        <Link 
          to="/settings" 
          className={`bottom-nav-link ${isActive('/settings') ? 'active' : ''}`}
          onClick={() => handleClick()}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Settings size={20} />
          <span>設定</span>
        </Link>
      </div>
    </nav>
  );
};

export default memo(Navigation);