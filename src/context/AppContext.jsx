import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const LISTS_KEY = 'ssl_lists_v1';
const SETTINGS_KEY = 'ssl_settings_v1';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

/* ---------- helpers ---------- */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const DEFAULT_SETTINGS = {
  theme: 'light',        // 'light' | 'dark'
  language: 'en',        // 'en' | 'ur'
  currency: 'PKR',       // 'PKR' | 'USD' | 'EUR' | ...
  shop: {
    logo: '',            // base64 data URL
    name: '',
    owner: '',
    phone: '',
    whatsapp: '',
    address: '',
    city: '',
    email: '',
  },
};

/* ================================
   PROVIDER
   ================================ */
export function AppProvider({ children }) {
  const [lists, setLists] = useState(() => readJSON(LISTS_KEY, []));
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...readJSON(SETTINGS_KEY, {}),
    shop: { ...DEFAULT_SETTINGS.shop, ...(readJSON(SETTINGS_KEY, {}).shop || {}) },
  }));

  /* ---------- persist lists ---------- */
  useEffect(() => {
    localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
  }, [lists]);

  /* ---------- persist settings + apply theme/lang ---------- */
  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    const html = document.documentElement;
    html.setAttribute('data-theme', settings.theme);
    html.setAttribute('lang', settings.language);
    html.setAttribute('dir', settings.language === 'ur' ? 'rtl' : 'ltr');
  }, [settings]);

  /* ================================
     LIST ACTIONS
     ================================ */
  const createList = useCallback((data) => {
    const list = {
      id: uid(),
      title: data.title?.trim() || 'Untitled List',
      description: data.description?.trim() || '',
      createdAt: new Date().toISOString(),
      items: [],
    };
    setLists((prev) => [list, ...prev]);
    return list.id;
  }, []);

  const updateList = useCallback((id, patch) => {
    setLists((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }, []);

  const deleteList = useCallback((id) => {
    setLists((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const duplicateList = useCallback((id) => {
    setLists((prev) => {
      const src = prev.find((l) => l.id === id);
      if (!src) return prev;
      const copy = {
        ...src,
        id: uid(),
        title: `${src.title} (Copy)`,
        createdAt: new Date().toISOString(),
        items: src.items.map((i) => ({ ...i, id: uid(), purchased: false })),
      };
      return [copy, ...prev];
    });
  }, []);

  /* ================================
     ITEM ACTIONS
     ================================ */
  const addItem = useCallback((listId, item) => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              items: [
                ...l.items,
                {
                  id: uid(),
                  name: item.name,
                  qty: Number(item.qty) || 1,
                  unit: item.unit || 'pcs',
                  price: item.price === '' ? '' : Number(item.price),
                  notes: item.notes || '',
                  purchased: false,
                },
              ],
            }
          : l
      )
    );
  }, []);

  const updateItem = useCallback((listId, itemId, patch) => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? { ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) }
          : l
      )
    );
  }, []);

  const removeItem = useCallback((listId, itemId) => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId ? { ...l, items: l.items.filter((i) => i.id !== itemId) } : l
      )
    );
  }, []);

  const toggleItem = useCallback((listId, itemId) => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === listId
          ? {
              ...l,
              items: l.items.map((i) =>
                i.id === itemId ? { ...i, purchased: !i.purchased } : i
              ),
            }
          : l
      )
    );
  }, []);

  /* ================================
     SETTINGS
     ================================ */
  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateShop = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, shop: { ...prev.shop, ...patch } }));
  }, []);

  const clearAllData = useCallback(() => {
    setLists([]);
    setSettings(DEFAULT_SETTINGS);
  }, []);

  /* ================================
     BACKUP / RESTORE
     ================================ */
  const exportBackup = useCallback(() => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      lists,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shopping-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [lists, settings]);

  const importBackup = useCallback((file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!Array.isArray(data.lists)) throw new Error('Invalid backup file');
          setLists(data.lists);
          if (data.settings) {
            setSettings({
              ...DEFAULT_SETTINGS,
              ...data.settings,
              shop: { ...DEFAULT_SETTINGS.shop, ...(data.settings.shop || {}) },
            });
          }
          resolve(data);
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }, []);

  /* ================================
     CONTEXT VALUE
     ================================ */
  const value = {
    // state
    lists,
    settings,
    // list actions
    createList,
    updateList,
    deleteList,
    duplicateList,
    // item actions
    addItem,
    updateItem,
    removeItem,
    toggleItem,
    // settings
    updateSettings,
    updateShop,
    clearAllData,
    // backup
    exportBackup,
    importBackup,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}