import { defaultSave,parseSave,type SaveData } from './schema'; const KEY='block-buddy-save-v2';
export const loadSave=():SaveData=>{try{return parseSave(JSON.parse(localStorage.getItem(KEY)??'null'));}catch{return defaultSave();}}; export const saveProgress=(d:SaveData)=>localStorage.setItem(KEY,JSON.stringify(d));
