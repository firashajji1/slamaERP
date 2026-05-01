import { createSlice } from "@reduxjs/toolkit";
import { loadUserPreferences, saveUserPreferences } from "utils/userPreferences";

const persistedPreferences = loadUserPreferences();

const initialState = {
  mode: persistedPreferences.mode || "light",
  userId: "63701cc1f03239b7f700000e",
  preferences: persistedPreferences,
};

export const globalSlice = createSlice({
  name: "global",
  initialState,
  reducers: {
    setMode: (state, action) => {
      state.mode = action.payload || (state.mode === "light" ? "dark" : "light");
      state.preferences.mode = state.mode;
      saveUserPreferences(state.preferences);
    },
    setPreference: (state, action) => {
      const { key, value } = action.payload;
      state.preferences[key] = value;
      if (key === "mode") {
        state.mode = value;
      }
      saveUserPreferences(state.preferences);
    },
    toggleFavorite: (state, action) => {
      const path = action.payload;
      const favorites = state.preferences.favoritePaths || [];
      state.preferences.favoritePaths = favorites.includes(path)
        ? favorites.filter((item) => item !== path)
        : [...favorites, path];
      saveUserPreferences(state.preferences);
    },
  },
});

export const { setMode, setPreference, toggleFavorite } = globalSlice.actions;

export default globalSlice.reducer;
