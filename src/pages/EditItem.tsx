import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Camera, Upload, Save, X, Smartphone, ArrowLeft } from 'lucide-react';
import { storageService } from '../services/storage';
import { MobileService } from '../services/mobile';
import { Item, Location, ITEM_CATEGORIES } from '../types';

const EditItem: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    purchaseDate: '',
    price: '',
    currentLocationId: ''
  });
  
  const [photos, setPhotos] = useState<string[]>([]);
  const [locations] = useState(storageService.getLocations());
  const [loading, setLoading] = useState(true);
  const [originalItem, setOriginalItem] = useState<Item | null>(null);

  useEffect(() => {
    if (id) {
      const items = storageService.getItems();
      const item = items.find(item => item.id === id);
      
      if (item) {
        setOriginalItem(item);
        setFormData({
          name: item.name,
          category: item.category,
          description: item.description || '',
          purchaseDate: item.purchaseDate ? item.purchaseDate.toISOString().split('T')[0] : '',
          price: item.price ? item.price.toString() : '',
          currentLocationId: item.currentLocationId || ''
        });
        setPhotos(item.photos || []);
      }
      setLoading(false);
    }
  }, [id]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setPhotos(prev => [...prev, event.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const handleCameraCapture = async () => {
    try {
      const photo = await MobileService.takePhoto();
      if (photo) {
        setPhotos(prev => [...prev, photo]);
      } else {
        // Fallback to file input for web
        fileInputRef.current?.click();
      }
    } catch (error) {
      console.error('Camera error:', error);
      // Fallback to file input
      fileInputRef.current?.click();
    }
  };

  const handleGallerySelect = async () => {
    try {
      const photo = await MobileService.selectPhoto();
      if (photo) {
        setPhotos(prev => [...prev, photo]);
      } else {
        // Fallback to file input for web
        fileInputRef.current?.click();
      }
    } catch (error) {
      console.error('Gallery error:', error);
      // Fallback to file input
      fileInputRef.current?.click();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!originalItem) {
      alert('アイテムが見つかりません');
      return;
    }
    
    if (!formData.name.trim()) {
      alert('アイテム名を入力してください');
      return;
    }
    
    if (!formData.category) {
      alert('カテゴリを選択してください');
      return;
    }

    // Validate price if provided
    if (formData.price && (isNaN(parseFloat(formData.price)) || parseFloat(formData.price) < 0)) {
      alert('価格は0以上の数値を入力してください');
      return;
    }

    try {
      const updates: Partial<Item> = {
        name: formData.name.trim(),
        category: formData.category,
        description: formData.description.trim(),
        photos: photos,
        purchaseDate: formData.purchaseDate ? new Date(formData.purchaseDate) : undefined,
        price: formData.price ? parseFloat(formData.price) : undefined,
        currentLocationId: formData.currentLocationId || undefined,
        updatedAt: new Date()
      };
      
      storageService.updateItem(originalItem.id, updates);
      
      // Add to history if location changed
      if (originalItem.currentLocationId !== (formData.currentLocationId || undefined)) {
        storageService.addHistory({
          id: storageService.generateId(),
          itemId: originalItem.id,
          operationType: 'move',
          previousLocationId: originalItem.currentLocationId,
          newLocationId: formData.currentLocationId || undefined,
          timestamp: new Date()
        });
      }

      alert('アイテムが正常に更新されました！');
      navigate(`/items/${originalItem.id}`);
    } catch (error) {
      alert('アイテムの更新に失敗しました: ' + (error as Error).message);
    }
  };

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

  if (loading) {
    return (
      <div className="card">
        <h1>読み込み中...</h1>
      </div>
    );
  }

  if (!originalItem) {
    return (
      <div className="card">
        <h1>アイテムが見つかりません</h1>
        <Link to="/items" className="btn btn-secondary">
          <ArrowLeft size={18} />
          一覧に戻る
        </Link>
      </div>
    );
  }

  return (
    <div style={{ 
      paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(100vh - 120px)'
    }}>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">アイテムを編集</h1>
          <p className="page-subtitle">「{originalItem.name}」の情報を編集します</p>
        </div>
      </div>

      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={`/items/${originalItem.id}`} className="btn btn-secondary">
          <ArrowLeft size={18} />
          詳細に戻る
        </Link>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">
              アイテム名 <span className="required">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="form-input"
              placeholder="例：ワイヤレスイヤホン"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="category">
              カテゴリ <span className="required">*</span>
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="form-select"
              required
            >
              <option value="">カテゴリを選択</option>
              {ITEM_CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">
              説明
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="form-textarea"
              placeholder="アイテムの詳細な説明..."
            />
          </div>

          <div className="grid grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="purchaseDate">
                購入日
              </label>
              <input
                type="date"
                id="purchaseDate"
                name="purchaseDate"
                value={formData.purchaseDate}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="price">
                価格 (円)
              </label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="form-input"
                placeholder="0"
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="currentLocationId">
              保管場所
            </label>
            <select
              id="currentLocationId"
              name="currentLocationId"
              value={formData.currentLocationId}
              onChange={handleInputChange}
              className="form-select"
            >
              <option value="">場所を選択（任意）</option>
              {locations
                .sort((a, b) => {
                  const aDisplay = getLocationDisplayName(a);
                  const bDisplay = getLocationDisplayName(b);
                  return aDisplay.localeCompare(bDisplay, 'ja');
                })
                .map(location => (
                  <option key={location.id} value={location.id}>
                    {getLocationDisplayName(location)}
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">写真</label>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
              {MobileService.isMobile() ? (
                <>
                  <button
                    type="button"
                    onClick={handleCameraCapture}
                    className="btn btn-secondary"
                  >
                    <Camera size={18} />
                    カメラで撮影
                  </button>
                  <button
                    type="button"
                    onClick={handleGallerySelect}
                    className="btn btn-secondary"
                  >
                    <Smartphone size={18} />
                    ギャラリーから選択
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleCameraCapture}
                    className="btn btn-secondary"
                  >
                    <Camera size={18} />
                    カメラで撮影
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="btn btn-secondary"
                  >
                    <Upload size={18} />
                    ファイルを選択
                  </button>
                </>
              )}
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              multiple
              style={{ display: 'none' }}
            />

            {photos.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
                {photos.map((photo, index) => (
                  <div key={index} style={{ position: 'relative' }}>
                    <img
                      src={photo}
                      alt={`Photo ${index + 1}`}
                      style={{
                        width: '100%',
                        height: '150px',
                        objectFit: 'cover',
                        borderRadius: '0.5rem',
                        border: '1px solid #e5e7eb'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        background: '#dc2626',
                        color: 'white',
                        border: 'none',
                        borderRadius: '50%',
                        width: '24px',
                        height: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
            <button
              type="button"
              onClick={() => navigate(`/items/${originalItem.id}`)}
              className="btn btn-secondary"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="btn btn-primary"
            >
              <Save size={18} />
              変更を保存
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditItem;