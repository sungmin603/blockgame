import { defaultSave, parseSave, type SaveData } from "./schema";
const KEY = "block-buddy-save-v2";
const BACKUP_KEY = `${KEY}-backup`;
export const loadSave = (): SaveData => {
  const raw = localStorage.getItem(KEY);
  if (raw === null) return defaultSave();
  try {
    return parseSave(JSON.parse(raw));
  } catch {
    localStorage.setItem(BACKUP_KEY, raw);
    const fallback = defaultSave();
    localStorage.setItem(KEY, JSON.stringify(fallback));
    return fallback;
  }
};
export const saveProgress = (data: SaveData): void =>
  localStorage.setItem(KEY, JSON.stringify(parseSave(data)));
