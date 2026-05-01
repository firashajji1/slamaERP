const darkTokens = {
  grey: {
    0: "#FFFFFF",
    50: "#F8FAFC",
    100: "#E2E8F0",
    200: "#CBD5E1",
    300: "#94A3B8",
    400: "#64748B",
    500: "#475569",
    600: "#334155",
    700: "#1E293B",
    800: "#0F172A",
    900: "#020617",
  },
  primary: {
    100: "#D6E4FF",
    200: "#ADC8FF",
    300: "#84A9FF",
    400: "#6690FF",
    500: "#3366FF",
    600: "#254EDB",
    700: "#1939B7",
    800: "#102693",
    900: "#091A7A",
  },
  secondary: {
    100: "#D1FAE5",
    200: "#99F6E4",
    300: "#5EEAD4",
    400: "#2DD4BF",
    500: "#14B8A6",
    600: "#0F766E",
    700: "#115E59",
    800: "#134E4A",
    900: "#042F2E",
  },
};

export const tokens = {
  light: {
    grey: {
      0: "#FFFFFF",
      50: "#F8FAFC",
      100: "#F1F5F9",
      200: "#E2E8F0",
      300: "#CBD5E1",
      400: "#94A3B8",
      500: "#64748B",
      600: "#475569",
      700: "#334155",
      800: "#1E293B",
      900: "#0F172A",
    },
    primary: {
      50: "#EFF6FF",
      100: "#DBEAFE",
      200: "#BFDBFE",
      300: "#93C5FD",
      400: "#60A5FA",
      500: "#2563EB",
      600: "#1D4ED8",
      700: "#1E40AF",
      800: "#1E3A8A",
      900: "#172554",
    },
    secondary: {
      50: "#F0FDFA",
      100: "#CCFBF1",
      200: "#99F6E4",
      300: "#5EEAD4",
      400: "#2DD4BF",
      500: "#14B8A6",
      600: "#0F766E",
      700: "#115E59",
      800: "#134E4A",
      900: "#042F2E",
    },
    semantic: {
      successMain: "#16A34A",
      successLight: "#DCFCE7",
      warningMain: "#F97316",
      warningLight: "#FFEDD5",
      errorMain: "#DC2626",
      errorLight: "#FEE2E2",
      infoMain: "#0284C7",
      infoLight: "#E0F2FE",
    },
  },
  dark: darkTokens,
};

const getDesignTokens = (mode) => {
  const isDark = mode === "dark";
  const paletteTokens = isDark ? tokens.dark : tokens.light;
  const semantic = tokens.light.semantic;

  return {
    palette: {
      mode,
      common: {
        white: "#FFFFFF",
        black: "#020617",
      },
      primary: {
        ...paletteTokens.primary,
        main: isDark ? darkTokens.primary[500] : "#2563EB",
        dark: isDark ? darkTokens.primary[700] : "#1D4ED8",
        light: isDark ? darkTokens.primary[300] : "#DBEAFE",
        contrastText: "#FFFFFF",
      },
      secondary: {
        ...paletteTokens.secondary,
        main: isDark ? darkTokens.secondary[500] : "#0F766E",
        light: isDark ? darkTokens.secondary[300] : "#CCFBF1",
        dark: isDark ? darkTokens.secondary[700] : "#115E59",
        contrastText: isDark ? "#042F2E" : "#FFFFFF",
      },
      success: {
        main: semantic.successMain,
        light: semantic.successLight,
        dark: "#15803D",
        contrastText: "#FFFFFF",
      },
      warning: {
        main: semantic.warningMain,
        light: semantic.warningLight,
        dark: "#C2410C",
        contrastText: "#FFFFFF",
      },
      error: {
        main: semantic.errorMain,
        light: semantic.errorLight,
        dark: "#B91C1C",
        contrastText: "#FFFFFF",
      },
      info: {
        main: semantic.infoMain,
        light: semantic.infoLight,
        dark: "#0369A1",
        contrastText: "#FFFFFF",
      },
      grey: paletteTokens.grey,
      text: {
        primary: isDark ? "#F8FAFC" : "#0F172A",
        secondary: isDark ? "#CBD5E1" : "#475569",
        disabled: isDark ? "#64748B" : "#64748B",
      },
      divider: isDark ? "rgba(148, 163, 184, 0.2)" : "#E2E8F0",
      background: {
        default: isDark ? "#0B1220" : "#F8FAFC",
        paper: isDark ? "#111827" : "#FFFFFF",
        alt: isDark ? "#162033" : "#F1F5F9",
      },
      action: {
        hover: isDark ? "rgba(148, 163, 184, 0.1)" : "#F8FAFC",
        selected: isDark ? "rgba(37, 99, 235, 0.18)" : "#EFF6FF",
        focus: isDark ? "rgba(37, 99, 235, 0.2)" : "rgba(37, 99, 235, 0.14)",
        disabledBackground: isDark ? "rgba(30, 41, 59, 0.8)" : "#E2E8F0",
      },
      neutral: {
        ...paletteTokens.grey,
        main: isDark ? darkTokens.grey[400] : "#64748B",
      },
    },
  };
};

export const themeSettings = (mode) => {
  const theme = getDesignTokens(mode);
  const isDark = mode === "dark";

  return {
    ...theme,
    shape: {
      borderRadius: 16,
    },
    typography: {
      fontFamily: ["Inter", "sans-serif"].join(","),
      fontSize: 12,
      h1: { fontFamily: ["Inter", "sans-serif"].join(","), fontSize: 40, fontWeight: 800 },
      h2: { fontFamily: ["Inter", "sans-serif"].join(","), fontSize: 32, fontWeight: 800 },
      h3: { fontFamily: ["Inter", "sans-serif"].join(","), fontSize: 24, fontWeight: 700 },
      h4: { fontFamily: ["Inter", "sans-serif"].join(","), fontSize: 20, fontWeight: 700 },
      h5: { fontFamily: ["Inter", "sans-serif"].join(","), fontSize: 16, fontWeight: 700 },
      h6: { fontFamily: ["Inter", "sans-serif"].join(","), fontSize: 14, fontWeight: 700 },
      button: {
        textTransform: "none",
        fontWeight: 600,
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: isDark ? "#0B1220" : "#F8FAFC",
            color: isDark ? "#F8FAFC" : "#0F172A",
          },
          "::selection": {
            backgroundColor: isDark ? "rgba(96, 165, 250, 0.35)" : "rgba(37, 99, 235, 0.18)",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${isDark ? "rgba(148, 163, 184, 0.12)" : "#E2E8F0"}`,
            boxShadow: isDark
              ? "0 14px 30px rgba(2, 6, 23, 0.28)"
              : "0 10px 30px rgba(15, 23, 42, 0.04)",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            paddingInline: 16,
            boxShadow: "none",
          },
          containedPrimary: {
            boxShadow: isDark ? "none" : "0 8px 20px rgba(37, 99, 235, 0.18)",
          },
          outlined: {
            borderColor: isDark ? "rgba(148, 163, 184, 0.24)" : "#CBD5E1",
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            color: isDark ? "#CBD5E1" : "#475569",
          },
        },
      },
      MuiMenu: {
        defaultProps: {
          transformOrigin: { vertical: "top", horizontal: "right" },
          anchorOrigin: { vertical: "bottom", horizontal: "right" },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            margin: "4px 8px",
            minHeight: 42,
            color: isDark ? "#F8FAFC" : "#0F172A",
            "&:hover": {
              backgroundColor: isDark ? "rgba(148, 163, 184, 0.12)" : "#F8FAFC",
            },
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            borderRadius: 18,
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? "#111827" : "#FFFFFF",
            borderRadius: 14,
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: isDark ? "rgba(148, 163, 184, 0.2)" : "#CBD5E1",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: isDark ? "#60A5FA" : "#94A3B8",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "#2563EB",
              borderWidth: 1.5,
            },
          },
          input: {
            color: isDark ? "#F8FAFC" : "#0F172A",
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: isDark ? "#CBD5E1" : "#475569",
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          select: {
            color: isDark ? "#F8FAFC" : "#0F172A",
          },
          icon: {
            color: isDark ? "#CBD5E1" : "#64748B",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 600,
          },
          filledDefault: {
            backgroundColor: isDark ? "#1E293B" : "#F1F5F9",
            color: isDark ? "#F8FAFC" : "#334155",
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            borderBottom: `1px solid ${isDark ? "rgba(148, 163, 184, 0.16)" : "#E2E8F0"}`,
            color: isDark ? "#F8FAFC" : "#0F172A",
          },
          head: {
            backgroundColor: isDark ? "#162033" : "#F8FAFC",
            color: isDark ? "#CBD5E1" : "#475569",
            fontWeight: 700,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
            color: isDark ? "#F8FAFC" : "#0F172A",
            border: `1px solid ${isDark ? "rgba(148, 163, 184, 0.16)" : "#E2E8F0"}`,
            boxShadow: isDark
              ? "0 12px 24px rgba(2, 6, 23, 0.32)"
              : "0 12px 24px rgba(15, 23, 42, 0.08)",
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            backgroundColor: "#2563EB",
            height: 3,
            borderRadius: 999,
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            color: isDark ? "#CBD5E1" : "#475569",
            "&.Mui-selected": {
              color: isDark ? "#FFFFFF" : "#0F172A",
            },
          },
        },
      },
      MuiDataGrid: {
        styleOverrides: {
          root: {
            border: 0,
            color: isDark ? "#F8FAFC" : "#0F172A",
            backgroundColor: isDark ? "#111827" : "#FFFFFF",
          },
          columnHeaders: {
            backgroundColor: isDark ? "#162033" : "#F8FAFC",
            borderBottom: `1px solid ${isDark ? "rgba(148, 163, 184, 0.16)" : "#E2E8F0"}`,
            color: isDark ? "#CBD5E1" : "#475569",
          },
          cell: {
            borderBottom: `1px solid ${isDark ? "rgba(148, 163, 184, 0.12)" : "#E2E8F0"}`,
          },
          footerContainer: {
            borderTop: `1px solid ${isDark ? "rgba(148, 163, 184, 0.16)" : "#E2E8F0"}`,
            backgroundColor: isDark ? "#111827" : "#FFFFFF",
          },
          row: {
            "&:hover": {
              backgroundColor: isDark ? "rgba(148, 163, 184, 0.08)" : "#F8FAFC",
            },
          },
          toolbarContainer: {
            padding: 12,
          },
        },
      },
    },
  };
};
