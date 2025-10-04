// Mobile services using Capacitor plugins
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';

// Back button handler state management
interface BackButtonState {
  isHandlerActive: boolean;
  lastBackPress: number;
  backPressCount: number;
  currentRoute: string;
}

class BackButtonManager {
  private static state: BackButtonState = {
    isHandlerActive: false,
    lastBackPress: 0,
    backPressCount: 0,
    currentRoute: ''
  };

  private static readonly DOUBLE_BACK_DELAY = 2000; // 2 seconds
  private static readonly DEBUG_MODE = true;
  private static eventCount = 0;

  static log(message: string, ...args: any[]) {
    if (this.DEBUG_MODE) {
      console.log(`🔙 BackButton: ${message}`, ...args);
    }
  }

  static error(message: string, ...args: any[]) {
    console.error(`❌ BackButton Error: ${message}`, ...args);
  }

  static getState(): BackButtonState {
    return { ...this.state };
  }

  static getEventCount(): number {
    return this.eventCount;
  }

  static incrementEventCount(): void {
    this.eventCount++;
  }

  static updateRoute(route: string) {
    this.state.currentRoute = route;
    this.log('Route updated:', route);
  }

  static resetBackPressCount() {
    this.state.backPressCount = 0;
    this.state.lastBackPress = 0;
  }

  static handleBackPress(): boolean {
    const now = Date.now();
    const timeSinceLastPress = now - this.state.lastBackPress;
    
    if (timeSinceLastPress < this.DOUBLE_BACK_DELAY) {
      this.state.backPressCount++;
    } else {
      this.state.backPressCount = 1;
    }
    
    this.state.lastBackPress = now;
    this.log(`Back press count: ${this.state.backPressCount}, Time since last: ${timeSinceLastPress}ms`);
    
    return this.state.backPressCount > 1;
  }
}

export class MobileService {
  // Check if running on mobile device
  static isMobile(): boolean {
    return Capacitor.isNativePlatform();
  }

  // Take photo using device camera
  static async takePhoto(): Promise<string | null> {
    try {
      if (!this.isMobile()) {
        // Fallback to web file input
        return null;
      }

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      return image.dataUrl || null;
    } catch (error) {
      console.error('Error taking photo:', error);
      return null;
    }
  }

  // Select photo from gallery
  static async selectPhoto(): Promise<string | null> {
    try {
      if (!this.isMobile()) {
        return null;
      }

      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      return image.dataUrl || null;
    } catch (error) {
      console.error('Error selecting photo:', error);
      return null;
    }
  }

  // Save data to device storage
  static async saveDataToFile(data: any, filename: string): Promise<boolean> {
    try {
      if (!this.isMobile()) {
        // Fallback to localStorage for web
        localStorage.setItem(filename, JSON.stringify(data));
        return true;
      }

      await Filesystem.writeFile({
        path: filename,
        data: JSON.stringify(data, null, 2),
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });

      return true;
    } catch (error) {
      console.error('Error saving file:', error);
      return false;
    }
  }

  // Load data from device storage
  static async loadDataFromFile(filename: string): Promise<any | null> {
    try {
      if (!this.isMobile()) {
        // Fallback to localStorage for web
        const data = localStorage.getItem(filename);
        return data ? JSON.parse(data) : null;
      }

      const result = await Filesystem.readFile({
        path: filename,
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });

      return JSON.parse(result.data as string);
    } catch (error) {
      console.error('Error loading file:', error);
      return null;
    }
  }

  // Share data export
  static async shareData(data: string, filename: string): Promise<boolean> {
    try {
      if (!this.isMobile()) {
        // Fallback to download for web
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return true;
      }

      await Share.share({
        title: 'TidyUp データエクスポート',
        text: 'アプリのバックアップデータです',
        url: `data:application/json;charset=utf-8,${encodeURIComponent(data)}`,
        dialogTitle: 'データを共有'
      });

      return true;
    } catch (error) {
      console.error('Error sharing data:', error);
      return false;
    }
  }

  // Request permissions for camera and storage
  // Enhanced permission request handling for all Android versions
  static async requestPermissions(): Promise<boolean> {
    try {
      if (!this.isMobile()) {
        return true;
      }
  
      // For Android, handle permissions based on API level and directory usage
      if (Capacitor.getPlatform() === 'android') {
        try {
          // Check current permissions
          const writePermission = await Filesystem.checkPermissions();
          console.log('Current filesystem permissions:', writePermission);
          
          // For app-specific directories (Cache, Data, ExternalStorage), 
          // we don't need special permissions on modern Android
          // These directories are accessible by default for the app
          
          // Only request permissions if we plan to use public directories
          // But since we're using fallback strategies, we can proceed without them
          if (writePermission.publicStorage === 'prompt') {
            try {
              console.log('Requesting filesystem permissions...');
              const requestResult = await Filesystem.requestPermissions();
              console.log('Permission request result:', requestResult);
              
              // Even if permission is denied, we can still use app-specific directories
              return true;
            } catch (permError) {
              console.log('Permission request failed, but app-specific directories should still work:', permError);
              return true; // App-specific directories don't require special permissions
            }
          }
          
          // If permission is already granted or denied, we can proceed
          // Our fallback strategies will handle the appropriate directories
          return true;
        } catch (error) {
          console.error('Error checking/requesting storage permissions:', error);
          // Even if permission check fails, app-specific directories should work
          return true;
        }
      }
  
      // For iOS, permissions are handled automatically by the system
      return true;
    } catch (error) {
      console.error('Error in permission request process:', error);
      // Don't fail completely - our fallback strategies should handle this
      return true;
    }
  }

  // Get device info
  static getDeviceInfo() {
    return {
      platform: Capacitor.getPlatform(),
      isNative: Capacitor.isNativePlatform(),
      isAndroid: Capacitor.getPlatform() === 'android',
      isIOS: Capacitor.getPlatform() === 'ios',
      isWeb: Capacitor.getPlatform() === 'web'
    };
  }

  // Setup hardware back button handler with enhanced Android support
  static async setupBackButtonHandler(router: any) {
    if (!this.isMobile()) {
      BackButtonManager.log('Not on mobile platform, skipping back button setup');
      return;
    }

    if (Capacitor.getPlatform() !== 'android') {
      BackButtonManager.log('Not on Android platform, skipping back button setup');
      return;
    }

    BackButtonManager.log('Setting up Android back button handler with enhanced support');

    // Wait for Capacitor to be fully ready
    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      BackButtonManager.log('Capacitor initialization delay completed');
    } catch (error) {
      BackButtonManager.error('Error during initialization delay:', error);
    }

    // Remove any existing listeners to prevent conflicts
    try {
      await App.removeAllListeners();
      BackButtonManager.log('Existing listeners removed');
    } catch (error) {
      BackButtonManager.error('Failed to remove existing listeners:', error);
    }

    // Add back button listener with enhanced event handling
    try {
      const listener = await App.addListener('backButton', (event) => {
          BackButtonManager.incrementEventCount();
          if (typeof window !== 'undefined') {
            window.backButtonEventCount = BackButtonManager.getEventCount();
          }
          BackButtonManager.log(`Hardware back button pressed (Event #${BackButtonManager.getEventCount()}):`, event);
         
         // Only handle actual hardware back button presses
         // Ignore if this event was triggered by programmatic navigation
         const now = Date.now();
         const timeSinceLastNavigation = now - (window.lastNavigationTime || 0);
         
         if (timeSinceLastNavigation < 500) {
           BackButtonManager.log('Ignoring back button event - recent navigation detected');
           return;
         }
         
         // Get current path for route-specific handling
         const currentPath = window.location.pathname;
         BackButtonManager.updateRoute(currentPath);
        
        try {
          // Handle double back press for exit confirmation
          const isDoublePress = BackButtonManager.handleBackPress();
          
          // Handle specific routes with custom navigation logic
          if (this.handleSpecificRoutesEnhanced(currentPath, router, isDoublePress)) {
            return; // Custom navigation handled
          }
          
          // Default back navigation behavior
          this.handleDefaultBackNavigationEnhanced(router, currentPath);
          
        } catch (error) {
          BackButtonManager.error('Error in back button handler:', error);
          this.handleFallbackNavigationEnhanced(router, currentPath);
        }
      });
      
      BackButtonManager.log('Back button listener added successfully:', listener);
    } catch (error) {
      BackButtonManager.error('Failed to add back button listener:', error);
      throw error;
    }

    // Mark handler as active
    BackButtonManager.getState().isHandlerActive = true;
    BackButtonManager.log('Back button handler setup completed successfully');
  }

  // Handle specific routes with enhanced navigation logic
  private static handleSpecificRoutesEnhanced(currentPath: string, router: any, isDoublePress: boolean): boolean {
    BackButtonManager.log(`🔍 Checking route handling for path: "${currentPath}"`);
    const pathParts = currentPath.split('/').filter(part => part !== '');
    BackButtonManager.log(`📋 Path parts after filtering: ${JSON.stringify(pathParts)}, length: ${pathParts.length}`);
    
    // Item detail page -> Items list or Locations
    // Check for /items/:id pattern (pathParts should be ['items', 'id'])
    if (pathParts.length === 2 && pathParts[0] === 'items' && pathParts[1]) {
      const itemId = pathParts[1];
      const sessionFrom = sessionStorage.getItem('itemDetailFrom');
      
      if (sessionFrom === 'locations') {
        BackButtonManager.log(`✅ Matched item detail route with ID: "${itemId}", navigating back to locations`);
        sessionStorage.removeItem('itemDetailFrom'); // Clean up
        router.push('/locations');
      } else {
        BackButtonManager.log(`✅ Matched item detail route with ID: "${itemId}", navigating to items list`);
        router.push('/items');
      }
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Legacy check with original logic
    if (currentPath.startsWith('/items/') && pathParts.length >= 1 && pathParts[0] === 'items' && pathParts[1]) {
      const sessionFrom = sessionStorage.getItem('itemDetailFrom');
      
      if (sessionFrom === 'locations') {
        BackButtonManager.log('✅ Matched item detail route (legacy check), navigating back to locations');
        sessionStorage.removeItem('itemDetailFrom'); // Clean up
        router.push('/locations');
      } else {
        BackButtonManager.log('✅ Matched item detail route (legacy check), navigating to items list');
        router.push('/items');
      }
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Edit item page -> Item detail or Items list
    // Check for /items/:id/edit pattern (pathParts should be ['items', 'id', 'edit'])
    if (pathParts.length === 3 && pathParts[0] === 'items' && pathParts[1] && pathParts[2] === 'edit') {
      const itemId = pathParts[1];
      BackButtonManager.log(`✅ Matched edit item route with ID: "${itemId}", navigating back to item detail`);
      router.push(`/items/${itemId}`);
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Legacy edit item check
    if (currentPath.includes('/edit') && currentPath.startsWith('/items/')) {
      BackButtonManager.log('✅ Matched edit item route (legacy check), navigating back to item detail');
      const itemId = pathParts[1]; // After filtering, /items/:id/edit -> pathParts[1] is the id
      if (itemId) {
        router.push(`/items/${itemId}`);
      } else {
        router.push('/items');
      }
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Legacy edit item page support
    if (currentPath.startsWith('/edit-item/')) {
      BackButtonManager.log('✅ Matched legacy edit item route');
      const itemId = pathParts[2];
      if (itemId) {
        router.push(`/items/${itemId}`);
      } else {
        router.push('/items');
      }
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Add item page -> Items list
    if (currentPath === '/add-item') {
      BackButtonManager.log('Navigating from add item to items list');
      router.push('/items');
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Settings page -> Home page (prevent history back navigation)
    if (currentPath === '/settings') {
      BackButtonManager.log('Navigating from settings to home page');
      router.push('/');
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Search page -> Home page
    if (currentPath === '/search') {
      BackButtonManager.log('Navigating from search to home page');
      router.push('/');
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Locations page -> Home page
    if (currentPath === '/locations') {
      BackButtonManager.log('Navigating from locations to home page');
      router.push('/');
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Items page -> Home page
    if (currentPath === '/items') {
      BackButtonManager.log('Navigating from items to home page');
      router.push('/');
      BackButtonManager.resetBackPressCount();
      return true;
    }
    
    // Home page -> Exit app confirmation with double press
    if (currentPath === '/' || currentPath === '/home') {
      if (isDoublePress) {
        BackButtonManager.log('Double press on home page, showing exit confirmation');
        this.showExitConfirmationEnhanced();
      } else {
        BackButtonManager.log('Single press on home page, showing exit hint');
        this.showExitHint();
      }
      return true;
    }
    
    BackButtonManager.log('❌ No specific route handler matched, using default navigation');
    return false; // No custom handling needed
  }

  // Handle default back navigation with enhanced logic
  private static handleDefaultBackNavigationEnhanced(router: any, currentPath: string) {
    BackButtonManager.log(`🔄 Using enhanced default back navigation for path: ${currentPath}`);
    
    // Check if we can go back in browser history
    if (window.history.length > 1) {
      BackButtonManager.log('Using browser history back');
      window.history.back();
      BackButtonManager.resetBackPressCount();
    } else {
      // No history available, navigate to home
      BackButtonManager.log('No history, navigating to home');
      router.push('/');
      BackButtonManager.resetBackPressCount();
    }
  }

  // Handle fallback navigation with enhanced error handling
  private static handleFallbackNavigationEnhanced(router: any, currentPath: string) {
    BackButtonManager.log('Using enhanced fallback navigation');
    
    if (currentPath !== '/') {
      router.push('/');
      BackButtonManager.resetBackPressCount();
    } else {
      // Already on home, show exit confirmation
      this.showExitConfirmationEnhanced();
    }
  }

  // Show exit hint for single press
  private static showExitHint() {
    BackButtonManager.log('Showing exit hint');
    
    // Create a temporary toast-like message
    const hint = document.createElement('div');
    hint.textContent = 'もう一度押すとアプリを終了します';
    hint.style.cssText = `
      position: fixed;
      bottom: 100px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 10000;
      pointer-events: none;
    `;
    
    document.body.appendChild(hint);
    
    // Remove hint after 2 seconds
    setTimeout(() => {
      if (hint.parentNode) {
        hint.parentNode.removeChild(hint);
      }
    }, 2000);
  }

  // Show enhanced exit confirmation dialog
  private static async showExitConfirmationEnhanced() {
    BackButtonManager.log('Showing enhanced exit confirmation');
    
    // Use native confirm dialog with better messaging
    const shouldExit = confirm('アプリを終了しますか？\n\n「OK」で終了、「キャンセル」で継続');
    
    if (shouldExit) {
      BackButtonManager.log('User confirmed exit');
      try {
        await App.exitApp();
      } catch (error) {
        BackButtonManager.error('Error exiting app:', error);
        // Fallback: minimize app
        try {
          await App.minimizeApp();
          BackButtonManager.log('App minimized as fallback');
        } catch (minimizeError) {
          BackButtonManager.error('Error minimizing app:', minimizeError);
          // Final fallback: navigate to background
          window.history.back();
        }
      }
    } else {
      BackButtonManager.log('User cancelled exit');
      BackButtonManager.resetBackPressCount();
    }
  }

  // Get back button handler status for debugging
  static getBackButtonStatus() {
    return {
      isActive: BackButtonManager.getState().isHandlerActive,
      platform: Capacitor.getPlatform(),
      isMobile: this.isMobile(),
      currentRoute: BackButtonManager.getState().currentRoute,
      backPressCount: BackButtonManager.getState().backPressCount,
      lastBackPress: BackButtonManager.getState().lastBackPress
    };
  }

  // Handle back navigation safely
  static async handleBackNavigation(router: any, defaultRoute: string = '/') {
    if (this.isMobile() && Capacitor.getPlatform() === 'android') {
      // For Android, use router navigation instead of browser back
      router.push(defaultRoute);
    } else {
      // For web and iOS, use browser back
      if (window.history.length > 1) {
        router.back();
      } else {
        router.push(defaultRoute);
      }
    }
  }

  // Save data to Downloads folder (default save location)
  static async saveDataToDownloads(data: string, filename: string): Promise<{ success: boolean; path?: string; error?: string }> {
    try {
      if (!this.isMobile()) {
        // For web, use regular download
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        return { success: true, path: 'ダウンロードフォルダ' };
      }

      // Request permissions first
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return { success: false, error: 'ストレージアクセス権限が必要です' };
      }

      // For Android, use a more reliable approach for Downloads folder
      if (Capacitor.getPlatform() === 'android') {
        // Strategy 1: Try to save to app's external files directory with Downloads-like path
        try {
          await Filesystem.writeFile({
            path: `Downloads/${filename}`,
            data: data,
            directory: Directory.ExternalStorage,
            encoding: Encoding.UTF8
          });

          return { 
            success: true, 
            path: `アプリの外部ストレージ/Downloads/${filename}`
          };
        } catch (downloadError) {
          console.warn('Failed to save to Downloads subfolder, trying direct external storage:', downloadError);
          
          // Strategy 2: Save directly to external storage root
          try {
            await Filesystem.writeFile({
              path: filename,
              data: data,
              directory: Directory.ExternalStorage,
              encoding: Encoding.UTF8
            });

            return { 
              success: true, 
              path: `アプリの外部ストレージ/${filename}`
            };
          } catch (externalError) {
            console.warn('External storage failed, trying Documents:', externalError);
            
            // Strategy 3: Fallback to Documents
            try {
              await Filesystem.writeFile({
                path: filename,
                data: data,
                directory: Directory.Documents,
                encoding: Encoding.UTF8
              });

              return { 
                success: true, 
                path: `Documents/${filename}`
              };
            } catch (documentsError) {
              console.error('All save strategies failed:', documentsError);
              return { success: false, error: 'ダウンロードフォルダへの保存に失敗しました。ストレージ権限を確認してください。' };
            }
          }
        }
      } else {
        // For iOS, save to Documents directory
        await Filesystem.writeFile({
          path: filename,
          data: data,
          directory: Directory.Documents,
          encoding: Encoding.UTF8
        });

        return { 
          success: true, 
          path: `Documents/${filename}`
        };
      }
    } catch (error) {
      console.error('Error saving to downloads:', error);
      return { 
        success: false, 
        error: 'ダウンロードフォルダへの保存に失敗しました'
      };
    }
  }

  // Pick directory and save file to selected location using Share API
  static async pickDirectoryAndSaveFile(data: string, filename: string): Promise<{ success: boolean; path?: string; error?: string }> {
    try {
      if (!this.isMobile()) {
        // For web, use the file system access API if available
        if ('showSaveFilePicker' in window) {
          try {
            const fileHandle = await (window as any).showSaveFilePicker({
              suggestedName: filename,
              types: [{
                description: 'JSON files',
                accept: { 'application/json': ['.json'] }
              }]
            });
            const writable = await fileHandle.createWritable();
            await writable.write(data);
            await writable.close();
            return { success: true, path: fileHandle.name };
          } catch (error) {
            if ((error as any).name === 'AbortError') {
              return { success: false, error: 'ユーザーによってキャンセルされました' };
            }
            throw error;
          }
        } else {
          // Fallback to regular download
          const blob = new Blob([data], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          return { success: true, path: 'ダウンロードフォルダ' };
        }
      }

      // For mobile platforms, use Share API to let user choose location
      try {
        // First, save to cache temporarily
        await Filesystem.writeFile({
          path: filename,
          data: data,
          directory: Directory.Cache,
          encoding: Encoding.UTF8
        });

        // Get the file URI for sharing
        const fileUri = await Filesystem.getUri({
          directory: Directory.Cache,
          path: filename
        });

        // Use Share API to let user save to their preferred location
        await Share.share({
          title: 'TidyUp データエクスポート',
          text: 'バックアップファイルを保存してください',
          url: fileUri.uri,
          dialogTitle: 'ファイルを保存する場所を選択'
        });

        return { 
          success: true, 
          path: 'ユーザーが選択した場所'
        };
      } catch (shareError) {
        console.warn('Share API failed, using fallback strategies:', shareError);
        
        // If Share API fails, use our fallback strategies
        return await this.saveWithFallbackStrategies(data, filename);
      }
    } catch (error) {
      console.error('Error picking directory and saving file:', error);
      return { 
        success: false, 
        error: 'ファイルの保存に失敗しました。'
      };
    }
  }

  // Save data to file with location specification using fallback strategies
  static async saveDataToSpecificLocation(data: string, filename: string): Promise<{ success: boolean; path?: string; error?: string }> {
    try {
      if (!this.isMobile()) {
        // For web, use the file system access API if available, otherwise fallback to download
        if ('showSaveFilePicker' in window) {
          try {
            const fileHandle = await (window as any).showSaveFilePicker({
              suggestedName: filename,
              types: [{
                description: 'JSON files',
                accept: { 'application/json': ['.json'] }
              }]
            });
            const writable = await fileHandle.createWritable();
            await writable.write(data);
            await writable.close();
            return { success: true, path: fileHandle.name };
          } catch (error) {
            if ((error as any).name === 'AbortError') {
              return { success: false, error: 'ユーザーによってキャンセルされました' };
            }
            throw error;
          }
        } else {
          // Fallback to regular download
          const blob = new Blob([data], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          return { success: true, path: 'ダウンロードフォルダ' };
        }
      }

      // For mobile platforms, use comprehensive fallback strategies
      return await this.saveWithFallbackStrategies(data, filename);
    } catch (error) {
      console.error('Error saving data to specific location:', error);
      return { 
        success: false, 
        error: 'ファイルの保存に失敗しました。共有機能をお試しください。'
      };
    }
  }

  // Comprehensive file saving with multiple fallback strategies
  private static async saveWithFallbackStrategies(data: string, filename: string): Promise<{ success: boolean; path?: string; error?: string }> {
    const strategies = [
      // Strategy 1: App-specific cache directory (most reliable)
      {
        name: 'Cache Directory',
        directory: Directory.Cache,
        pathDescription: 'アプリのキャッシュフォルダ'
      },
      // Strategy 2: App-specific data directory
      {
        name: 'Data Directory',
        directory: Directory.Data,
        pathDescription: 'アプリのデータフォルダ'
      },
      // Strategy 3: App-specific external files (Android)
      {
        name: 'External Files',
        directory: Directory.ExternalStorage,
        pathDescription: 'アプリの外部ファイルフォルダ'
      },
      // Strategy 4: Documents directory (may require permissions)
      {
        name: 'Documents',
        directory: Directory.Documents,
        pathDescription: 'Documentsフォルダ'
      }
    ];

    let lastError = '';

    for (const strategy of strategies) {
      try {
        console.log(`Trying to save file using strategy: ${strategy.name}`);
        
        await Filesystem.writeFile({
          path: filename,
          data: data,
          directory: strategy.directory,
          encoding: Encoding.UTF8
        });

        console.log(`Successfully saved file using strategy: ${strategy.name}`);
        
        return { 
          success: true, 
          path: `${strategy.pathDescription}/${filename}`
        };
      } catch (error) {
        console.warn(`Strategy ${strategy.name} failed:`, error);
        lastError = error instanceof Error ? error.message : 'Unknown error';
        continue; // Try next strategy
      }
    }

    // If all strategies fail, try the share fallback
    console.log('All file saving strategies failed, attempting share fallback');
    try {
      const shareResult = await this.shareDataAsFile(data, filename);
      if (shareResult) {
        return { 
          success: true, 
          path: '共有機能を使用してファイルを保存しました'
        };
      }
    } catch (shareError) {
      console.error('Share fallback also failed:', shareError);
    }

    return { 
      success: false, 
      error: `すべての保存方法が失敗しました。最後のエラー: ${lastError}`
    };
  }

  // Enhanced share functionality as ultimate fallback
  private static async shareDataAsFile(data: string, filename: string): Promise<boolean> {
    try {
      if (!this.isMobile()) {
        return false;
      }

      // First, try to save to cache and then share the file
      try {
        await Filesystem.writeFile({
          path: filename,
          data: data,
          directory: Directory.Cache,
          encoding: Encoding.UTF8
        });

        // Get the file URI for sharing
        const fileUri = await Filesystem.getUri({
          directory: Directory.Cache,
          path: filename
        });

        await Share.share({
          title: 'TidyUp データエクスポート',
          text: 'アプリのバックアップデータです',
          url: fileUri.uri,
          dialogTitle: 'データファイルを保存'
        });

        return true;
      } catch (fileError) {
        console.warn('File-based sharing failed, trying data URL:', fileError);
        
        // Fallback to data URL sharing
        await Share.share({
          title: 'TidyUp データエクスポート',
          text: 'アプリのバックアップデータです',
          url: `data:application/json;charset=utf-8,${encodeURIComponent(data)}`,
          dialogTitle: 'データを保存'
        });

        return true;
      }
    } catch (error) {
      console.error('Share functionality failed:', error);
      return false;
    }
  }

  // Get the Downloads directory path for display purposes
  static async getDownloadsPath(): Promise<string> {
    try {
      if (!this.isMobile()) {
        return 'ダウンロードフォルダ';
      }

      // For Android, the Downloads directory is typically /storage/emulated/0/Download
      // For iOS, files are saved in the app's Documents directory
      const platform = Capacitor.getPlatform();
      
      if (platform === 'android') {
        return '/storage/emulated/0/Download';
      } else if (platform === 'ios') {
        return 'アプリのDocumentsフォルダ';
      }
      
      return 'ダウンロードフォルダ';
    } catch (error) {
      console.error('Error getting downloads path:', error);
      return 'ダウンロードフォルダ';
    }
  }

  // Get the Documents directory path for display purposes
  static async getDocumentsPath(): Promise<string> {
    try {
      if (!this.isMobile()) {
        return 'ダウンロードフォルダ';
      }

      // For Android, the Documents directory is typically /storage/emulated/0/Documents
      // For iOS, it's in the app's Documents directory
      const platform = Capacitor.getPlatform();
      
      if (platform === 'android') {
        return '/storage/emulated/0/Documents';
      } else if (platform === 'ios') {
        return 'アプリのDocumentsフォルダ';
      }
      
      return 'Documentsフォルダ';
    } catch (error) {
      console.error('Error getting documents path:', error);
      return 'Documentsフォルダ';
    }
  }

  // Get the app's external files directory path for display purposes
  static async getAppFilesPath(): Promise<string> {
    try {
      if (!this.isMobile()) {
        return 'ダウンロードフォルダ';
      }

      // For Android, the app's external files directory is typically /storage/emulated/0/Android/data/[package]/files
      // For iOS, it's in the app's Documents directory
      const platform = Capacitor.getPlatform();
      
      if (platform === 'android') {
        return 'アプリのファイルフォルダ';
      } else if (platform === 'ios') {
        return 'アプリのDocumentsフォルダ';
      }
      
      return 'アプリのファイルフォルダ';
    } catch (error) {
      console.error('Error getting app files path:', error);
      return 'アプリのファイルフォルダ';
    }
  }
}