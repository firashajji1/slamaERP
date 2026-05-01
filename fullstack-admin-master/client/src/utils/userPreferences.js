export const FAVORITE_PATHS = [
  "/stock/mouvements",
  "/achats/commandes",
  "/articles",
  "/rh/absences",
];

const STORAGE_KEY = "slamaerp-user-preferences";

const defaultPreferences = {
  mode: "dark",
  homePage: "/dashboard",
  rowsPerPage: 10,
  notificationsEnabled: true,
  favoritePaths: ["/stock/mouvements", "/articles"],
  profilePhotoUrl: "",
};

export const getDefaultPreferences = () => ({ ...defaultPreferences });

export const loadUserPreferences = () => {
  if (typeof window === "undefined") {
    return getDefaultPreferences();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getDefaultPreferences();
    }

    const parsed = JSON.parse(raw);
    return {
      ...defaultPreferences,
      ...parsed,
      favoritePaths: Array.isArray(parsed?.favoritePaths)
        ? parsed.favoritePaths.filter(Boolean)
        : defaultPreferences.favoritePaths,
    };
  } catch {
    return getDefaultPreferences();
  }
};

export const saveUserPreferences = (preferences) => {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
};

export const isFavoritePath = (preferences, path) =>
  Boolean(preferences?.favoritePaths?.includes(path));

export const getHomePageOptions = () => [
  { value: "/dashboard", label: "Dashboard" },
  { value: "/action-center", label: "Action Center" },
  { value: "/stock", label: "Stock" },
  { value: "/articles", label: "Articles" },
  { value: "/achats", label: "Achats" },
  { value: "/rh", label: "RH" },
];
