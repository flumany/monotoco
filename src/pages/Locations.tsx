import React, { useState, useEffect } from 'react';
import { Plus, MapPin, ChevronRight, ChevronDown, ChevronUp, Edit, Trash2, Package, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storage';
import { Location, Item, LOCATION_LEVELS } from '../types';

interface LocationTreeProps {
  locations: Location[];
  parentId?: string;
  level: number;
  onLocationSelect: (location: Location) => void;
  onLocationEdit: (location: Location) => void;
  onLocationDelete: (location: Location) => void;
  selectedLocationId?: string;
  expandAll?: boolean;
  treeKey?: number;
}

const LocationTree: React.FC<LocationTreeProps> = ({ 
  locations, 
  parentId, 
  level, 
  onLocationSelect, 
  onLocationEdit,
  onLocationDelete,
  selectedLocationId,
  expandAll = false,
  treeKey = 0
}) => {
  const [expandedLocations, setExpandedLocations] = useState<Set<string>>(() => {
    if (expandAll) {
      // 全て展開
      const allExpanded = new Set<string>();
      locations.forEach(loc => {
        if (locations.some(child => child.parentLocationId === loc.id)) {
          allExpanded.add(loc.id);
        }
      });
      return allExpanded;
    } else {
      // デフォルトで最上位レベルのみ展開
      const initialExpanded = new Set<string>();
      if (level === 0) {
        locations
          .filter(loc => !loc.parentLocationId)
          .forEach(loc => initialExpanded.add(loc.id));
      }
      return initialExpanded;
    }
  });

  // treeKeyが変わったときに再初期化
  React.useEffect(() => {
    if (expandAll) {
      const allExpanded = new Set<string>();
      locations.forEach(loc => {
        if (locations.some(child => child.parentLocationId === loc.id)) {
          allExpanded.add(loc.id);
        }
      });
      setExpandedLocations(allExpanded);
    } else {
      setExpandedLocations(new Set());
    }
  }, [treeKey, expandAll, locations]);

  const toggleExpanded = (locationId: string) => {
    const newExpanded = new Set(expandedLocations);
    if (newExpanded.has(locationId)) {
      newExpanded.delete(locationId);
      // 子要素も閉じる
      const closeChildren = (id: string) => {
        locations
          .filter(loc => loc.parentLocationId === id)
          .forEach(child => {
            newExpanded.delete(child.id);
            closeChildren(child.id);
          });
      };
      closeChildren(locationId);
    } else {
      newExpanded.add(locationId);
    }
    setExpandedLocations(newExpanded);
  };

  const childLocations = locations.filter(loc => loc.parentLocationId === parentId);
  const itemsInLocation = (locationId: string) => {
    return storageService.getItemsByLocation(locationId).length;
  };

  const getTotalItemsInHierarchy = (locationId: string): number => {
    let count = itemsInLocation(locationId);
    const children = locations.filter(loc => loc.parentLocationId === locationId);
    children.forEach(child => {
      count += getTotalItemsInHierarchy(child.id);
    });
    return count;
  };

  // 未定義のアイテム数を事前に計算
  const undefinedItemCount = level === 0 && !parentId ? 
    storageService.getItems().filter(item => !item.currentLocationId).length : 0;

  // 子の場所がなく、レベルが0より大きい場合は何も表示しない
  if (childLocations.length === 0 && level > 0) {
    return null;
  }

  // 未定義の場所（保管場所が未選択のアイテム）を表示するための特別なエントリ
  const undefinedLocation = {
    id: 'undefined',
    name: '未定義',
    description: '保管場所が設定されていないアイテム',
    hierarchyLevel: 0,
    createdAt: new Date(),
    updatedAt: new Date()
  };





  return (
    <div className="compact-location-tree">
      {/* 未定義の場所を最初に表示（最上位レベルのみ） */}
      {level === 0 && !parentId && (
        <div key="undefined">
          <div 
            className={`compact-location-item ${selectedLocationId === 'undefined' ? 'active' : ''}`}
            style={{ 
              marginLeft: `${level * 0.75}rem`
            }}
          >
            <div 
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}
              onClick={() => onLocationSelect(undefinedLocation as Location)}
            >
              <div style={{ width: '20px' }} />
              <MapPin size={14} style={{ color: '#ef4444', flexShrink: 0 }} />
              <span className="japanese-text" style={{ fontSize: '0.875rem', color: '#ef4444' }}>
                未定義
              </span>
              
              <span className="location-count-badge" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>
                {undefinedItemCount}個
              </span>
            </div>

            <div className="location-actions">
              {/* 未定義の場所は編集・削除不可 */}
            </div>
          </div>
        </div>
      )}
      
      {childLocations.map(location => {
        const hasChildren = locations.some(loc => loc.parentLocationId === location.id);
        const isExpanded = expandedLocations.has(location.id);
        const isSelected = selectedLocationId === location.id;
        const totalItemCount = getTotalItemsInHierarchy(location.id);

        return (
          <div key={location.id}>
            <div 
              className={`compact-location-item ${isSelected ? 'active' : ''}`}
              style={{ 
                marginLeft: `${level * 0.75}rem`
              }}
            >
              <div 
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}
                onClick={() => onLocationSelect(location)}
              >
                {hasChildren ? (
                  <button
                    className="location-toggle-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleExpanded(location.id);
                    }}
                  >
                    {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                ) : (
                  <div style={{ width: '20px' }} />
                )}
                
                <MapPin 
                  size={isSelected ? 16 : 14} 
                  style={{ 
                    color: isSelected ? '#ffffff' : '#6b7280', 
                    flexShrink: 0,
                    transition: 'all 0.2s ease'
                  }} 
                />
                <span className="japanese-text" style={{ fontSize: '0.875rem' }}>
                  {location.name}
                </span>
                
                {totalItemCount > 0 && (
                  <span className="location-count-badge">
                    {totalItemCount}個
                  </span>
                )}
              </div>

              <div className="location-actions">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onLocationEdit(location);
                  }}
                  style={{ 
                    background: isSelected ? 'rgba(255, 255, 255, 0.15)' : 'none', 
                    border: isSelected ? '1px solid rgba(255, 255, 255, 0.3)' : 'none', 
                    cursor: 'pointer',
                    padding: '0.375rem', /* クリック領域を拡大 */
                    borderRadius: '4px',
                    color: isSelected ? '#ffffff' : 'inherit',
                    opacity: isSelected ? 0.9 : 0.7,
                    minWidth: '28px', /* 最小幅を設定 */
                    minHeight: '28px', /* 最小高さを設定 */
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '1';
                    if (isSelected) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.25)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                    } else {
                      e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = isSelected ? '0.9' : '0.7';
                    if (isSelected) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                    } else {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <Edit size={14} />
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onLocationDelete(location);
                  }}
                  style={{ 
                    background: isSelected ? 'rgba(255, 255, 255, 0.15)' : 'none', 
                    border: isSelected ? '1px solid rgba(255, 255, 255, 0.3)' : 'none', 
                    cursor: 'pointer',
                    padding: '0.375rem', /* クリック領域を拡大 */
                    borderRadius: '4px',
                    color: isSelected ? '#ffffff' : '#dc2626',
                    opacity: isSelected ? 0.9 : 0.7,
                    minWidth: '28px', /* 最小幅を設定 */
                    minHeight: '28px', /* 最小高さを設定 */
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.opacity = '1';
                    if (isSelected) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.25)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                    } else {
                      e.currentTarget.style.backgroundColor = 'rgba(220, 38, 38, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.opacity = isSelected ? '0.9' : '0.7';
                    if (isSelected) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
                      e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
                    } else {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {hasChildren && isExpanded && (
              <div className="compact-location-children">
                <LocationTree
                  locations={locations}
                  parentId={location.id}
                  level={level + 1}
                  onLocationSelect={onLocationSelect}
                  onLocationEdit={onLocationEdit}
                  onLocationDelete={onLocationDelete}
                  selectedLocationId={selectedLocationId}
                  expandAll={expandAll}
                  treeKey={treeKey}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Locations: React.FC = () => {
  const navigate = useNavigate();
  const [locations, setLocations] = useState<Location[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [treeKey, setTreeKey] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const allLocations = storageService.getLocations();
    const allItems = storageService.getItems();
    setLocations(allLocations);
    setItems(allItems);
  }, []);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
  };

  const handleLocationEdit = (location: Location) => {
    navigate(`/locations/${location.id}/edit`);
  };

  const handleLocationDelete = (location: Location) => {
    if (window.confirm(`"${location.name}"を削除してもよろしいですか？`)) {
      storageService.deleteLocation(location.id);
      setLocations(storageService.getLocations());
      if (selectedLocation?.id === location.id) {
        setSelectedLocation(null);
      }
    }
  };

  const handleAddLocation = () => {
    // 選択された場所がある場合は、その子階層として追加するためのパラメータを渡す
    if (selectedLocation) {
      navigate(`/add-location?parentId=${selectedLocation.id}&level=${selectedLocation.hierarchyLevel + 1}`);
    } else {
      navigate('/add-location');
    }
  };



  const getLocationItems = (locationId: string) => {
    return storageService.getItemsByLocation(locationId);
  };

  // 階層内のすべてのアイテムを取得（下層のアイテムも含む）
  const getAllItemsInHierarchy = (locationId: string): Item[] => {
    // 直接このロケーションに属するアイテム
    const directItems = items.filter(item => item.currentLocationId === locationId);
    
    // 子ロケーションを取得
    const childLocationIds = locations
      .filter(loc => loc.parentLocationId === locationId)
      .map(loc => loc.id);
    
    // 子ロケーションのアイテムを再帰的に取得
    const childItems = childLocationIds.flatMap(childId => getAllItemsInHierarchy(childId));
    
    // 直接のアイテムと子ロケーションのアイテムを結合
    return [...directItems, ...childItems];
  };

  const toggleAllExpansion = () => {
    setIsAllExpanded(!isAllExpanded);
    setTreeKey(prev => prev + 1); // ツリーを再レンダリング
  };

  return (
    <div style={{ 
      paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(100vh - 120px)'
    }}>
      <div className="page-header locations-header">
        <div className="page-header-content">
          <h1 className="page-title">保管場所管理</h1>
          <p className="page-subtitle">アイテムの保管場所を階層構造で管理します</p>
          <div className="page-actions">
            <button onClick={handleAddLocation} className="btn btn-primary">
              <Plus size={18} />
              新規場所追加
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: '1.5rem' }}>
        <div className="location-tree">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            marginBottom: '1rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px solid #e5e7eb'
          }}>
            <h3 style={{ margin: 0, fontSize: '1.125rem' }}>場所一覧</h3>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                {locations.length}箇所
              </span>
              <button
                onClick={toggleAllExpansion}
                className="btn btn-secondary"
                style={{ 
                  fontSize: '0.75rem', 
                  padding: '0.375rem 0.75rem',
                  minHeight: 'auto'
                }}
              >
                {isAllExpanded ? (
                  <>
                    <ChevronUp size={14} />
                    全縮小
                  </>
                ) : (
                  <>
                    <ChevronDown size={14} />
                    全展開
                  </>
                )}
              </button>
            </div>
          </div>
          
          <LocationTree
            key={treeKey}
            locations={locations}
            level={0}
            onLocationSelect={handleLocationSelect}
            onLocationEdit={handleLocationEdit}
            onLocationDelete={handleLocationDelete}
            selectedLocationId={selectedLocation?.id}
            expandAll={isAllExpanded}
            treeKey={treeKey}
          />
          
          {locations.length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
              <MapPin size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <p>まだ保管場所が登録されていません</p>
              <button onClick={handleAddLocation} className="btn btn-primary" style={{ marginTop: '1rem' }}>
                最初の場所を追加
              </button>
            </div>
          )}
        </div>

        <div>
          {selectedLocation ? (
            <div className="card">
              <h3 className="card-title japanese-text">{selectedLocation.name}</h3>
              
              {selectedLocation.description && (
                <p style={{ marginBottom: '1rem', color: '#374151' }}>
                  {selectedLocation.description}
                </p>
              )}

              {selectedLocation.id !== 'undefined' && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <p><strong>階層:</strong> {LOCATION_LEVELS[selectedLocation.hierarchyLevel]}</p>
                  <p><strong>作成日:</strong> {selectedLocation.createdAt.toLocaleDateString('ja-JP')}</p>
                </div>
              )}

              <div>
                <h4 style={{ marginBottom: '1rem' }}>
                  {selectedLocation.id === 'undefined' ? '保管場所が未設定のアイテム' : '保管されているアイテム'}
                  {(() => {
                    let itemCount;
                    if (selectedLocation.id === 'undefined') {
                      itemCount = items.filter(item => !item.currentLocationId).length;
                    } else if (selectedLocation.hierarchyLevel <= 1) {
                      itemCount = getAllItemsInHierarchy(selectedLocation.id).length;
                    } else {
                      itemCount = getLocationItems(selectedLocation.id).length;
                    }
                    return <span style={{ fontSize: '0.8rem', fontWeight: 'normal', marginLeft: '0.5rem', color: '#6b7280' }}>
                      ({itemCount}個)
                    </span>;
                  })()}
                </h4>
                
                {(() => {
                  // 未定義の場合は保管場所が未選択のアイテムを表示
                  let displayItems;
                  if (selectedLocation.id === 'undefined') {
                    displayItems = items.filter(item => !item.currentLocationId);
                  } else {
                    // 建物(0)や階層(1)の場合は下層のアイテムも表示、それ以外は直接のアイテムのみ
                    displayItems = selectedLocation.hierarchyLevel <= 1 
                      ? getAllItemsInHierarchy(selectedLocation.id)
                      : getLocationItems(selectedLocation.id);
                  }
                    
                  return displayItems.length === 0 ? (
                    <div style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minHeight: '200px',
                      backgroundColor: '#f9fafb',
                      borderRadius: '0.5rem',
                      color: '#6b7280'
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <Package size={32} style={{ margin: '0 auto 0.5rem', opacity: 0.5 }} />
                        <p>まだアイテムがありません</p>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {displayItems.map(item => (
                        <div 
                          key={item.id}
                          style={{
                            padding: '1rem',
                            border: '1px solid #e5e7eb',
                            borderRadius: '0.5rem',
                            backgroundColor: 'white',
                            display: 'flex',
                            flexDirection: isMobile ? 'column' : 'row',
                            alignItems: isMobile ? 'stretch' : 'center',
                            justifyContent: 'space-between',
                            gap: isMobile ? '0.75rem' : '1rem',
                            transition: 'background-color 0.2s',
                            width: '100%',
                            overflow: 'hidden'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                        >
                          <div style={{ flex: 1, minWidth: 0, marginRight: isMobile ? '0' : '1rem' }}>
                            <h4 className="japanese-text" style={{ margin: 0, marginBottom: '0.25rem', wordBreak: 'break-word', overflowWrap: 'break-word', width: '100%', lineHeight: '1.3', hyphens: 'auto' }}>{item.name}</h4>
                            <div style={{ fontSize: '0.875rem', color: '#6b7280', wordBreak: 'break-word', overflowWrap: 'break-word', lineHeight: '1.2' }}>
                              <div>{item.category}</div>
                              {item.price && (
                                <div style={{ marginTop: '0.25rem' }}>
                                  ¥{item.price.toLocaleString()}
                                </div>
                              )}
                            </div>
                          </div>
                          <button 
                            className="btn btn-secondary"
                            style={{ 
                              fontSize: '0.875rem',
                              width: isMobile ? '100%' : 'auto',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                            onClick={() => {
                              sessionStorage.setItem('itemDetailFrom', 'locations');
                              navigate(`/items/${item.id}`, { state: { from: 'locations' } });
                            }}
                          >
                            <Eye size={14} />
                            詳細
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </div>
          ) : (
            <div className="card">
              <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                <MapPin size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                <h3>場所を選択</h3>
                <p>
                  {isMobile 
                    ? '上の一覧から場所を選択して詳細を確認' 
                    : '左の一覧から場所を選択して詳細を確認'
                  }
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistics Summary */}
      <div className="card" style={{ marginTop: '2rem' }}>
        <h3 className="card-title">統計サマリー</h3>
        <div className="grid grid-2">
          <div style={{ 
            textAlign: 'center',
            padding: '1rem',
            backgroundColor: '#f8fafc',
            borderRadius: '0.5rem'
          }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb' }}>
              {locations.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>総場所数</div>
          </div>
          
          <div style={{ 
            textAlign: 'center',
            padding: '1rem',
            backgroundColor: '#f8fafc',
            borderRadius: '0.5rem'
          }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#059669' }}>
              {items.length}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>総アイテム数</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Locations;