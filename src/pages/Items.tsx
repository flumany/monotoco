import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Search, Grid, List } from 'lucide-react';
import { storageService } from '../services/storage';
import { Item, ITEM_CATEGORIES } from '../types';

const Items: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'category' | 'date'>('name');

  useEffect(() => {
    const allItems = storageService.getItems();
    setItems(allItems);
    setFilteredItems(allItems);
  }, []);

  useEffect(() => {
    let filtered = items;

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply category filter
    if (selectedCategory) {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'category':
          return a.category.localeCompare(b.category);
        case 'date':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

    setFilteredItems(filtered);
  }, [items, searchQuery, selectedCategory, sortBy]);

  const ItemCard: React.FC<{ item: Item }> = ({ item }) => (
    <Link 
      to={`/items/${item.id}`} 
      className="item-card"
      onClick={() => sessionStorage.removeItem('itemDetailFrom')}
    >
      {item.photos.length > 0 ? (
        <img
          src={item.photos[0]}
          alt={item.name}
          className="item-image"
        />
      ) : (
        <div 
          className="item-image"
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: '#f3f4f6'
          }}
        >
          <Package size={48} style={{ color: '#9ca3af' }} />
        </div>
      )}
      
      <div className="item-content">
        <h3 className="item-title">{item.name}</h3>
        <span className="item-category">{item.category}</span>
        {item.description && (
          <p className="item-description">
            {item.description.length > 100 
              ? `${item.description.substring(0, 100)}...` 
              : item.description
            }
          </p>
        )}
        {item.price && (
          <p style={{ fontWeight: 'bold', color: '#059669', marginTop: '0.5rem' }}>
            ¥{item.price.toLocaleString()}
          </p>
        )}
      </div>
    </Link>
  );

  const ItemListRow: React.FC<{ item: Item }> = ({ item }) => (
    <Link 
      to={`/items/${item.id}`} 
      style={{ textDecoration: 'none', color: 'inherit' }}
      onClick={() => sessionStorage.removeItem('itemDetailFrom')}
    >
      <div 
        style={{ 
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '1rem',
          backgroundColor: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '0.5rem',
          transition: 'background-color 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
      >
        {item.photos.length > 0 ? (
          <img
            src={item.photos[0]}
            alt={item.name}
            style={{
              width: '50px',
              height: '50px',
              objectFit: 'cover',
              borderRadius: '0.25rem',
              flexShrink: 0
            }}
          />
        ) : (
          <div 
            style={{ 
              width: '50px',
              height: '50px',
              backgroundColor: '#f3f4f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '0.25rem',
              flexShrink: 0
            }}
          >
            <Package size={24} style={{ color: '#9ca3af' }} />
          </div>
        )}
        
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{ margin: 0, marginBottom: '0.25rem', fontSize: '1rem' }}>{item.name}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span className="item-category" style={{ fontSize: '0.75rem' }}>{item.category}</span>
            {item.price && (
              <span style={{ fontWeight: 'bold', color: '#059669', fontSize: '0.875rem' }}>
                ¥{item.price.toLocaleString()}
              </span>
            )}
            <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
              {item.createdAt.toLocaleDateString('ja-JP')}
            </span>
          </div>
          {item.description && (
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.75rem', color: '#6b7280', lineHeight: '1.3' }}>
              {item.description.length > 60 
                ? `${item.description.substring(0, 60)}...` 
                : item.description
              }
            </p>
          )}
        </div>
      </div>
    </Link>
  );

  return (
    <div style={{ 
      paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(100vh - 120px)'
    }}>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">アイテム一覧</h1>
          <p className="page-subtitle">登録されているアイテムを管理します</p>
          <div className="page-stats">{filteredItems.length} / {items.length} 件表示中</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="grid grid-2" style={{ gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="search-container">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="アイテムを検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="filter-controls" style={{ display: 'flex', gap: '0.75rem' }}>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="form-select"
            >
              <option value="">全てのカテゴリ</option>
              {ITEM_CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'category' | 'date')}
              className="form-select"
            >
              <option value="name">名前順</option>
              <option value="category">カテゴリ順</option>
              <option value="date">作成日順</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <button
            onClick={() => setViewMode('grid')}
            className={`btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <Grid size={18} />
            グリッド
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
          >
            <List size={18} />
            リスト
          </button>
        </div>

        {filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
            <Package size={64} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3>アイテムが見つかりません</h3>
            <p>
              {items.length === 0 
                ? 'まだアイテムが登録されていません。下部の「追加」ボタンからアイテムを追加してください。' 
                : '検索条件に一致するアイテムがありません'
              }
            </p>
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="item-grid">
                {filteredItems.map(item => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {filteredItems.map(item => (
                  <ItemListRow key={item.id} item={item} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Items;