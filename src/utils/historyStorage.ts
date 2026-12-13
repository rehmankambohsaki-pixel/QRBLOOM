import { QRHistoryItem, QRStyleConfig, QRType, SavedStylePreset } from '../types/qr';
import { normalizeQRStyle } from './qrRenderer';

const HISTORY_STORAGE_KEY = 'qrbloom_history_v1';
const MENU_STORAGE_KEY = 'qrbloom_menu_docs_v1';
const SAVED_STYLES_KEY = 'qrbloom_saved_styles_v1';
const MAX_HISTORY_ITEMS = 20;
const MAX_SAVED_STYLES = 12;

export function loadQRHistory(): QRHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.slice(0, MAX_HISTORY_ITEMS).map((item) => ({
          ...item,
          style: normalizeQRStyle(item.style),
        }))
      : [];
  } catch {
    return [];
  }
}

export function saveQRHistory(items: QRHistoryItem[]): void {
  try {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // If quota exceeded due to large embedded logos, strip logos on older entries and retry
    try {
      const trimmed = items.slice(0, 10).map((item, idx) =>
        idx > 2
          ? { ...item, style: { ...item.style, logoDataUrl: null } }
          : item
      );
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Ignore storage failures silently
    }
  }
}

export function addQRHistoryEntry(
  current: QRHistoryItem[],
  entry: {
    type: QRType;
    label: string;
    payload: string;
    style: QRStyleConfig;
  }
): QRHistoryItem[] {
  // Avoid duplicating identical payload+style at the very top
  const top = current[0];
  if (
    top &&
    top.payload === entry.payload &&
    top.type === entry.type &&
    top.style.fgColor === entry.style.fgColor &&
    top.style.dotShape === entry.style.dotShape &&
    top.style.frameStyle === entry.style.frameStyle
  ) {
    return current;
  }

  const nextItem: QRHistoryItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: Date.now(),
    type: entry.type,
    label: entry.label,
    payload: entry.payload,
    style: { ...entry.style },
  };

  const next = [nextItem, ...current].slice(0, MAX_HISTORY_ITEMS);
  saveQRHistory(next);
  return next;
}

export function loadSavedStyles(): SavedStylePreset[] {
  try {
    const raw = localStorage.getItem(SAVED_STYLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.slice(0, MAX_SAVED_STYLES).map((item) => ({
          ...item,
          style: normalizeQRStyle(item.style),
        }))
      : [];
  } catch {
    return [];
  }
}

export function saveCustomStylesList(styles: SavedStylePreset[]): void {
  try {
    localStorage.setItem(
      SAVED_STYLES_KEY,
      JSON.stringify(styles.slice(0, MAX_SAVED_STYLES))
    );
  } catch {
    try {
      const light = styles.slice(0, MAX_SAVED_STYLES).map((item) => ({
        ...item,
        style: { ...item.style, logoDataUrl: null },
      }));
      localStorage.setItem(SAVED_STYLES_KEY, JSON.stringify(light));
    } catch {
      // Ignore storage errors silently
    }
  }
}

export function addSavedStylePreset(
  current: SavedStylePreset[],
  name: string,
  style: QRStyleConfig
): SavedStylePreset[] {
  const cleanName = name.trim().slice(0, 32) || `My Style ${current.length + 1}`;
  const item: SavedStylePreset = {
    id: `style_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    createdAt: Date.now(),
    style: { ...style },
  };
  const next = [item, ...current].slice(0, MAX_SAVED_STYLES);
  saveCustomStylesList(next);
  return next;
}

export function deleteSavedStylePreset(
  current: SavedStylePreset[],
  id: string
): SavedStylePreset[] {
  const next = current.filter((item) => item.id !== id);
  saveCustomStylesList(next);
  return next;
}

export function saveLocalMenuDoc(
  id: string,
  doc: { fileName: string; mimeType: string; dataUrl: string }
): void {
  try {
    const raw = localStorage.getItem(MENU_STORAGE_KEY);
    const map: Record<string, { fileName: string; mimeType: string; dataUrl: string }> = raw
      ? JSON.parse(raw)
      : {};
    map[id] = doc;
    // Keep only most recent 3 docs to stay well within localStorage quota
    const keys = Object.keys(map);
    if (keys.length > 3) {
      delete map[keys[0]];
    }
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota overflow for large PDFs
  }
}

export function getLocalMenuDoc(
  id: string
): { fileName: string; mimeType: string; dataUrl: string } | null {
  try {
    const raw = localStorage.getItem(MENU_STORAGE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw);
    return map[id] || null;
  } catch {
    return null;
  }
}
