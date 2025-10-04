import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import { storageService } from '../services/storage';
import { Location, LOCATION_LEVELS } from '../types';

const AddLocation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [locations, setLocations] = useState<Location[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    hierarchyLevel: 0,
    parentLocationId: ''
  });

  // URLパラメータから初期値を取得
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const parentId = searchParams.get('parentId');
    const level = searchParams.get('level');
    
    if (parentId && level) {
      setFormData(prev => ({
        ...prev,
        parentLocationId: parentId,
        hierarchyLevel: parseInt(level)
      }));
    }
  }, [location.search]);

  useEffect(() => {
    setLocations(storageService.getLocations());
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'hierarchyLevel' ? parseInt(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      alert('場所名を入力してください');
      return;
    }

    const newLocation: Location = {
      id: storageService.generateId(),
      name: formData.name.trim(),
      description: formData.description.trim(),
      hierarchyLevel: formData.hierarchyLevel,
      parentLocationId: formData.parentLocationId || undefined,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    try {
      storageService.addLocation(newLocation);
      alert('保管場所が正常に追加されました！');
      navigate('/locations');
    } catch (error) {
      alert('保管場所の追加に失敗しました: ' + (error as Error).message);
    }
  };

  const getAvailableParentLocations = () => {
    if (formData.hierarchyLevel === 0) return [];
    
    return locations.filter(loc => 
      loc.hierarchyLevel === formData.hierarchyLevel - 1
    );
  };

  const handleBack = () => {
    navigate('/locations');
  };

  return (
    <div className="page-container" style={{ 
      paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(100vh - 120px)'
    }}>
      <div className="page-header">
        <div className="page-header-content">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button onClick={handleBack} className="btn btn-secondary">
              <ArrowLeft size={18} />
              戻る
            </button>
            <div>
              <h1 className="page-title">新しい保管場所を追加</h1>
              <p className="page-subtitle">アイテムを保管する場所を登録します</p>
            </div>
          </div>
        </div>
      </div>

      <div className="content-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <MapPin size={24} style={{ color: '#3b82f6' }} />
            <h2 style={{ margin: 0, fontSize: '1.25rem' }}>場所情報</h2>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">場所名 *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="form-input"
                placeholder="例：リビング、本棚、引き出し1"
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label">説明</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="form-textarea"
                placeholder="場所の詳細な説明..."
                rows={3}
              />
            </div>

            <div className="form-group">
              <label className="form-label">階層レベル</label>
              <select
                name="hierarchyLevel"
                value={formData.hierarchyLevel}
                onChange={(e) => {
                  const newLevel = parseInt(e.target.value);
                  setFormData(prev => ({ 
                    ...prev, 
                    hierarchyLevel: newLevel,
                    parentLocationId: newLevel === 0 ? '' : prev.parentLocationId
                  }));
                }}
                className="form-select"
              >
                {LOCATION_LEVELS.map((level, index) => (
                  <option key={index} value={index}>
                    {index}: {level}
                  </option>
                ))}
              </select>
              <small style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem', display: 'block' }}>
                階層レベルが高いほど、より具体的な場所を表します
              </small>
            </div>

            {formData.hierarchyLevel > 0 && (
              <div className="form-group">
                <label className="form-label">親の場所 *</label>
                <select
                  name="parentLocationId"
                  value={formData.parentLocationId}
                  onChange={handleInputChange}
                  className="form-select"
                  required
                >
                  <option value="">親の場所を選択</option>
                  {getAvailableParentLocations().map(location => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
                <small style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem', display: 'block' }}>
                  この場所が属する上位の場所を選択してください
                </small>
              </div>
            )}

            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              justifyContent: 'flex-end', 
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid #e5e7eb'
            }}>
              <button
                type="button"
                onClick={handleBack}
                className="btn btn-secondary"
              >
                キャンセル
              </button>
              <button type="submit" className="btn btn-primary">
                保管場所を追加
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddLocation;