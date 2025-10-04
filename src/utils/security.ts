/**
 * セキュリティ関連のユーティリティ関数
 */

/**
 * HTMLタグとスクリプトを除去してテキストをサニタイズ
 */
export const sanitizeText = (input: string): string => {
  if (!input || typeof input !== 'string') return '';
  
  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // スクリプトタグを除去
    .replace(/<[^>]*>/g, '') // HTMLタグを除去
    .replace(/javascript:/gi, '') // javascript: プロトコルを除去
    .replace(/on\w+\s*=/gi, '') // イベントハンドラを除去
    .substring(0, 1000); // 最大長制限
};

/**
 * 数値入力をサニタイズ
 */
export const sanitizeNumber = (input: string | number): number | undefined => {
  if (input === '' || input === null || input === undefined) return undefined;
  
  const num = typeof input === 'string' ? parseFloat(input.replace(/[^\d.-]/g, '')) : input;
  
  if (isNaN(num) || !isFinite(num)) return undefined;
  if (num < 0 || num > 999999999) return undefined; // 範囲制限
  
  return Math.round(num * 100) / 100; // 小数点以下2桁まで
};

/**
 * ファイル名をサニタイズ
 */
export const sanitizeFileName = (filename: string): string => {
  if (!filename || typeof filename !== 'string') return 'untitled';
  
  return filename
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '') // 危険な文字を除去
    .replace(/^\.+/, '') // 先頭のドットを除去
    .substring(0, 255) // ファイル名長制限
    || 'untitled';
};

/**
 * URLをサニタイズ（基本的な検証）
 */
export const sanitizeUrl = (url: string): string | null => {
  if (!url || typeof url !== 'string') return null;
  
  try {
    const parsed = new URL(url.trim());
    
    // 許可されたプロトコルのみ
    if (!['http:', 'https:', 'data:'].includes(parsed.protocol)) {
      return null;
    }
    
    return parsed.toString();
  } catch {
    return null;
  }
};

/**
 * CSRFトークンの生成（将来の拡張用）
 */
export const generateCSRFToken = (): string => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

/**
 * 入力値の長さ制限チェック
 */
export const validateLength = (input: string, maxLength: number): boolean => {
  return typeof input === 'string' && input.length <= maxLength;
};

/**
 * 安全なJSON.parse
 */
export const safeJsonParse = <T>(jsonString: string, fallback: T): T => {
  try {
    const parsed = JSON.parse(jsonString);
    return parsed !== null && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
};