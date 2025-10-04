import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, MapPin, TrendingUp, Clock } from 'lucide-react';
import { storageService } from '../services/storage';
import { Item } from '../types';

const Home: React.FC = () => {
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalLocations, setTotalLocations] = useState(0);
  const [categories, setCategories] = useState<{ [key: string]: number }>({});

  const updateData = () => {
    const items = storageService.getItems();
    const locations = storageService.getLocations();
    
    // Get recent items (last 5)
    const sortedItems = items.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    setRecentItems(sortedItems.slice(0, 5));
    
    // Set totals
    setTotalItems(items.length);
    setTotalLocations(locations.length);
    
    // Count categories
    const categoryCount: { [key: string]: number } = {};
    items.forEach(item => {
      categoryCount[item.category] = (categoryCount[item.category] || 0) + 1;
    });
    setCategories(categoryCount);
  };

  useEffect(() => {
    updateData();
    
    // storageイベントをリッスンしてリアルタイム更新
    const handleStorageChange = () => {
      updateData();
    };
    
    // カスタムイベントをリッスンしてチュートリアル完了後の更新
    const handleDataUpdate = () => {
      updateData();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('dataUpdated', handleDataUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('dataUpdated', handleDataUpdate);
    };
  }, []);

  return (
    <div style={{ 
      paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(100vh - 120px)'
    }}>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">ダッシュボード</h1>
          <p className="page-subtitle">所持品管理・整理整頓アプリMonotocoへようこそ</p>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginTop: '2rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Package className="text-blue-500" size={32} />
            <div>
              <h3>総アイテム数</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb' }}>
                {totalItems}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <MapPin className="text-green-500" size={32} />
            <div>
              <h3>保管場所数</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#059669' }}>
                {totalLocations}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <TrendingUp className="text-purple-500" size={32} />
            <div>
              <h3>カテゴリ数</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7c3aed' }}>
                {Object.keys(categories).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '2rem' }}>
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              <Clock size={20} style={{ display: 'inline', marginRight: '0.5rem' }} />
              最近追加されたアイテム
            </h2>
          </div>
          
          {recentItems.length === 0 ? (
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '300px',
              textAlign: 'center', 
              color: '#6b7280' 
            }}>
              <div>
                <Package size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>まだアイテムが登録されていません</p>
                <p style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>
                  下部の「追加」ボタンからアイテムを追加して始めましょう
                </p>
                <div style={{ marginTop: '1rem' }}>
                  <Link to="/settings" style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    またはサンプルデータを読み込む
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentItems.map(item => (
                <Link 
                  key={item.id} 
                  to={`/items/${item.id}`}
                  onClick={() => sessionStorage.removeItem('itemDetailFrom')}
                  style={{ 
                    textDecoration: 'none', 
                    color: 'inherit',
                    padding: '1rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {item.photos.length > 0 && (
                      <img 
                        src={item.photos[0]} 
                        alt={item.name}
                        style={{ 
                          width: '50px', 
                          height: '50px', 
                          objectFit: 'cover', 
                          borderRadius: '0.25rem' 
                        }}
                      />
                    )}
                    <div>
                      <h4>{item.name}</h4>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                        {item.category}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2 className="card-title">カテゴリ別統計</h2>
          </div>
          
          {Object.keys(categories).length === 0 ? (
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '200px',
              textAlign: 'center', 
              color: '#6b7280' 
            }}>
              <div>
                <TrendingUp size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <p>データがありません</p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {Object.entries(categories)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 5)
                .map(([category, count]) => (
                  <div 
                    key={category}
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      padding: '0.75rem',
                      backgroundColor: '#f8fafc',
                      borderRadius: '0.5rem'
                    }}
                  >
                    <span>{category}</span>
                    <span style={{ fontWeight: 'bold', color: '#2563eb' }}>
                      {count}個
                    </span>
                  </div>
                ))
              }
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: '3rem', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>クイックアクション</h2>
        <div className="grid grid-3">
          <Link to="/add-item" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Package size={32} style={{ margin: '0 auto 1rem', color: '#2563eb' }} />
            <h3>アイテム追加</h3>
            <p style={{ color: '#6b7280' }}>新しいアイテムを登録</p>
          </Link>
          
          <Link to="/locations" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <MapPin size={32} style={{ margin: '0 auto 1rem', color: '#059669' }} />
            <h3>場所管理</h3>
            <p style={{ color: '#6b7280' }}>保管場所を管理</p>
          </Link>
          
          <Link to="/search" className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
            <Package size={32} style={{ margin: '0 auto 1rem', color: '#7c3aed' }} />
            <h3>アイテム検索</h3>
            <p style={{ color: '#6b7280' }}>アイテムを探す</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;