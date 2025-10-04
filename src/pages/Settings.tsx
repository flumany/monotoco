import React, { useState } from 'react';
import { Download, Upload, Trash2, Database, AlertTriangle, Plus, FolderOpen } from 'lucide-react';
import { storageService } from '../services/storage';
import { loadSampleDataManually } from '../services/sampleData';
import { MobileService } from '../services/mobile';
import packageJson from '../../package.json';

const Settings: React.FC = () => {
  const [exportData, setExportData] = useState<string>('');
  const [importFile, setImportFile] = useState<File | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [showSampleModal, setShowSampleModal] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string>('');
  const [showExportSuccess, setShowExportSuccess] = useState(false);

  const handleExport = () => {
    try {
      const data = storageService.exportData();
      const jsonString = JSON.stringify(data, null, 2);
      setExportData(jsonString);
      setShowExportModal(true);
    } catch (error) {
      alert('データのエクスポートに失敗しました');
    }
  };

  const handleDownloadExport = async () => {
    const filename = `tidyup-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    // 新しいsaveDataToDownloads関数を使用（ダウンロードフォルダに保存）
    const result = await MobileService.saveDataToDownloads(exportData, filename);
    
    if (result.success) {
      setExportSuccess(`✅ ファイルが正常に保存されました\n\n📁 保存場所:\n${result.path}\n\n💡 ファイルマネージャーまたはダウンロードフォルダからアクセスできます。`);
      setShowExportSuccess(true);
    } else {
      alert(`❌ エクスポートに失敗しました:\n${result.error}\n\n別の保存方法をお試しください。`);
    }
    
    setShowExportModal(false);
  };

  const handleSaveToCustomLocation = async () => {
    const filename = `tidyup-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    // 新しいpickDirectoryAndSaveFile関数を使用（場所指定保存）
    const result = await MobileService.pickDirectoryAndSaveFile(exportData, filename);
    
    if (result.success) {
      setExportSuccess(`✅ ファイルが正常に保存されました\n\n📁 保存場所:\n${result.path}\n\n💡 ファイルマネージャーからアクセスできます。`);
      setShowExportSuccess(true);
      setShowExportModal(false);
    } else if (result.error !== 'ユーザーによってキャンセルされました') {
      alert(`❌ エクスポートに失敗しました:\n${result.error}\n\n別の保存方法をお試しください。`);
    }
    // キャンセルされた場合は何もしない（モーダルを開いたまま）
  };

  const handleImportFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImportFile(file);
      setShowImportModal(true);
    }
  };

  const handleImport = () => {
    if (!importFile) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        storageService.importData(data);
        alert('データのインポートが完了しました');
        setShowImportModal(false);
        setImportFile(null);
        // Reload the page to reflect changes
        window.location.reload();
      } catch (error) {
        alert('データのインポートに失敗しました。ファイル形式を確認してください。');
      }
    };
    reader.readAsText(importFile);
  };

  const handleClearAllData = () => {
    try {
      storageService.clearAllData();
      alert('全てのデータが削除されました');
      setShowClearModal(false);
      // Reload the page to reflect changes
      window.location.reload();
    } catch (error) {
      alert('データの削除に失敗しました: ' + (error as Error).message);
    }
  };

  const handleLoadSampleData = () => {
    try {
      loadSampleDataManually();
      alert('サンプルデータを読み込みました');
      setShowSampleModal(false);
      // Reload the page to reflect changes
      window.location.reload();
    } catch (error) {
      alert('サンプルデータの読み込みに失敗しました: ' + (error as Error).message);
    }
  };

  const getDataStats = () => {
    const items = storageService.getItems();
    const locations = storageService.getLocations();
    const history = storageService.getHistory();
    
    return {
      itemsCount: items.length,
      locationsCount: locations.length,
      historyCount: history.length,
      totalPhotos: items.reduce((sum, item) => sum + item.photos.length, 0)
    };
  };

  const stats = getDataStats();

  return (
    <div className="page-container" style={{ 
      paddingBottom: 'calc(120px + env(safe-area-inset-bottom, 0px))',
      minHeight: 'calc(100vh - 120px)'
    }}>
      <div className="page-header">
        <div className="page-header-content">
          <h1 className="page-title">
            設定
          </h1>
          <p className="page-subtitle">アプリの設定とデータ管理</p>
        </div>
      </div>

      {/* Data Statistics */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 className="card-title">
          <Database size={20} style={{ display: 'inline', marginRight: '0.5rem' }} />
          データ統計
        </h2>
        
        <div className="grid grid-2">
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8fafc', 
            borderRadius: '0.5rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb' }}>
              {stats.itemsCount}
            </div>
            <div style={{ color: '#6b7280' }}>アイテム</div>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8fafc', 
            borderRadius: '0.5rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#059669' }}>
              {stats.locationsCount}
            </div>
            <div style={{ color: '#6b7280' }}>保管場所</div>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8fafc', 
            borderRadius: '0.5rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#7c3aed' }}>
              {stats.totalPhotos}
            </div>
            <div style={{ color: '#6b7280' }}>写真</div>
          </div>
          
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f8fafc', 
            borderRadius: '0.5rem',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#dc2626' }}>
              {stats.historyCount}
            </div>
            <div style={{ color: '#6b7280' }}>操作履歴</div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 className="card-title">データ管理</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Sample Data Loading */}
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            gap: '1rem',
            padding: '1rem',
            border: '1px solid #e5e7eb',
            borderRadius: '0.5rem'
          }}>
            <div>
              <h3 style={{ margin: 0, marginBottom: '0.25rem', fontSize: '1.1rem' }}>サンプルデータを読み込み</h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.4' }}>
                アプリの使い方を学ぶためのサンプルデータを読み込みます
              </p>
            </div>
            <button 
              onClick={() => setShowSampleModal(true)} 
              className="btn btn-secondary" 
              style={{ alignSelf: 'flex-start' }}
            >
              <Plus size={18} />
              サンプルデータ読み込み
            </button>
          </div>
          

          
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            gap: '1rem',
            padding: '1rem',
            border: '1px solid #e5e7eb',
            borderRadius: '0.5rem'
          }}>
            <div>
              <h3 style={{ margin: 0, marginBottom: '0.25rem', fontSize: '1.1rem' }}>データをエクスポート</h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.4' }}>
                全てのデータをJSONファイルとして保存
              </p>
            </div>
            <button onClick={handleExport} className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
              <Download size={18} />
              エクスポート
            </button>
          </div>

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            gap: '1rem',
            padding: '1rem',
            border: '1px solid #e5e7eb',
            borderRadius: '0.5rem'
          }}>
            <div>
              <h3 style={{ margin: 0, marginBottom: '0.25rem', fontSize: '1.1rem' }}>データをインポート</h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280', lineHeight: '1.4' }}>
                バックアップファイルからデータを復元
              </p>
            </div>
            <div style={{ alignSelf: 'flex-start' }}>
              <input
                type="file"
                accept=".json"
                onChange={handleImportFileSelect}
                style={{ display: 'none' }}
                id="import-file"
              />
              <label htmlFor="import-file" className="btn btn-secondary">
                <Upload size={18} />
                インポート
              </label>
            </div>
          </div>

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column',
            gap: '1rem',
            padding: '1rem',
            border: '2px solid #fecaca',
            borderRadius: '0.5rem',
            backgroundColor: '#fef2f2'
          }}>
            <div>
              <h3 style={{ margin: 0, marginBottom: '0.25rem', color: '#dc2626', fontSize: '1.1rem' }}>
                全データを削除
              </h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#991b1b', lineHeight: '1.4' }}>
                ⚠️ この操作は取り消せません
              </p>
            </div>
            <button 
              onClick={() => setShowClearModal(true)} 
              className="btn btn-danger"
              style={{ alignSelf: 'flex-start' }}
            >
              <Trash2 size={18} />
              全削除
            </button>
          </div>
        </div>
      </div>

      {/* App Information */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 className="card-title">アプリ情報</h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <strong>バージョン:</strong> {packageJson.version}
          </div>
          <div>
            <strong>開発者:</strong> Flumany
          </div>
          <div>
            <strong>説明:</strong> Monotoco - モノトコ - 所持品の管理と整理整頓をサポートするアプリケーション
          </div>
        </div>
      </div>  

      {/* Sample Data Loading Modal */}
      {showSampleModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3>サンプルデータの読み込み</h3>
            <div style={{ 
              padding: '1rem', 
              backgroundColor: '#fef3c7', 
              borderRadius: '0.5rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <AlertTriangle size={20} style={{ color: '#d97706' }} />
              <div>
                <p style={{ margin: 0, fontWeight: '500' }}>
                  現在のデータは削除されます
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#92400e' }}>
                  サンプルデータで既存のデータを置き換えます
                </p>
              </div>
            </div>
            <p>
              アプリの使い方を学ぶためのサンプルデータを読み込みますか？<br/>
              アイテム8個、保管場所8箇所が追加されます。<br/>
              <small style={{ color: '#6b7280' }}>※初回起動時のチュートリアルとは異なる、より詳細なサンプルデータです</small>
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button 
                onClick={() => setShowSampleModal(false)}
                className="btn btn-secondary"
              >
                キャンセル
              </button>
              <button 
                onClick={handleLoadSampleData}
                className="btn btn-primary"
              >
                <Plus size={18} />
                読み込み実行
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '600px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <h3>データエクスポート</h3>
            <textarea
              value={exportData}
              readOnly
              style={{
                width: '100%',
                height: '300px',
                fontFamily: 'monospace',
                fontSize: '0.75rem',
                marginBottom: '1rem',
                padding: '0.75rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem'
              }}
            />
            <div style={{ 
              display: 'flex', 
              gap: '0.75rem', 
              justifyContent: 'flex-end', 
              flexWrap: 'wrap',
              marginTop: '1.5rem',
              paddingBottom: '1rem'
            }}>
              <button 
                onClick={() => setShowExportModal(false)}
                className="btn btn-secondary"
                style={{ minWidth: '100px' }}
              >
                キャンセル
              </button>
              <button 
                onClick={handleSaveToCustomLocation}
                className="btn btn-secondary"
                title="カスタム場所に保存"
                style={{ 
                  minWidth: '120px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <FolderOpen size={18} />
                場所を指定
              </button>
              <button 
                onClick={handleDownloadExport}
                className="btn btn-primary"
                title={MobileService.isMobile() ? "ダウンロードフォルダに保存" : "ダウンロード"}
                style={{ 
                  minWidth: '120px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <Download size={18} />
                {MobileService.isMobile() ? '保存' : 'ダウンロード'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Confirmation Modal */}
      {showImportModal && importFile && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3>データインポートの確認</h3>
            <div style={{ 
              padding: '1rem', 
              backgroundColor: '#fef3c7', 
              borderRadius: '0.5rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <AlertTriangle size={20} style={{ color: '#d97706' }} />
              <div>
                <p style={{ margin: 0, fontWeight: '500' }}>
                  現在のデータは上書きされます
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#92400e' }}>
                  この操作は取り消せません
                </p>
              </div>
            </div>
            <p>
              ファイル: <strong>{importFile.name}</strong>
            </p>
            <p>継続してもよろしいですか？</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button 
                onClick={() => {
                  setShowImportModal(false);
                  setImportFile(null);
                }}
                className="btn btn-secondary"
              >
                キャンセル
              </button>
              <button 
                onClick={handleImport}
                className="btn btn-primary"
              >
                インポート実行
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Data Confirmation Modal */}
      {showClearModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3 style={{ color: '#dc2626' }}>全データ削除の確認</h3>
            <div style={{ 
              padding: '1rem', 
              backgroundColor: '#fef2f2', 
              borderRadius: '0.5rem',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem'
            }}>
              <AlertTriangle size={20} style={{ color: '#dc2626' }} />
              <div>
                <p style={{ margin: 0, fontWeight: '500', color: '#dc2626' }}>
                  この操作は取り消せません
                </p>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#991b1b' }}>
                  全てのアイテム、場所、履歴が削除されます
                </p>
              </div>
            </div>
            <p>本当に全てのデータを削除してもよろしいですか？</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button 
                onClick={() => setShowClearModal(false)}
                className="btn btn-secondary"
              >
                キャンセル
              </button>
              <button 
                onClick={handleClearAllData}
                className="btn btn-danger"
              >
                <Trash2 size={18} />
                削除実行
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Export Success Modal */}
      {showExportSuccess && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3 style={{ color: '#059669', marginBottom: '1rem' }}>エクスポート完了</h3>
            <div style={{ 
              padding: '1rem', 
              backgroundColor: '#f0fdf4', 
              borderRadius: '0.5rem',
              marginBottom: '1rem',
              border: '1px solid #bbf7d0'
            }}>
              <p style={{ 
                margin: 0, 
                fontSize: '0.875rem', 
                color: '#065f46',
                whiteSpace: 'pre-line',
                lineHeight: '1.5'
              }}>
                {exportSuccess}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => {
                  setShowExportSuccess(false);
                  setExportSuccess('');
                }}
                className="btn btn-primary"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;