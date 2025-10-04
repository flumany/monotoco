import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search as SearchIcon, Filter, Package, Grid, List } from 'lucide-react';
import { storageService } from '../services/storage';
import { Item, Location, ITEM_CATEGORIES } from '../types';

const Search: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Item[]>([]);
  const [allItems, setAllItems] = useState<Item[]>([]);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isAdvancedSearch, setIsAdvancedSearch] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  // Advanced search filters
  const [filters, setFilters] = useState({
    category: '',
    locationId: '',
    priceMin: '',
    priceMax: '',
    dateFrom: '',
    dateTo: ''
  });

  useEffect(() => {
    const items = storageService.getItems();
    const locs = storageService.getLocations();
    setAllItems(items);
    setLocations(locs);
    setSearchResults(items);
  }, []);

  useEffect(() => {
    performSearch();
  }, [searchQuery, filters, allItems]);

  const performSearch = () => {
    let results = allItems;

    // Text search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      results = results.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query)) ||
        (item.barcode && item.barcode.includes(query))
      );
    }

    // Category filter
    if (filters.category) {
      results = results.filter(item => item.category === filters.category);
    }

    // Location filter
    if (filters.locationId) {
      results = results.filter(item => item.currentLocationId === filters.locationId);
    }

    // Price range filter
    if (filters.priceMin) {
      const minPrice = parseFloat(filters.priceMin);
      results = results.filter(item => item.price && item.price >= minPrice);
    }
    if (filters.priceMax) {
      const maxPrice = parseFloat(filters.priceMax);
      results = results.filter(item => item.price && item.price <= maxPrice);
    }

    // Date range filter
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      results = results.filter(item => 
        item.purchaseDate && item.purchaseDate >= fromDate
      );
    }
    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      results = results.filter(item => 
        item.purchaseDate && item.purchaseDate <= toDate
      );
    }

    setSearchResults(results);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilters({
      category: '',
      locationId: '',
      priceMin: '',
      priceMax: '',
      dateFrom: '',
      dateTo: ''
    });
  };

  const getLocationName = (locationId: string) => {
    const location = locations.find(loc => loc.id === locationId);
    return location ? location.name : '不明な場所';
  };

  const hasActiveFilters = () => {
    return searchQuery.trim() || 
           filters.category || 
           filters.locationId || 
           filters.priceMin || 
           filters.priceMax || 
           filters.dateFrom || 
           filters.dateTo;
  };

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
        <h3 className="item-title japanese-text">{item.name}</h3>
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
          <h3 className="japanese-text" style={{ margin: 0, marginBottom: '0.25rem', fontSize: '1rem' }}>{item.name}</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span className="item-category" style={{ fontSize: '0.75rem' }}>{item.category}</span>
            {item.currentLocationId && (
              <span className="japanese-text" style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                📍 {getLocationName(item.currentLocationId)}
              </span>
            )}
            {item.price && (
              <span style={{ fontWeight: 'bold', color: '#059669', fontSize: '0.875rem' }}>
                ¥{item.price.toLocaleString()}
              </span>
            )}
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
          <h1 className="page-title">アイテム検索</h1>
          <p className="page-subtitle">所持品を素早く検索・絞り込みできます</p>
          <div className="page-stats">{searchResults.length} / {allItems.length} 件表示中</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        {/* Basic Search */}
        <div className="search-container">
          <SearchIcon className="search-icon" size={20} />
          <input
            type="text"
            placeholder="アイテム名、カテゴリ、説明で検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Advanced Search Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <button
            onClick={() => setIsAdvancedSearch(!isAdvancedSearch)}
            className="btn btn-secondary"
          >
            <Filter size={18} />
            詳細検索 {isAdvancedSearch ? '閉じる' : '開く'}
          </button>
          
          {hasActiveFilters() && (
            <button
              onClick={clearFilters}
              className="btn btn-secondary"
            >
              フィルタをクリア
            </button>
          )}
        </div>

        {/* Advanced Search Filters */}
        {isAdvancedSearch && (
          <div style={{ 
            padding: '1.5rem', 
            backgroundColor: '#f8fafc', 
            borderRadius: '0.5rem',
            border: '1px solid #e2e8f0',
            marginBottom: '1rem'
          }}>
            <h3 style={{ marginBottom: '1rem' }}>詳細検索条件</h3>
            
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">カテゴリ</label>
                <select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className="form-select"
                >
                  <option value="">全てのカテゴリ</option>
                  {ITEM_CATEGORIES.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">保管場所</label>
                <select
                  value={filters.locationId}
                  onChange={(e) => handleFilterChange('locationId', e.target.value)}
                  className="form-select"
                >
                  <option value="">全ての場所</option>
                  {locations.map(location => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">価格（最小）</label>
                <input
                  type="number"
                  placeholder="0"
                  value={filters.priceMin}
                  onChange={(e) => handleFilterChange('priceMin', e.target.value)}
                  className="form-input"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label className="form-label">価格（最大）</label>
                <input
                  type="number"
                  placeholder="999999"
                  value={filters.priceMax}
                  onChange={(e) => handleFilterChange('priceMax', e.target.value)}
                  className="form-input"
                  min="0"
                />
              </div>

              <div className="form-group">
                <label className="form-label">購入日（開始）</label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">購入日（終了）</label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                  className="form-input"
                />
              </div>
            </div>
          </div>
        )}

        {/* View Mode Toggle */}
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

        {/* Search Results Summary */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          marginBottom: '1.5rem',
          padding: '0.75rem',
          backgroundColor: '#f1f5f9',
          borderRadius: '0.5rem'
        }}>
          <span>
            <strong>{searchResults.length}</strong> 件のアイテムが見つかりました
            {allItems.length !== searchResults.length && (
              <span style={{ color: '#6b7280', marginLeft: '0.5rem' }}>
                (全 {allItems.length} 件中)
              </span>
            )}
          </span>
          
          {hasActiveFilters() && (
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              フィルタが適用されています
            </span>
          )}
        </div>
      </div>

      {/* Search Results */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        {searchResults.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
            <SearchIcon size={64} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
            <h3>検索結果が見つかりません</h3>
            <p>
              {hasActiveFilters() 
                ? '検索条件を変更してもう一度お試しください' 
                : 'キーワードを入力して検索してください'
              }
            </p>
            {hasActiveFilters() && (
              <button
                onClick={clearFilters}
                className="btn btn-primary"
                style={{ marginTop: '1rem' }}
              >
                全てのアイテムを表示
              </button>
            )}
          </div>
        ) : (
          <>
            {viewMode === 'grid' ? (
              <div className="item-grid">
                {searchResults.map(item => (
                  <ItemCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {searchResults.map(item => (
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

export default Search;