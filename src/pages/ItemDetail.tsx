import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, MapPin, Calendar, DollarSign, Tag, X, ZoomIn } from 'lucide-react';
import { storageService } from '../services/storage';
import { Item, Location } from '../types';

const ItemDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const locationState = useLocation();
  const [item, setItem] = useState<Item | null>(null);
  const [location, setLocation] = useState<Location | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  // Create location display with hierarchy
  const getLocationDisplayName = (location: Location): string => {
    const locations = storageService.getLocations();
    const parts: string[] = [];
    
    let current: Location | undefined = location;
    while (current) {
      parts.unshift(current.name);
      current = locations.find(loc => loc.id === current?.parentLocationId);
    }
    
    return parts.join(' > ');
  };

  useEffect(() => {
    if (id) {
      const items = storageService.getItems();
      const foundItem = items.find(item => item.id === id);
      setItem(foundItem || null);

      if (foundItem && foundItem.currentLocationId) {
        const locations = storageService.getLocations();
        const foundLocation = locations.find(loc => loc.id === foundItem.currentLocationId);
        setLocation(foundLocation || null);
      }
    }

    // ページを離れる際にsessionStorageをクリア
    return () => {
      // 戻るボタンを使った場合以外でページを離れる際にクリア
      const timer = setTimeout(() => {
        sessionStorage.removeItem('itemDetailFrom');
      }, 100);
      
      clearTimeout(timer);
    };
  }, [id]);

  const handleDelete = () => {
    if (item && window.confirm('このアイテムを削除してもよろしいですか？')) {
      storageService.deleteItem(item.id);
      storageService.addHistory({
        id: storageService.generateId(),
        itemId: item.id,
        operationType: 'delete',
        previousLocationId: item.currentLocationId,
        timestamp: new Date()
      });
      navigate('/items');
    }
  };

  // 戻り先を決定する関数
  const getBackPath = () => {
    const state = locationState.state as { from?: string } | null;
    const sessionFrom = sessionStorage.getItem('itemDetailFrom');
    
    if (state?.from === 'locations' || sessionFrom === 'locations') {
      return '/locations';
    }
    return '/items';
  };

  const getBackLabel = () => {
    const state = locationState.state as { from?: string } | null;
    const sessionFrom = sessionStorage.getItem('itemDetailFrom');
    
    if (state?.from === 'locations' || sessionFrom === 'locations') {
      return '保管場所に戻る';
    }
    return '一覧に戻る';
  };

  if (!item) {
    return (
      <div className="card">
        <h1>アイテムが見つかりません</h1>
        <Link to={getBackPath()} className="btn btn-secondary">
          <ArrowLeft size={18} />
          {getBackLabel()}
        </Link>
      </div>
    );
  }

  return (
    <div style={{ 
      paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(100vh - 120px)'
    }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={getBackPath()} className="btn btn-secondary">
          <ArrowLeft size={18} />
          {getBackLabel()}
        </Link>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title">{item.name}</h1>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <Link to={`/items/${item.id}/edit`} className="btn btn-secondary">
                <Edit size={18} />
                編集
              </Link>
              <button onClick={handleDelete} className="btn btn-danger">
                <Trash2 size={18} />
                削除
              </button>
            </div>
          </div>

          {item.photos.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                {item.photos.map((photo, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'relative',
                      cursor: 'pointer',
                      borderRadius: '0.5rem',
                      overflow: 'hidden',
                      border: '1px solid #e5e7eb',
                      transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                    }}
                    onClick={() => setFullscreenImage(photo)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.02)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <img
                      src={photo}
                      alt={`${item.name} - ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '200px',
                        objectFit: 'cover',
                        display: 'block'
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        color: 'white',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: '0.8',
                        transition: 'opacity 0.2s ease'
                      }}
                    >
                      <ZoomIn size={16} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {item.description && (
            <div style={{ marginBottom: '1.5rem' }}>
              <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Tag size={18} />
                説明
              </h3>
              <p style={{ lineHeight: '1.6', color: '#374151' }}>
                {item.description}
              </p>
            </div>
          )}
        </div>

        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 className="card-title">基本情報</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Tag size={18} style={{ color: '#6b7280' }} />
                <div>
                  <span style={{ fontWeight: '500' }}>カテゴリ:</span>
                  <span style={{ marginLeft: '0.5rem' }}>{item.category}</span>
                </div>
              </div>

              {item.purchaseDate && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Calendar size={18} style={{ color: '#6b7280' }} />
                  <div>
                    <span style={{ fontWeight: '500' }}>購入日:</span>
                    <span style={{ marginLeft: '0.5rem' }}>
                      {item.purchaseDate.toLocaleDateString('ja-JP')}
                    </span>
                  </div>
                </div>
              )}

              {item.price && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <DollarSign size={18} style={{ color: '#6b7280' }} />
                  <div>
                    <span style={{ fontWeight: '500' }}>価格:</span>
                    <span style={{ marginLeft: '0.5rem', fontWeight: 'bold', color: '#059669' }}>
                      ¥{item.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Calendar size={18} style={{ color: '#6b7280' }} />
                <div>
                  <span style={{ fontWeight: '500' }}>登録日:</span>
                  <span style={{ marginLeft: '0.5rem' }}>
                    {item.createdAt.toLocaleDateString('ja-JP')}
                  </span>
                </div>
              </div>

              {item.updatedAt.getTime() !== item.createdAt.getTime() && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Calendar size={18} style={{ color: '#6b7280' }} />
                  <div>
                    <span style={{ fontWeight: '500' }}>更新日:</span>
                    <span style={{ marginLeft: '0.5rem' }}>
                      {item.updatedAt.toLocaleDateString('ja-JP')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h3 className="card-title">
              <MapPin size={20} style={{ display: 'inline', marginRight: '0.5rem' }} />
              保管場所
            </h3>
            
            {location ? (
              <div>
                <div style={{ 
                  padding: '1rem', 
                  backgroundColor: '#f8fafc', 
                  borderRadius: '0.5rem',
                  border: '1px solid #e2e8f0',
                  marginBottom: '1rem'
                }}>
                  <h4 className="location-name" style={{ 
                    margin: 0, 
                    marginBottom: '0.5rem'
                  }}>{getLocationDisplayName(location)}</h4>
                  {location.description && (
                    <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                      {location.description}
                    </p>
                  )}
                </div>
                <Link to={`/items/${item.id}/edit`} className="btn btn-secondary">
                  <Edit size={18} />
                  場所を変更
                </Link>
              </div>
            ) : (
              <div style={{ 
                padding: '1.5rem', 
                textAlign: 'center',
                backgroundColor: '#f9fafb',
                borderRadius: '0.5rem',
                color: '#6b7280'
              }}>
                <MapPin size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                <p>保管場所が設定されていません</p>
                <Link to={`/items/${item.id}/edit`} className="btn btn-secondary" style={{ marginTop: '0.5rem' }}>
                  場所を設定
                </Link>
              </div>
            )}
          </div>

          {item.barcode && (
            <div className="card" style={{ marginTop: '1.5rem' }}>
              <h3 className="card-title">バーコード</h3>
              <p style={{ fontFamily: 'monospace', fontSize: '1.1rem' }}>
                {item.barcode}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 全画面表示モーダル */}
      {fullscreenImage && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.95)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            cursor: 'pointer'
          }}
          onClick={() => setFullscreenImage(null)}
        >
          {/* 閉じるボタン */}
          <button
            style={{
              position: 'absolute',
              top: '1rem',
              right: '1rem',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              border: 'none',
              borderRadius: '50%',
              width: '48px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 10000,
              transition: 'background-color 0.2s ease'
            }}
            onClick={(e) => {
              e.stopPropagation();
              setFullscreenImage(null);
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
            }}
          >
            <X size={24} color="#000" />
          </button>

          {/* 全画面画像 */}
          <img
            src={fullscreenImage}
            alt={item.name}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain',
              borderRadius: '0.5rem',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
            }}
            onClick={(e) => e.stopPropagation()}
          />

          {/* Android端末用の追加スタイル */}
          <style>
            {`
              @media (max-width: 768px) {
                .fullscreen-modal {
                  padding: 0.5rem !important;
                }
                .fullscreen-modal img {
                  border-radius: 0.25rem !important;
                }
                .fullscreen-close-btn {
                  top: 0.5rem !important;
                  right: 0.5rem !important;
                  width: 40px !important;
                  height: 40px !important;
                }
              }
              
              /* Android Chrome用の最適化 */
              @supports (-webkit-touch-callout: none) {
                .fullscreen-modal {
                  -webkit-overflow-scrolling: touch;
                }
              }
              
              /* 高解像度画面用の最適化 */
              @media (-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi) {
                .fullscreen-modal img {
                  image-rendering: -webkit-optimize-contrast;
                  image-rendering: crisp-edges;
                }
              }
            `}
          </style>
        </div>
      )}
    </div>
  );
};

export default ItemDetail;