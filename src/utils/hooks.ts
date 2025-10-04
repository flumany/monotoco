import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storage';

// データの変更を監視するカスタムフック
export const useDataRefresh = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refresh = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      refresh();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('dataUpdate', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('dataUpdate', handleStorageChange);
    };
  }, [refresh]);

  return { refreshTrigger, refresh };
};

// 戻るボタンの共通処理
export const useBackNavigation = () => {
  const navigate = useNavigate();

  const goBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  return { goBack };
};

// データ統計の取得
export const useDataStats = () => {
  const [stats, setStats] = useState({
    itemsCount: 0,
    locationsCount: 0,
    categoriesCount: 0
  });

  const updateStats = useCallback(() => {
    try {
      const items = storageService.getItems();
      const locations = storageService.getLocations();
      
      // カテゴリを動的に取得
      const categories = [...new Set(items.map(item => item.category))];

      setStats({
        itemsCount: items.length,
        locationsCount: locations.length,
        categoriesCount: categories.length
      });
    } catch (error) {
      console.error('統計データの取得エラー:', error);
    }
  }, []);

  useEffect(() => {
    updateStats();
  }, [updateStats]);

  return { stats, updateStats };
};

/**
 * モバイル環境の検出
 */
export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
};

/**
 * データの削除確認ダイアログ
 */
export const useDeleteConfirmation = () => {
  const showDeleteConfirmation = useCallback((itemName: string, onConfirm: () => void) => {
    if (window.confirm(`「${itemName}」を削除しますか？この操作は取り消せません。`)) {
      onConfirm();
    }
  }, []);

  return showDeleteConfirmation;
};

/**
 * データ更新の通知
 */
export const useDataUpdateNotification = () => {
  const notifyDataUpdate = useCallback(() => {
    window.dispatchEvent(new Event('dataUpdate'));
  }, []);

  return notifyDataUpdate;
};