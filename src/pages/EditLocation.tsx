import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Trash2 } from 'lucide-react';
import { storageService } from '../services/storage';
import { Location, LOCATION_LEVELS } from '../types';

const EditLocation: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [locations, setLocations] = useState<Location[]>([]);
  const [originalLocation, setOriginalLocation] = useState<Location | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    hierarchyLevel: 0,
    parentLocationId: ''
  });

  useEffect(() => {
    const allLocations = storageService.getLocations();
    setLocations(allLocations);
    
    if (id) {
      const location = allLocations.find(loc => loc.id === id);
      if (location) {
        setOriginalLocation(location);
        setFormData({
          name: location.name,
          description: location.description || '',
          hierarchyLevel: location.hierarchyLevel,
          parentLocationId: location.parentLocationId || ''
        });
      } else {
        alert('保管場所が見つかりません');
        navigate('/locations');
      }
    }
  }, [id, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'hierarchyLevel' ? parseInt(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!originalLocation) {
      alert('保管場所が見つかりません');
      return;
    }
    
    if (!formData.name.trim()) {
      alert('場所名を入力してください');
      return;
    }

    try {
      storageService.updateLocation(originalLocation.id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        hierarchyLevel: formData.hierarchyLevel,
        parentLocationId: formData.parentLocationId || undefined
      });
      
      alert('保管場所が正常に更新されました！');
      navigate('/locations');
    } catch (error) {
      alert('保管場所の更新に失敗しました: ' + (error as Error).message);
    }
  };

  const handleDelete = () => {
    if (!originalLocation) return;
    
    if (window.confirm(`"${originalLocation.name}"を削除してもよろしいですか？\n\nこの場所に保管されているアイテムは「保管場所未指定」に変更されます。`)) {
      try {
        storageService.deleteLocation(originalLocation.id);
        alert('保管場所が削除されました');
        navigate('/locations');
      } catch (error) {
        alert('保管場所の削除に失敗しました: ' + (error as Error).message);
      }
    }
  };

  const getAvailableParentLocations = () => {
    if (formData.hierarchyLevel === 0) return [];
    
    return locations.filter(loc => 
      loc.hierarchyLevel === formData.hierarchyLevel - 1 &&
      loc.id !== originalLocation?.id // 自分自身は除外
    );
  };

  const handleBack = () => {
    navigate('/locations');
  };

  if (!originalLocation) {
    return (
      <div className="page-container" style={{ 
        paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
        minHeight: 'calc(100vh - 120px)'
      }}>
        <div className="content-container">
          <p>読み込み中...</p>
        </div>
      </div>
    );
  }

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
              <h1 className="page-title">保管場所を編集</h1>
              <p className="page-subtitle">{originalLocation.name}</p>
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
              justifyContent: 'space-between', 
              marginTop: '2rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid #e5e7eb'
            }}>
              <button
                type="button"
                onClick={handleDelete}
                className="btn btn-danger"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Trash2 size={16} />
                削除
              </button>
              
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={handleBack}
                  className="btn btn-secondary"
                >
                  キャンセル
                </button>
                <button type="submit" className="btn btn-primary">
                  更新
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditLocation;