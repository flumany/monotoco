// Local storage service for data persistence
import { Item, Location, History } from '../types';

const STORAGE_KEYS = {
  ITEMS: 'tidyup_items',
  LOCATIONS: 'tidyup_locations', 
  HISTORY: 'tidyup_history',
  USERS: 'tidyup_users',
  SAMPLE_DATA_INITIALIZED: 'tidyup_sample_initialized',
  TUTORIAL_INITIALIZED: 'tidyup_tutorial_initialized'
} as const;

class StorageService {
  private isLocalStorageAvailable(): boolean {
    try {
      const test = 'test';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      console.warn('LocalStorage は利用できません:', e);
      return false;
    }
  }

  private getFromStorage(key: string): any {
    try {
      if (!this.isLocalStorageAvailable()) {
        console.warn('LocalStorage が利用できないため、空のデータを返します');
        return null;
      }
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`LocalStorage からの読み込みエラー (${key}):`, error);
      return null;
    }
  }

  private setToStorage(key: string, value: string): void {
    try {
      if (!this.isLocalStorageAvailable()) {
        console.warn('LocalStorage が利用できないため、データを保存できません');
        return;
      }
      localStorage.setItem(key, value);
    } catch (error) {
      console.error(`LocalStorage への保存エラー (${key}):`, error);
      throw error;
    }
  }

  // Items
  getItems(): Item[] {
    try {
      const data = this.getFromStorage(STORAGE_KEYS.ITEMS);
      return data ? JSON.parse(data, (key, value) => {
        if (key === 'purchaseDate' || key === 'createdAt' || key === 'updatedAt') {
          return value ? new Date(value) : value;
        }
        return value;
      }) : [];
    } catch (error) {
      console.error('Items の読み込みエラー:', error);
      return [];
    }
  }

  saveItems(items: Item[]): void {
    try {
      this.setToStorage(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    } catch (error) {
      console.error('Items の保存エラー:', error);
      throw error;
    }
  }

  addItem(item: Item): void {
    const items = this.getItems();
    items.push(item);
    this.saveItems(items);
  }

  updateItem(itemId: string, updates: Partial<Item>): void {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === itemId);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates, updatedAt: new Date() };
      this.saveItems(items);
    }
  }

  deleteItem(itemId: string): void {
    const items = this.getItems().filter(item => item.id !== itemId);
    this.saveItems(items);
  }

  // Locations
  getLocations(): Location[] {
    try {
      const data = this.getFromStorage(STORAGE_KEYS.LOCATIONS);
      return data ? JSON.parse(data, (key, value) => {
        if (key === 'createdAt' || key === 'updatedAt') {
          return value ? new Date(value) : value;
        }
        return value;
      }) : [];
    } catch (error) {
      console.error('Locations の読み込みエラー:', error);
      return [];
    }
  }

  saveLocations(locations: Location[]): void {
    try {
      this.setToStorage(STORAGE_KEYS.LOCATIONS, JSON.stringify(locations));
    } catch (error) {
      console.error('Locations の保存エラー:', error);
      throw error;
    }
  }

  addLocation(location: Location): void {
    const locations = this.getLocations();
    locations.push(location);
    this.saveLocations(locations);
  }

  updateLocation(locationId: string, updates: Partial<Location>): void {
    const locations = this.getLocations();
    const index = locations.findIndex(location => location.id === locationId);
    if (index !== -1) {
      locations[index] = { ...locations[index], ...updates, updatedAt: new Date() };
      this.saveLocations(locations);
    }
  }

  deleteLocation(locationId: string): void {
    const locations = this.getLocations();
    const items = this.getItems();
    
    // 削除対象の場所とその子階層をすべて取得
    const locationsToDelete = this.getLocationHierarchy(locationId, locations);
    const locationIdsToDelete = locationsToDelete.map(loc => loc.id);
    
    // 削除対象の場所に紐づいているアイテムを「未指定」に変更
    const updatedItems = items.map(item => {
      if (item.currentLocationId && locationIdsToDelete.includes(item.currentLocationId)) {
        return { ...item, currentLocationId: undefined, updatedAt: new Date() };
      }
      return item;
    });
    
    // 削除対象以外の場所のみを残す
    const remainingLocations = locations.filter(location => !locationIdsToDelete.includes(location.id));
    
    // データを保存
    this.saveItems(updatedItems);
    this.saveLocations(remainingLocations);
  }

  // 指定された場所とその子階層をすべて取得するヘルパーメソッド
  private getLocationHierarchy(locationId: string, locations: Location[]): Location[] {
    const result: Location[] = [];
    const targetLocation = locations.find(loc => loc.id === locationId);
    
    if (targetLocation) {
      result.push(targetLocation);
      
      // 子階層を再帰的に取得
      const children = locations.filter(loc => loc.parentLocationId === locationId);
      for (const child of children) {
        result.push(...this.getLocationHierarchy(child.id, locations));
      }
    }
    
    return result;
  }

  // History
  getHistory(): History[] {
    const data = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data, (key, value) => {
      if (key === 'timestamp') {
        return value ? new Date(value) : value;
      }
      return value;
    }) : [];
  }

  addHistory(history: History): void {
    const historyList = this.getHistory();
    historyList.push(history);
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(historyList));
  }

  // Search functionality
  searchItems(query: string): Item[] {
    const items = this.getItems();
    const lowercaseQuery = query.toLowerCase();
    
    return items.filter(item => 
      item.name.toLowerCase().includes(lowercaseQuery) ||
      item.category.toLowerCase().includes(lowercaseQuery) ||
      (item.description && item.description.toLowerCase().includes(lowercaseQuery))
    );
  }

  getItemsByLocation(locationId: string): Item[] {
    const items = this.getItems();
    return items.filter(item => item.currentLocationId === locationId);
  }

  getItemsByCategory(category: string): Item[] {
    const items = this.getItems();
    return items.filter(item => item.category === category);
  }

  // Utility methods
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  exportData() {
    return {
      items: this.getItems(),
      locations: this.getLocations(),
      history: this.getHistory(),
      exportDate: new Date().toISOString()
    };
  }

  importData(data: any): void {
    if (data.items) this.saveItems(data.items);
    if (data.locations) this.saveLocations(data.locations);
    if (data.history) {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(data.history));
    }
  }

  clearAllData(): void {
    try {
      if (!this.isLocalStorageAvailable()) {
        console.warn('LocalStorage が利用できないため、データをクリアできません');
        return;
      }
      localStorage.removeItem(STORAGE_KEYS.ITEMS);
      localStorage.removeItem(STORAGE_KEYS.LOCATIONS);
      localStorage.removeItem(STORAGE_KEYS.HISTORY);
      localStorage.removeItem(STORAGE_KEYS.USERS);
      localStorage.removeItem(STORAGE_KEYS.SAMPLE_DATA_INITIALIZED);
      localStorage.removeItem(STORAGE_KEYS.TUTORIAL_INITIALIZED);
      // Note: We don't remove tutorial completion flag here to prevent tutorial from showing again
    } catch (error) {
      console.error('データクリアエラー:', error);
    }
  }

  // Sample data management
  isSampleDataInitialized(): boolean {
    return localStorage.getItem(STORAGE_KEYS.SAMPLE_DATA_INITIALIZED) === 'true';
  }

  setSampleDataInitialized(): void {
    localStorage.setItem(STORAGE_KEYS.SAMPLE_DATA_INITIALIZED, 'true');
  }

  // Tutorial data management
  isTutorialInitialized(): boolean {
    return localStorage.getItem(STORAGE_KEYS.TUTORIAL_INITIALIZED) === 'true';
  }

  setTutorialInitialized(): void {
    localStorage.setItem(STORAGE_KEYS.TUTORIAL_INITIALIZED, 'true');
  }

  // Tutorial completion management
  isTutorialCompleted(): boolean {
    try {
      if (!this.isLocalStorageAvailable()) {
        return true; // Assume completed if storage unavailable
      }
      return localStorage.getItem('tidyup_tutorial_completed') === 'true';
    } catch (error) {
      console.error('チュートリアル完了状態の確認エラー:', error);
      return true; // Assume completed on error
    }
  }

  setTutorialCompleted(): void {
    try {
      if (!this.isLocalStorageAvailable()) {
        console.warn('LocalStorage が利用できないため、チュートリアル完了状態を保存できません');
        return;
      }
      localStorage.setItem('tidyup_tutorial_completed', 'true');
    } catch (error) {
      console.error('チュートリアル完了状態の保存エラー:', error);
    }
  }
}

export const storageService = new StorageService();