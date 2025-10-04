import { storageService } from './storage';
import { Item, Location } from '../types';

// Tutorial data initialization - minimal sample for first-time users
export const initializeTutorialData = () => {
  // Mark as tutorial initialized
  storageService.setTutorialInitialized();
  
  // Check if data already exists
  const existingItems = storageService.getItems();
  const existingLocations = storageService.getLocations();
  
  if (existingItems.length > 0 || existingLocations.length > 0) {
    return; // Don't overwrite existing data
  }

  // Simple tutorial locations - just 2 locations for demonstration
  const tutorialLocations: Omit<Location, 'id'>[] = [
    {
      name: 'リビングルーム',
      description: 'チュートリアル用のサンプル保管場所',
      hierarchyLevel: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'テレビ台',
      description: 'リビングのテレビ台',
      hierarchyLevel: 1,
      parentLocationId: '', // Will be set after creation
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Create tutorial locations
  const createdLocations: Location[] = [];
  
  // Create parent location first
  const livingRoom: Location = {
    ...tutorialLocations[0],
    id: storageService.generateId()
  };
  storageService.addLocation(livingRoom);
  createdLocations.push(livingRoom);
  
  // Create child location
  const tvStand: Location = {
    ...tutorialLocations[1],
    id: storageService.generateId(),
    parentLocationId: livingRoom.id
  };
  storageService.addLocation(tvStand);
  createdLocations.push(tvStand);

  // Tutorial item - just one sample item for demonstration
  const tutorialTvStand = createdLocations.find(loc => loc.name === 'テレビ台');

  const tutorialItems: Omit<Item, 'id'>[] = [
    {
      name: 'ワイヤレスマウス',
      category: '電子機器',
      description: 'チュートリアル用のサンプルアイテムです。アプリの使い方を学んでみましょう！',
      photos: ['/IntroductoryBook.svg'],
      purchaseDate: new Date('2023-06-15'),
      price: 3500,
      currentLocationId: tutorialTvStand?.id,
      usageFrequency: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Add tutorial item
  tutorialItems.forEach(itemData => {
    const item: Item = {
      ...itemData,
      id: storageService.generateId()
    };
    storageService.addItem(item);
    
    // Add creation history
    storageService.addHistory({
      id: storageService.generateId(),
      itemId: item.id,
      operationType: 'create',
      newLocationId: item.currentLocationId,
      timestamp: item.createdAt
    });
  });

  console.log('Tutorial data initialized successfully!');
};

// Keep the original function for manual loading
export const initializeSampleData = () => {
  // Mark as initialized to prevent auto-reload
  storageService.setSampleDataInitialized();
  // Check if data already exists
  const existingItems = storageService.getItems();
  const existingLocations = storageService.getLocations();
  
  if (existingItems.length > 0 || existingLocations.length > 0) {
    return; // Don't overwrite existing data
  }

  // Sample locations with hierarchy
  const sampleLocations: Omit<Location, 'id'>[] = [
    {
      name: '1階',
      description: '一階フロア',
      hierarchyLevel: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'リビングルーム',
      description: '家族の共有スペース',
      hierarchyLevel: 1,
      parentLocationId: '', // Will be set after creation
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'キッチン',
      description: '調理スペース',
      hierarchyLevel: 1,
      parentLocationId: '', // Will be set after creation
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: '寝室',
      description: '主寝室',
      hierarchyLevel: 1,
      parentLocationId: '', // Will be set after creation
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'テレビ台',
      description: 'リビングのテレビ台',
      hierarchyLevel: 2,
      parentLocationId: '', // Will be set to リビングルーム
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: '本棚',
      description: 'リビングの本棚',
      hierarchyLevel: 2,
      parentLocationId: '', // Will be set to リビングルーム
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: '食器棚',
      description: 'キッチンの食器棚',
      hierarchyLevel: 2,
      parentLocationId: '', // Will be set to キッチン
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'クローゼット',
      description: '寝室のクローゼット',
      hierarchyLevel: 2,
      parentLocationId: '', // Will be set to 寝室
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Create locations and build hierarchy
  const createdLocations: Location[] = [];
  
  // First pass: create level 0 locations
  sampleLocations.forEach(loc => {
    if (loc.hierarchyLevel === 0) {
      const location: Location = {
        ...loc,
        id: storageService.generateId()
      };
      storageService.addLocation(location);
      createdLocations.push(location);
    }
  });

  // Second pass: create level 1 locations
  const floor1 = createdLocations.find(loc => loc.name === '1階');
  sampleLocations.forEach(loc => {
    if (loc.hierarchyLevel === 1) {
      const location: Location = {
        ...loc,
        id: storageService.generateId(),
        parentLocationId: floor1?.id
      };
      storageService.addLocation(location);
      createdLocations.push(location);
    }
  });

  // Third pass: create level 2 locations
  sampleLocations.forEach(loc => {
    if (loc.hierarchyLevel === 2) {
      let parentId = '';
      if (loc.name === 'テレビ台' || loc.name === '本棚') {
        parentId = createdLocations.find(l => l.name === 'リビングルーム')?.id || '';
      } else if (loc.name === '食器棚') {
        parentId = createdLocations.find(l => l.name === 'キッチン')?.id || '';
      } else if (loc.name === 'クローゼット') {
        parentId = createdLocations.find(l => l.name === '寝室')?.id || '';
      }
      
      const location: Location = {
        ...loc,
        id: storageService.generateId(),
        parentLocationId: parentId
      };
      storageService.addLocation(location);
      createdLocations.push(location);
    }
  });

  // Sample items
  const tvStand = createdLocations.find(loc => loc.name === 'テレビ台');
  const bookshelf = createdLocations.find(loc => loc.name === '本棚');
  const cupboard = createdLocations.find(loc => loc.name === '食器棚');
  const closet = createdLocations.find(loc => loc.name === 'クローゼット');

  const sampleItems: Omit<Item, 'id'>[] = [
    {
      name: 'ワイヤレスマウス',
      category: '電子機器',
      description: 'Bluetoothワイヤレスマウス、黒色',
      photos: ['/WiressMouse.svg'],
      purchaseDate: new Date('2023-06-15'),
      price: 3500,
      currentLocationId: tvStand?.id,
      usageFrequency: 5,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'JavaScript入門書',
      category: '書籍・文書',
      description: 'プログラミング学習用の技術書',
      photos: ['/IntroductoryBook.svg'],
      purchaseDate: new Date('2023-05-20'),
      price: 2800,
      currentLocationId: bookshelf?.id,
      usageFrequency: 3,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'コーヒーマグカップ',
      category: '食品・調味料',
      description: '白い陶器製のマグカップ',
      photos: ['/CoffeeMugcup.svg'],
      purchaseDate: new Date('2023-08-01'),
      price: 1200,
      currentLocationId: cupboard?.id,
      usageFrequency: 10,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'ビジネススーツ',
      category: '衣類',
      description: '紺色のビジネススーツ（上下セット）',
      photos: ['/Suits.svg'],
      purchaseDate: new Date('2023-04-10'),
      price: 35000,
      currentLocationId: closet?.id,
      usageFrequency: 2,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'ノートPC充電器',
      category: '電子機器',
      description: 'ノートパソコン用ACアダプター',
      photos: ['/LaptopChager.svg'],
      purchaseDate: new Date('2023-07-03'),
      price: 8500,
      currentLocationId: tvStand?.id,
      usageFrequency: 8,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: '料理本セット',
      category: '書籍・文書',
      description: '和食・洋食・中華の料理本3冊セット',
      photos: ['/ThreeBooks.svg'],
      purchaseDate: new Date('2023-06-25'),
      price: 4500,
      currentLocationId: bookshelf?.id,
      usageFrequency: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: '冬用コート',
      category: '衣類',
      description: '黒いウールコート、Mサイズ',
      photos: ['/WinterCoat.svg'],
      purchaseDate: new Date('2022-11-15'),
      price: 25000,
      currentLocationId: closet?.id,
      usageFrequency: 1,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      name: 'キッチンタイマー',
      category: 'その他',
      description: 'デジタル表示のキッチンタイマー',
      photos: ['/KitchenTimer.svg'],
      purchaseDate: new Date('2023-03-12'),
      price: 1800,
      currentLocationId: cupboard?.id,
      usageFrequency: 4,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  // Add sample items
  sampleItems.forEach(itemData => {
    const item: Item = {
      ...itemData,
      id: storageService.generateId()
    };
    storageService.addItem(item);
    
    // Add creation history
    storageService.addHistory({
      id: storageService.generateId(),
      itemId: item.id,
      operationType: 'create',
      newLocationId: item.currentLocationId,
      timestamp: item.createdAt
    });
  });

  console.log('Sample data initialized successfully!');
};

// New function for manual sample data loading
export const loadSampleDataManually = () => {
  // Clear existing data first
  storageService.clearAllData();
  
  // Initialize sample data
  initializeSampleData();
  
  console.log('Sample data loaded manually!');
};

// Tutorial data initialization for first-time users
export const checkAndInitializeTutorialData = async (): Promise<void> => {
  try {
    // Only initialize tutorial if:
    // 1. No data exists AND
    // 2. Tutorial hasn't been shown before
    const items = storageService.getItems();
    const locations = storageService.getLocations();
    const isTutorialShown = storageService.isTutorialInitialized();
    
    console.log('Tutorial check:', { 
      itemsCount: items.length, 
      locationsCount: locations.length, 
      isTutorialShown 
    });
    
    if (items.length === 0 && locations.length === 0 && !isTutorialShown) {
      console.log('Initializing tutorial data...');
      initializeTutorialData();
      console.log('Tutorial data initialized successfully');
    } else {
      console.log('Data already exists or tutorial already shown');
    }
  } catch (error) {
    console.error('Error in checkAndInitializeTutorialData:', error);
    throw error;
  }
};

// Updated function to respect user's choice
export const checkAndInitializeSampleData = async (): Promise<void> => {
  try {
    // Only initialize if:
    // 1. No data exists AND
    // 2. Sample data hasn't been explicitly initialized before
    const items = storageService.getItems();
    const locations = storageService.getLocations();
    const isAlreadyInitialized = storageService.isSampleDataInitialized();
    
    console.log('Data check:', { 
      itemsCount: items.length, 
      locationsCount: locations.length, 
      isAlreadyInitialized 
    });
    
    if (items.length === 0 && locations.length === 0 && !isAlreadyInitialized) {
      console.log('Initializing sample data...');
      initializeSampleData();
      console.log('Sample data initialized successfully');
    } else {
      console.log('Data already exists or previously initialized');
    }
  } catch (error) {
    console.error('Error in checkAndInitializeSampleData:', error);
    throw error;
  }
};

// Function to clear tutorial data after user completes tutorial
export const clearTutorialData = () => {
  try {
    storageService.clearAllData();
    console.log('Tutorial data cleared successfully');
  } catch (error) {
    console.error('Error clearing tutorial data:', error);
    throw error;
  }
};

// Load sample data then immediately clear all data for tutorial completion
export const loadSampleDataAndClear = async (): Promise<void> => {
  try {
    console.log('Loading sample data and clearing for tutorial completion...');
    
    // Step 1: Clear existing data first (same as Settings page)
    storageService.clearAllData();
    console.log('Existing data cleared');
    
    // Step 2: Initialize sample data
    initializeSampleData();
    console.log('Sample data loaded');
    
    // Step 3: Small delay to ensure data is processed
    await new Promise(resolve => setTimeout(resolve, 200));
    
    // Step 4: Clear all data again
    storageService.clearAllData();
    console.log('All data cleared after sample data load');
    
    console.log('Sample data load and clear completed');
  } catch (error) {
    console.error('Error in loadSampleDataAndClear:', error);
    throw error;
  }
};