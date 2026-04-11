import { create } from 'zustand';

interface FavoritesStore {
  favoriteIds: Set<string>;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  clearAll: () => void;
}

const loadFavorites = (): Set<string> => {
  try {
    const stored = localStorage.getItem('dork-favorites');
    return stored ? new Set(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
};

const saveFavorites = (ids: Set<string>) => {
  localStorage.setItem('dork-favorites', JSON.stringify([...ids]));
};

export const useFavoritesStore = create<FavoritesStore>((set, get) => ({
  favoriteIds: loadFavorites(),
  toggleFavorite: (id: string) => {
    const current = new Set(get().favoriteIds);
    if (current.has(id)) current.delete(id);
    else current.add(id);
    saveFavorites(current);
    set({ favoriteIds: current });
  },
  isFavorite: (id: string) => get().favoriteIds.has(id),
  clearAll: () => {
    saveFavorites(new Set());
    set({ favoriteIds: new Set() });
  },
}));
