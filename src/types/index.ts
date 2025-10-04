// Data types for the possession management app

export interface Item {
  id: string;
  name: string;
  category: string;
  description?: string;
  photos: string[];
  purchaseDate?: Date;
  price?: number;
  currentLocationId?: string;
  usageFrequency: number;
  barcode?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Location {
  id: string;
  name: string;
  description?: string;
  hierarchyLevel: number;
  parentLocationId?: string;
  coordinates?: {
    x: number;
    y: number;
  };
  photoUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface History {
  id: string;
  itemId: string;
  operationType: 'create' | 'update' | 'move' | 'delete';
  previousLocationId?: string;
  newLocationId?: string;
  timestamp: Date;
  userId?: string;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  permissions: 'read' | 'write' | 'admin';
  createdAt: Date;
}

// Window type extensions for mobile functionality
declare global {
  interface Window {
    backButtonEventCount?: number;
    lastNavigationTime?: number;
  }
}

// Category definitions
export const ITEM_CATEGORIES = [
  '衣類',
  '食品・調味料',
  '書籍・文書',
  '電子機器',
  '掃除用品',
  '工具',
  '趣味・娯楽',
  '化粧品・薬品',
  '文房具',
  'その他'
] as const;

export type ItemCategory = typeof ITEM_CATEGORIES[number];

// Location hierarchy levels
export const LOCATION_LEVELS = [
  '建物',
  '階層',
  '部屋', 
  '家具',
  '引き出し・棚'
] as const;

export type LocationLevel = typeof LOCATION_LEVELS[number];