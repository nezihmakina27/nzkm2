export type ThemeKey = 
  | "paper"
  | "gece" 
  | "orman" 
  | "tas" 
  | "kum" 
  | "brutal" 
  | "editorial" 
  | "soft"
  | "salon"
  | "modern"
  | "classic"
  | "minimal"
  | "luxury"
  | "cozy"
  | "elegant"
  | "fresh"
  | "warm"
  | "cool"
  | "vintage"
  | "royal";

type ThemeVars = Record<string, string>;

type ThemeDef = {
  label: string;
  desc: string;
  vars: ThemeVars;
  /** Tema seçilince birlikte uygulanan ayar önerileri (tek tek değiştirilebilir). */
  defaults?: Record<string, string>;
  /** Temaya özel ek CSS (şekil, çerçeve, tipografi). */
  ui?: string;
};

export const THEMES: Record<ThemeKey, ThemeDef> = {
  paper: {
    label: "Modern Minimal",
    desc: "Temiz, ferah ve kurumsal. Açık zemin, net tipografi, sade kartlar.",
    defaults: { fontFamily: "plex", uiHeadingFont: "", uiButtonStyle: "solid" },
    vars: {
      "--bg": "#FFFFFF", "--bg-alt": "#FFFFFF", "--surface": "#FFFFFF", "--surface-2": "#FFFFFF",
      "--ink": "#181918", "--ink-2": "#4B4E4A", "--ink-3": "#666A64",
      "--line": "rgba(24,25,24,0.10)", "--line-strong": "rgba(24,25,24,0.22)",
      "--accent": "#1E5B47", "--accent-hover": "#184A3A", "--accent-pale": "#E7EFEB",
      "--brass": "#A97A28", "--brass-pale": "#F5F0E3",
      "--radius-sm": "4px", "--radius": "8px", "--radius-lg": "12px", "--btn-radius": "4px",
      "--border-w": "1px", "--card-shadow": "0 1px 2px rgba(24,25,24,0.04), 0 6px 16px rgba(24,25,24,0.03)",
      "--heading-transform": "none", "--heading-tracking": "-0.025em", "--heading-weight": "600", "--heading-style": "normal",
    },
  },
  gece: {
    label: "Premium Dark",
    desc: "Koyu arayüz, modern kartlar ve profesyonel kontrast.",
    defaults: { fontFamily: "plex", uiHeadingFont: "", uiButtonStyle: "solid" },
    vars: {
      "--bg": "#141514", "--bg-alt": "#1B1C1B", "--surface": "#1F201F", "--surface-2": "#242523",
      "--ink": "#F1F0EC", "--ink-2": "#C3C5BF", "--ink-3": "#93968F",
      "--line": "rgba(241,240,236,0.14)", "--line-strong": "rgba(241,240,236,0.28)",
      "--accent": "#6FB592", "--accent-hover": "#85C7A5", "--accent-pale": "rgba(111,181,146,0.14)",
      "--brass": "#D7B06A", "--brass-pale": "rgba(215,176,106,0.12)",
      "--radius-sm": "8px", "--radius": "12px", "--radius-lg": "18px", "--btn-radius": "8px",
      "--border-w": "1px", "--card-shadow": "0 10px 30px rgba(0,0,0,0.35)",
      "--heading-transform": "none", "--heading-tracking": "-0.03em", "--heading-weight": "600", "--heading-style": "normal",
    },
  },
  orman: {
    label: "Orman",
    desc: "Organik: yeşil tonlu zemin, hap butonlar, yumuşak geçişler",
    defaults: { fontFamily: "humanist", uiHeadingFont: "", uiButtonStyle: "soft" },
    vars: {
      "--bg": "#F2F5F1", "--bg-alt": "#E9EEE7", "--surface": "#FFFFFF", "--surface-2": "#F7FAF6",
      "--ink": "#152018", "--ink-2": "#44514A", "--ink-3": "#5D6A62",
      "--line": "rgba(21,32,24,0.10)", "--line-strong": "rgba(21,32,24,0.22)",
      "--accent": "#256B4C", "--accent-hover": "#1D573D", "--accent-pale": "#E3EFE7",
      "--brass": "#8F7A34", "--brass-pale": "#F2EFE0",
      "--radius-sm": "10px", "--radius": "16px", "--radius-lg": "24px", "--btn-radius": "999px",
      "--border-w": "1px", "--card-shadow": "0 8px 24px rgba(21,32,24,0.07)",
      "--heading-transform": "none", "--heading-tracking": "-0.01em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  tas: {
    label: "Enterprise Pro",
    desc: "ERP/yönetim paneli hissi: keskin, teknik ve ciddi düzen.",
    defaults: { fontFamily: "system", uiHeadingFont: "mono", uiButtonStyle: "sharp" },
    vars: {
      "--bg": "#F3F4F6", "--bg-alt": "#EAECEF", "--surface": "#FFFFFF", "--surface-2": "#F8F9FB",
      "--ink": "#16181C", "--ink-2": "#464B54", "--ink-3": "#616772",
      "--line": "rgba(22,24,28,0.10)", "--line-strong": "rgba(22,24,28,0.22)",
      "--accent": "#1F4E79", "--accent-hover": "#183E60", "--accent-pale": "#E5EDF6",
      "--brass": "#8C6D2F", "--brass-pale": "#F3EEDF",
      "--radius-sm": "0px", "--radius": "2px", "--radius-lg": "4px", "--btn-radius": "0px",
      "--border-w": "1px", "--card-shadow": "none",
      "--heading-transform": "uppercase", "--heading-tracking": "0.04em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  kum: {
    label: "Kum",
    desc: "Sıcak lüks: serif başlıklar, çerçeveli butonlar, mat bej",
    defaults: { fontFamily: "humanist", uiHeadingFont: "serif", uiButtonStyle: "outline" },
    vars: {
      "--bg": "#F7F2E8", "--bg-alt": "#EFE8DA", "--surface": "#FFFDF8", "--surface-2": "#FBF6EC",
      "--ink": "#211C14", "--ink-2": "#544B3C", "--ink-3": "#6F6553",
      "--line": "rgba(33,28,20,0.10)", "--line-strong": "rgba(33,28,20,0.22)",
      "--accent": "#8A5A1B", "--accent-hover": "#6F4814", "--accent-pale": "#F3E7D2",
      "--brass": "#A97A28", "--brass-pale": "#F1E7D0",
      "--radius-sm": "6px", "--radius": "10px", "--radius-lg": "16px", "--btn-radius": "6px",
      "--border-w": "1px", "--card-shadow": "0 6px 20px rgba(33,28,20,0.06)",
      "--heading-transform": "none", "--heading-tracking": "-0.02em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  brutal: {
    label: "Brütal",
    desc: "Kalın çerçeve, blok gölge, keskin köşe, büyük harf başlık",
    defaults: { fontFamily: "system", uiHeadingFont: "system", uiButtonStyle: "sharp" },
    vars: {
      "--bg": "#FFFFFF", "--bg-alt": "#F2F2F2", "--surface": "#FFFFFF", "--surface-2": "#FAFAFA",
      "--ink": "#0A0A0A", "--ink-2": "#2B2B2B", "--ink-3": "#555555",
      "--line": "rgba(10,10,10,0.18)", "--line-strong": "#0A0A0A",
      "--accent": "#D9480F", "--accent-hover": "#B93A05", "--accent-pale": "#FFE8DE",
      "--brass": "#1D4ED8", "--brass-pale": "#E7EDFF",
      "--radius-sm": "0px", "--radius": "0px", "--radius-lg": "0px", "--btn-radius": "0px",
      "--border-w": "2px", "--card-shadow": "4px 4px 0 var(--ink)",
      "--heading-transform": "uppercase", "--heading-tracking": "-0.01em", "--heading-weight": "600", "--heading-style": "normal",
    },
    ui: `.btn-primary, .btn-outline { border: var(--border-w) solid var(--ink); } .chip, .badge { border-color: var(--ink); }`,
  },
  editorial: {
    label: "Editoryal",
    desc: "Dergi hissi: krem zemin, serif başlık, ince çizgi, sıfır köşe",
    defaults: { fontFamily: "humanist", uiHeadingFont: "serif", uiButtonStyle: "outline" },
    vars: {
      "--bg": "#F2EFE8", "--bg-alt": "#EAE6DC", "--surface": "#FBFAF6", "--surface-2": "#F5F2EA",
      "--ink": "#17140F", "--ink-2": "#4A443A", "--ink-3": "#6B6357",
      "--line": "rgba(23,20,15,0.12)", "--line-strong": "rgba(23,20,15,0.28)",
      "--accent": "#234E3F", "--accent-hover": "#193A2E", "--accent-pale": "#E4EBE4",
      "--brass": "#8A6A2F", "--brass-pale": "#EFE7D4",
      "--radius-sm": "0px", "--radius": "2px", "--radius-lg": "4px", "--btn-radius": "0px",
      "--border-w": "1px", "--card-shadow": "none",
      "--heading-transform": "none", "--heading-tracking": "-0.015em", "--heading-weight": "400", "--heading-style": "normal",
    },
    ui: `.hero-title-line { font-style: italic; }`,
  },
  soft: {
    label: "Creative Dashboard",
    desc: "Modern dashboard: yumuşak yüzeyler, canlı ama kontrollü görünüm.",
    defaults: { fontFamily: "humanist", uiHeadingFont: "", uiButtonStyle: "soft" },
    vars: {
      "--bg": "#F4F7F5", "--bg-alt": "#ECF1EE", "--surface": "#FFFFFF", "--surface-2": "#F9FBFA",
      "--ink": "#1E2A26", "--ink-2": "#46554F", "--ink-3": "#5E6E68",
      "--line": "rgba(30,42,38,0.08)", "--line-strong": "rgba(30,42,38,0.18)",
      "--accent": "#3E7C6F", "--accent-hover": "#316459", "--accent-pale": "#E3EFEB",
      "--brass": "#C08A3E", "--brass-pale": "#F7EFE2",
      "--radius-sm": "16px", "--radius": "20px", "--radius-lg": "28px", "--btn-radius": "999px",
      "--border-w": "1px", "--card-shadow": "0 12px 32px rgba(30,42,38,0.08)",
      "--heading-transform": "none", "--heading-tracking": "-0.015em", "--heading-weight": "500", "--heading-style": "normal",
    },
    ui: `.cat-card, .service-card, .product-card, .hero-panel, .empty-state, .order-cta-box, .side-block { border-color: transparent; }`,
  },
  salon: {
    label: "Salon",
    desc: "Salon & beauty parlor tema: yumuşak renkler, konforlu atmosfer, hizmet kartları.",
    defaults: { fontFamily: "humanist", uiHeadingFont: "serif", uiButtonStyle: "soft", uiRadius: "round" },
    vars: {
      "--bg": "#FDF2F8", "--bg-alt": "#FAE8F5", "--surface": "#FFFFFF", "--surface-2": "#F9F0F7",
      "--ink": "#4A2C40", "--ink-2": "#7D5BAA", "--ink-3": "#A878C2",
      "--line": "rgba(74,44,64,0.12)", "--line-strong": "rgba(74,44,64,0.24)",
      "--accent": "#D9439E", "--accent-hover": "#AE3CA9", "--accent-pale": "#F3E8F5",
      "--brass": "#D4AF33", "--brass-pale": "#FDF0C9",
      "--radius-sm": "12px", "--radius": "16px", "--radius-lg": "24px", "--btn-radius": "12px",
      "--border-w": "1px", "--card-shadow": "0 8px 24px rgba(21,14,30,0.10)",
      "--heading-transform": "none", "--heading-tracking": "-0.01em", "--heading-weight": "500", "--heading-style": "normal",
    },
    ui: `.service-card, .treatment-card, .product-card { border-radius: var(--radius); box-shadow: var(--card-shadow); } .hero-title { font-family: var(--font-heading, ui-serif), serif; }`,
  },
  modern: {
    label: "Modern",
    desc: "Clean lines, minimal aesthetic, high contrast.",
    defaults: { fontFamily: "inter", uiHeadingFont: "", uiButtonStyle: "solid", uiRadius: "sharp" },
    vars: {
      "--bg": "#FFFFFF", "--bg-alt": "#F8F9FA", "--surface": "#FFFFFF", "--surface-2": "#F1F3F5",
      "--ink": "#212529", "--ink-2": "#6C757D", "--ink-3": "#ADB5BD",
      "--line": "rgba(33,37,41,0.10)", "--line-strong": "rgba(33,37,41,0.22)",
      "--accent": "#0D6EFD", "--accent-hover": "#0A58CA", "--accent-pale": "#E7F1FF",
      "--brass": "#6C757D", "--brass-pale": "#F8F9FA",
      "--radius-sm": "4px", "--radius": "8px", "--radius-lg": "12px", "--btn-radius": "4px",
      "--border-w": "1px", "--card-shadow": "0 1px 3px rgba(0,0,0,0.05)",
      "--heading-transform": "none", "--heading-tracking": "-0.02em", "--heading-weight": "600", "--heading-style": "normal",
    },
  },
  classic: {
    label: "Classic",
    desc: "Timeless design with traditional color palettes and serif typography.",
    defaults: { fontFamily: "merriweather", uiHeadingFont: "serif", uiButtonStyle: "outline", uiRadius: "round" },
    vars: {
      "--bg": "#FAF3E0", "--bg-alt": "#F0E6D2", "--surface": "#FFFFFF", "--surface-2": "#E5D6C8",
      "--ink": "#5D4037", "--ink-2": "#8D6E63", "--ink-3": "#A78570",
      "--line": "rgba(93,64,55,0.14)", "--line-strong": "rgba(93,64,55,0.28)",
      "--accent": "#7B3C04", "--accent-hover": "#A0522D", "--accent-pale": "#FFF8E7",
      "--brass": "#FFB74D", "--brass-pale": "#FFF3E0",
      "--radius-sm": "6px", "--radius": "10px", "--radius-lg": "16px", "--btn-radius": "6px",
      "--border-w": "1px", "--card-shadow": "0 4px 12px rgba(0,0,0,0.05)",
      "--heading-transform": "none", "--heading-tracking": "-0.01em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  minimal: {
    label: "Minimal",
    desc: "Essential elements, generous spacing, limited palette.",
    defaults: { fontFamily: "system", uiHeadingFont: "", uiButtonStyle: "soft", uiRadius: "pill" },
    vars: {
      "--bg": "#F5F5F5", "--bg-alt": "#EEEEEE", "--surface": "#FFFFFF", "--surface-2": "#E0E0E0",
      "--ink": "#212121", "--ink-2": "#616161", "--ink-3": "#757575",
      "--line": "rgba(33,33,33,0.12)", "--line-strong": "rgba(33,33,33,0.24)",
      "--accent": "#FF5722", "--accent-hover": "#E65100", "--accent-pale": "#FFF8E7",
      "--brass": "#FFC107", "--brass-pale": "#FFFDE7",
      "--radius-sm": "4px", "--radius": "8px", "--radius-lg": "16px", "--btn-radius": "4px",
      "--border-w": "1px", "--card-shadow": "0 2px 4px rgba(0,0,0,0.04)",
      "--heading-transform": "none", "--heading-tracking": "-0.02em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  luxury: {
    label: "Luxury",
    desc: "Premium gold accents, deep colors, sophisticated layout.",
    defaults: { fontFamily: "playfair", uiHeadingFont: "serif", uiButtonStyle: "solid", uiRadius: "round" },
    vars: {
      "--bg": "#1A1A2E", "--bg-alt": "#16162A", "--surface": "#2D2D44", "--surface-2": "#3A3A52",
      "--ink": "#E0E0E0", "--ink-2": "#B0B0B0", "--ink-3": "#808080",
      "--line": "rgba(224,224,224,0.18)", "--line-strong": "rgba(224,224,224,0.30)",
      "--accent": "#FFD700", "--accent-hover": "#FFA500", "--accent-pale": "#2D2D44",
      "--brass": "#B8860B", "--brass-pale": "#3D3D50",
      "--radius-sm": "8px", "--radius": "12px", "--radius-lg": "20px", "--btn-radius": "8px",
      "--border-w": "1px", "--card-shadow": "0 10px 40px rgba(0,0,0,0.30)",
      "--heading-transform": "none", "--heading-tracking": "-0.02em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  cozy: {
    label: "Cozy",
    desc: "Warm tones, inviting atmosphere, homey feel.",
    defaults: { fontFamily: "outfit", uiHeadingFont: "", uiButtonStyle: "soft", uiRadius: "pill" },
    vars: {
      "--bg": "#FFF8F0", "--bg-alt": "#F5E8DC", "--surface": "#FFFFFF", "--surface-2": "#F0E0D0",
      "--ink": "#3D2B1F", "--ink-2": "#6B503B", "--ink-3": "#9A7A6A",
      "--line": "rgba(61,43,31,0.12)", "--line-strong": "rgba(61,43,31,0.24)",
      "--accent": "#E67E22", "--accent-hover": "#D35400", "--accent-pale": "#FAF0E6",
      "--brass": "#D4A574", "--brass-pale": "#FDF6EC",
      "--radius-sm": "8px", "--radius": "12px", "--radius-lg": "20px", "--btn-radius": "8px",
      "--border-w": "1px", "--card-shadow": "0 4px 12px rgba(0,0,0,0.05)",
      "--heading-transform": "none", "--heading-tracking": "-0.01em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  elegant: {
    label: "Elegant",
    desc: "Refined design with subtle patterns and sophisticated color combinations.",
    defaults: { fontFamily: "dm_sans", uiHeadingFont: "serif", uiButtonStyle: "outline", uiRadius: "round" },
    vars: {
      "--bg": "#F0F4F8", "--bg-alt": "#E8F0F5", "--surface": "#FFFFFF", "--surface-2": "#DFE8F0",
      "--ink": "#2C3E50", "--ink-2": "#5D6D7E", "--ink-3": "#8A9BA7",
      "--line": "rgba(44,62,80,0.10)", "--line-strong": "rgba(44,62,80,0.20)",
      "--accent": "#8E44AD", "--accent-hover": "#7D3C98", "--accent-pale": "#F2E9E4",
      "--brass": "#F1C40F", "--brass-pale": "#ECF0F1",
      "--radius-sm": "6px", "--radius": "10px", "--radius-lg": "18px", "--btn-radius": "6px",
      "--border-w": "1px", "--card-shadow": "0 4px 16px rgba(0,0,0,0.08)",
      "--heading-transform": "none", "--heading-tracking": "-0.015em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  fresh: {
    label: "Fresh",
    desc: "Bright, airy, with lots of green and natural tones.",
    defaults: { fontFamily: "outfit", uiHeadingFont: "", uiButtonStyle: "soft", uiRadius: "round" },
    vars: {
      "--bg": "#F0FDF4", "--bg-alt": "#E8F6EF", "--surface": "#FFFFFF", "--surface-2": "#E0F4DE",
      "--ink": "#1B5E20", "--ink-2": "#388E3C", "--ink-3": "#66BB6A",
      "--line": "rgba(27,94,32,0.10)", "--line-strong": "rgba(27,94,32,0.20)",
      "--accent": "#66BB6A", "--accent-hover": "#4CAF50", "--accent-pale": "#E8F5E9",
      "--brass": "#FDD835", "--brass-pale": "#FFF3E0",
      "--radius-sm": "6px", "--radius": "10px", "--radius-lg": "16px", "--btn-radius": "6px",
      "--border-w": "1px", "--card-shadow": "0 2px 8px rgba(0,0,0,0.05)",
      "--heading-transform": "none", "--heading-tracking": "-0.01em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  warm: {
    label: "Warm",
    desc: "Warm orange and red tones for energetic feel.",
    defaults: { fontFamily: "poppins", uiHeadingFont: "", uiButtonStyle: "solid", uiRadius: "sharp" },
    vars: {
      "--bg": "#FFF7E5", "--bg-alt": "#FFF0CC", "--surface": "#FFFFFF", "--surface-2": "#F5E6C0",
      "--ink": "#333333", "--ink-2": "#666666", "--ink-3": "#999999",
      "--line": "rgba(51,51,51,0.12)", "--line-strong": "rgba(51,51,51,0.24)",
      "--accent": "#FF9800", "--accent-hover": "#F57C00", "--accent-pale": "#FFF3E0",
      "--brass": "#FFB74D", "--brass-pale": "#FFF3E0",
      "--radius-sm": "6px", "--radius": "10px", "--radius-lg": "16px", "--btn-radius": "6px",
      "--border-w": "1px", "--card-shadow": "0 4px 12px rgba(0,0,0,0.05)",
      "--heading-transform": "none", "--heading-tracking": "-0.02em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  cool: {
    label: "Cool",
    desc: "Blue and teal tones for calm, professional atmosphere.",
    defaults: { fontFamily: "plus_jakarta", uiHeadingFont: "", uiButtonStyle: "solid", uiRadius: "round" },
    vars: {
      "--bg": "#E8F4FD", "--bg-alt": "#D6EDF7", "--surface": "#FFFFFF", "--surface-2": "#C0E2F0",
      "--ink": "#1E3A5F", "--ink-2": "#3B6B9C", "--ink-3": "#5A9BD5",
      "--line": "rgba(30,58,95,0.10)", "--line-strong": "rgba(30,58,95,0.20)",
      "--accent": "#2A6EBF", "--accent-hover": "#1E55A5", "--accent-pale": "#EBF8FF",
      "--brass": "#F4B400", "--brass-pale": "#FFF8E1",
      "--radius-sm": "6px", "--radius": "10px", "--radius-lg": "16px", "--btn-radius": "6px",
      "--border-w": "1px", "--card-shadow": "0 4px 12px rgba(0,0,0,0.05)",
      "--heading-transform": "none", "--heading-tracking": "-0.01em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  vintage: {
    label: "Vintage",
    desc: "Retro aesthetics with muted colors and distressed textures.",
    defaults: { fontFamily: "montserrat", uiHeadingFont: "mono", uiButtonStyle: "outline", uiRadius: "sharp" },
    vars: {
      "--bg": "#FAF3E0", "--bg-alt": "#F0E6D2", "--surface": "#FFFFFF", "--surface-2": "#E5D6C8",
      "--ink": "#7B5B4A", "--ink-2": "#A07D6A", "--ink-3": "#C5A68A",
      "--line": "rgba(123,91,74,0.14)", "--line-strong": "rgba(123,91,74,0.28)",
      "--accent": "#C9A966", "--accent-hover": "#B89C5A", "--accent-pale": "#F7F0E2",
      "--brass": "#8D6E63", "--brass-pale": "#E8D5C2",
      "--radius-sm": "8px", "--radius": "12px", "--radius-lg": "20px", "--btn-radius": "8px",
      "--border-w": "1px", "--card-shadow": "0 6px 20px rgba(0,0,0,0.10)",
      "--heading-transform": "uppercase", "--heading-tracking": "0.04em", "--heading-weight": "500", "--heading-style": "normal",
    },
  },
  royal: {
    label: "Royal",
    desc: "Kral ve krallıklıklığe layık lüks tasarım, derin mor ve altın detayları.",
    defaults: { fontFamily: "playfair", uiHeadingFont: "serif", uiButtonStyle: "solid", uiRadius: "round" },
    vars: {
      "--bg": "#2D0F30", "--bg-alt": "#1F0A22", "--surface": "#3D1E4A", "--surface-2": "#4A2A5A",
      "--ink": "#F0E6F0", "--ink-2": "#C0A0C0", "--ink-3": "#A080A0",
      "--line": "rgba(240,230,240,0.18)", "--line-strong": "rgba(240,230,240,0.30)",
      "--accent": "#FFD700", "--accent-hover": "#FFA500", "--accent-pale": "#2D1B40",
      "--brass": "#B8860B", "--brass-pale": "#3D2B10",
      "--radius-sm": "10px", "--radius": "16px", "--radius-lg": "24px", "--btn-radius": "10px",
      "--border-w": "1px", "--card-shadow": "0 8px 32px rgba(0,0,0,0.25)",
      "--heading-transform": "none", "--heading-tracking": "-0.02em", "--heading-weight": "500", "--heading-style": "normal",
    },
    ui: `.hero-title { font-style: italic; } .badge, .chip { background: var(--accent); color: var(--bg); }`,
  },
};

export type FontDef = { label: string; stack: string; google?: string }; // google = family name for Google Fonts

export const FONTS: Record<string, FontDef> = {
  plex: { label: "IBM Plex Sans (varsayılan)", stack: "" },
  system: { label: "Sistem arayüzü", stack: "system-ui, -apple-system, Segoe UI, sans-serif" },
  inter: { label: "Inter", stack: "'Inter', system-ui, sans-serif", google: "Inter" },
  roboto: { label: "Roboto", stack: "'Roboto', system-ui, sans-serif", google: "Roboto" },
  poppins: { label: "Poppins", stack: "'Poppins', system-ui, sans-serif", google: "Poppins" },
  outfit: { label: "Outfit", stack: "'Outfit', system-ui, sans-serif", google: "Outfit" },
  dm_sans: { label: "DM Sans", stack: "'DM Sans', system-ui, sans-serif", google: "DM+Sans" },
  plus_jakarta: { label: "Plus Jakarta Sans", stack: "'Plus Jakarta Sans', system-ui, sans-serif", google: "Plus+Jakarta+Sans" },
  manrope: { label: "Manrope", stack: "'Manrope', system-ui, sans-serif", google: "Manrope" },
  nunito: { label: "Nunito", stack: "'Nunito', system-ui, sans-serif", google: "Nunito" },
  rubik: { label: "Rubik", stack: "'Rubik', system-ui, sans-serif", google: "Rubik" },
  montserrat: { label: "Montserrat", stack: "'Montserrat', system-ui, sans-serif", google: "Montserrat" },
  lato: { label: "Lato", stack: "'Lato', system-ui, sans-serif", google: "Lato" },
  "source-sans": { label: "Source Sans 3", stack: "'Source Sans 3', system-ui, sans-serif", google: "Source+Sans+3" },
  "open-sans": { label: "Open Sans", stack: "'Open Sans', system-ui, sans-serif", google: "Open+Sans" },
  raleway: { label: "Raleway", stack: "'Raleway', system-ui, sans-serif", google: "Raleway" },
  "work-sans": { label: "Work Sans", stack: "'Work Sans', system-ui, sans-serif", google: "Work+Sans" },
  barlow: { label: "Barlow", stack: "'Barlow', system-ui, sans-serif", google: "Barlow" },
  "space-grotesk": { label: "Space Grotesk", stack: "'Space Grotesk', system-ui, sans-serif", google: "Space+Grotesk" },
  sora: { label: "Sora", stack: "'Sora', system-ui, sans-serif", google: "Sora" },
  "playfair": { label: "Playfair Display (serif)", stack: "'Playfair Display', Georgia, serif", google: "Playfair+Display" },
  "cormorant": { label: "Cormorant Garamond (serif)", stack: "'Cormorant Garamond', Georgia, serif", google: "Cormorant+Garamond" },
  "merriweather": { label: "Merriweather (serif)", stack: "'Merriweather', Georgia, serif", google: "Merriweather" },
  "lora": { label: "Lora (serif)", stack: "'Lora', Georgia, serif", google: "Lora" },
  "libre-baskerville": { label: "Libre Baskerville (serif)", stack: "'Libre Baskerville', Georgia, serif", google: "Libre+Baskerville" },
  mono: { label: "Monospace (teknik)", stack: "ui-monospace, Cascadia Mono, Consolas, monospace" },
  "ibm-mono": { label: "IBM Plex Mono", stack: "'IBM Plex Mono', ui-monospace, monospace", google: "IBM+Plex+Mono" },
  "jetbrains": { label: "JetBrains Mono", stack: "'JetBrains Mono', ui-monospace, monospace", google: "JetBrains+Mono" },
  serif: { label: "Serif (sistem)", stack: "Georgia, Times New Roman, serif" },
  humanist: { label: "Humanist (sistem)", stack: "Trebuchet MS, Segoe UI, sans-serif" },
};

export const ACCENT_PRESETS = ["#1E5B47", "#B4552D", "#1F4E79", "#8A2F3B", "#6D4C9F", "#2F6E6B", "#A97A28", "#3B3F45"];

/* ------------------------------------------------------------------ */
/* Sayfalar                                                            */
/* ------------------------------------------------------------------ */

export type PageKey = "home" | "products" | "detail" | "cart" | "tracking" | "support" | "favorites";

export const PAGES: Record<PageKey, { label: string; hint: string }> = {
  home: { label: "Ana sayfa", hint: "/" },
  products: { label: "Ürünler", hint: "/urunler" },
  detail: { label: "Ürün detayı", hint: "/urun/…" },
  cart: { label: "Sepet", hint: "/sepet" },
  tracking: { label: "Sipariş takibi", hint: "/siparis-takip" },
  support: { label: "Destek", hint: "/destek" },
  favorites: { label: "Favoriler", hint: "/favoriler" },
};

export const PAGE_KEYS = Object.keys(PAGES) as PageKey[];

export function pageFromPath(pathname: string): PageKey | null {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/urunler")) return "products";
  if (pathname.startsWith("/urun/")) return "detail";
  if (pathname.startsWith("/sepet")) return "cart";
  if (pathname.startsWith("/siparis-takip")) return "tracking";
  if (pathname.startsWith("/destek")) return "support";
  if (pathname.startsWith("/favoriler")) return "favorites";
  return null;
}

/* ------------------------------------------------------------------ */
/* Buton stilleri                                                      */
/* ------------------------------------------------------------------ */

export type ButtonStyleKey = "solid" | "outline" | "soft" | "sharp";

export const BUTTON_STYLES: Record<ButtonStyleKey, { label: string; desc: string }> = {
  solid: { label: "Dolu", desc: "Vurgu rengiyle dolu buton" },
  outline: { label: "Çerçeveli", desc: "Şeffaf zemin, renkli çerçeve" },
  soft: { label: "Creative Dashboard", desc: "Açık zemin, vurgu renkli yazı" },
  sharp: { label: "Keskin", desc: "Dolu buton, keskin köşe" },
};

export const BUTTON_STYLE_KEYS = Object.keys(BUTTON_STYLES) as ButtonStyleKey[];

/* ------------------------------------------------------------------ */
/* Köşe yuvarlaklığı                                                    */
/* ------------------------------------------------------------------ */

export const RADIUS_OPTIONS: Record<string, string> = {
  sharp: "Keskin",
  soft: "Yumuşak",
  round: "Yuvarlak",
  pill: "Tam yuvarlak",
};

const RADII: Record<string, [string, string, string]> = {
  sharp: ["0px", "0px", "0px"],
  soft: ["6px", "10px", "16px"],
  round: ["10px", "16px", "24px"],
  pill: ["999px", "999px", "999px"],
};

/* ------------------------------------------------------------------ */
/* Düzenlenebilir metinler                                             */
/* ------------------------------------------------------------------ */

export const UI_TEXT_FIELDS = {
  navHome: { group: "Üst menü", label: "Menü · Ana sayfa", def: "Ana sayfa" },
  navProducts: { group: "Üst menü", label: "Menü · Ürünler", def: "Ürünler" },
  navCategories: { group: "Üst menü", label: "Menü · Kategoriler", def: "Kategoriler" },
  navContact: { group: "Üst menü", label: "Menü · İletişim", def: "İletişim" },
  navWhatsapp: { group: "Üst menü", label: "Menü · WhatsApp", def: "WhatsApp sipariş" },

  homeTitle: { group: "Ana sayfa", label: "Başlık · 1. satır", def: "Doğru parça." },
  homeTitleLine: { group: "Ana sayfa", label: "Başlık · 2. satır", def: "Doğru zamanda." },
  homeLead: {
    group: "Ana sayfa",
    label: "Açıklama",
    def: "Shıma Seıkı uyumlu düz örgü modelleriyle üretiminize hız katın. Net çizim, doğru model, güvenilir işçilik.",
  },
  heroSearchPlaceholder: { group: "Ana sayfa", label: "Arama kutusu ipucu", def: "Model adı veya kod ile arayın" },
  heroPrimary: { group: "Ana sayfa", label: "Ana buton", def: "Ürünleri incele" },
  heroSecondary: { group: "Ana sayfa", label: "İkincil buton", def: "WhatsApp ile yaz" },
  homeProductsTitle: { group: "Ana sayfa", label: "Ürün bölümü başlığı", def: "Katalogdan parçalar" },
  homeProductsLead: { group: "Ana sayfa", label: "Ürün bölümü açıklaması · {adet} ürün sayısı olur", def: "{adet} aktif ürün arasından öne çıkanlar ve son eklenenler." },
  homeProcessTitle: { group: "Ana sayfa", label: "Süreç başlığı", def: "Sepeti oluştur, WhatsApp ile gönder" },
  homeProcessLead: { group: "Ana sayfa", label: "Süreç açıklaması", def: "Parçayı seçin, bilgileri girin; hazır mesaj WhatsApp üzerinden iletilir. Sipariş kaydı panelde anında oluşur." },
  process1Title: { group: "Ana sayfa", label: "1. adım başlığı", def: "Parçayı bul" },
  process1Text: { group: "Ana sayfa", label: "1. adım metni", def: "Katalogda arayın, makina modeli ve parça koduyla eşleştirin. Emin değilseniz WhatsApp'tan sorun." },
  process2Title: { group: "Ana sayfa", label: "2. adım başlığı", def: "Sepeti hazırla" },
  process2Text: { group: "Ana sayfa", label: "2. adım metni", def: "Adet seçin, sepete ekleyin; ad ve teslimat notunu girin. Toplam tutar anında görünür." },
  process3Title: { group: "Ana sayfa", label: "3. adım başlığı", def: "Mesajı gönder" },
  process3Text: { group: "Ana sayfa", label: "3. adım metni", def: "WhatsApp mesajı hazır gelir; gönderin. Sipariş numaranızla takip edin." },
  homeCtaTitle: { group: "Ana sayfa", label: "Alt bant başlığı", def: "Parça sor, stok doğrula, sipariş ver." },
  homeCtaText: { group: "Ana sayfa", label: "Alt bant açıklaması", def: "Model detayınızı mesajla iletin, hızlıca dönüş yapalım." },
  homeCtaButton: { group: "Ana sayfa", label: "Alt bant butonu", def: "WhatsApp'tan sipariş ver" },

  productsTitle: { group: "Ürünler", label: "Sayfa başlığı", def: "Makina parçaları" },
  productsLead: { group: "Ürünler", label: "Sayfa açıklaması", def: "Model adı veya kod ile arayın, kategoriye göre filtreleyin." },

  detailAdd: { group: "Ürün detayı", label: "Sepete ekle butonu", def: "Sepete ekle" },
  detailAdded: { group: "Ürün detayı", label: "Eklendikten sonraki buton", def: "Sepete eklendi" },
  detailFav: { group: "Ürün detayı", label: "Favori butonu", def: "Favorile" },
  detailFavActive: { group: "Ürün detayı", label: "Favorideyken buton", def: "Favoride" },
  detailWa: { group: "Ürün detayı", label: "WhatsApp bağlantısı", def: "Bu ürün için WhatsApp'tan yaz" },

  cartTitle: { group: "Sepet", label: "Sayfa başlığı", def: "Siparişinizi hazırlayın" },
  cartLead: { group: "Sepet", label: "Sayfa açıklaması", def: "Ürünleri kontrol edin, bilgilerinizi girin ve WhatsApp ile gönderin." },
  cartSubmit: { group: "Sepet", label: "Sipariş butonu", def: "WhatsApp ile sipariş ver" },

  supportTitle: { group: "Destek", label: "Sayfa başlığı", def: "Size nasıl yardımcı olabiliriz?" },
  supportLead: { group: "Destek", label: "Sayfa açıklaması", def: "Parça uyumu, sipariş durumu veya teknik soru. Talep bırakın, ekibimiz dönsün." },
  supportSubmit: { group: "Destek", label: "Gönder butonu", def: "Talebi gönder" },

  trackTitle: { group: "Sipariş takibi", label: "Sayfa başlığı", def: "Siparişinizi takip edin" },
  trackLead: { group: "Sipariş takibi", label: "Sayfa açıklaması", def: "Sipariş numaranız ve telefonunuzla durumu kontrol edin. Bilgiler yalnızca size gösterilir." },
  trackButton: { group: "Sipariş takibi", label: "Sorgu butonu", def: "Siparişimi bul" },

  favTitle: { group: "Favoriler", label: "Sayfa başlığı", def: "Beğendiğiniz parçalar" },
  favLead: { group: "Favoriler", label: "Sayfa açıklaması", def: "Favorilediğiniz ürünleri burada saklayın, sonra sepete ekleyin." },
} as const;

export type UiTextKey = keyof typeof UI_TEXT_FIELDS;

/* ------------------------------------------------------------------ */
/* Hazır arayüz şablonları                                             */
/* ------------------------------------------------------------------ */

const PRESET_BASE = { accentColor: "", uiColors: "{}", uiRadius: "" };

export const UI_PRESETS: Record<string, { label: string; desc: string; patch: Record<string, string> }> = {
  minimal: { label: "Modern Minimal", desc: "Temiz, ferah, kurumsal. Açık zemin ve net tipografi.", patch: { ...PRESET_BASE, theme: "paper", fontFamily: "plex", uiHeadingFont: "", uiButtonStyle: "solid", uiRadius: "soft" } },
  dark: { label: "Premium Dark", desc: "Koyu arayüz, modern kartlar, profesyonel kontrast.", patch: { ...PRESET_BASE, theme: "gece", fontFamily: "plex", uiHeadingFont: "", uiButtonStyle: "solid", uiRadius: "round" } },
  enterprise: { label: "Enterprise Pro", desc: "ERP hissi: keskin düzen, teknik tipografi, net sınırlar.", patch: { ...PRESET_BASE, theme: "tas", fontFamily: "system", uiHeadingFont: "mono", uiButtonStyle: "sharp", uiRadius: "sharp" } },
  creative: { label: "Creative Dashboard", desc: "Modern dashboard: yumuşak yüzeyler, canlı vurgu, rahat okuma.", patch: { ...PRESET_BASE, theme: "soft", fontFamily: "humanist", uiHeadingFont: "plex", uiButtonStyle: "soft", uiRadius: "pill" } },
};

/* ------------------------------------------------------------------ */
/* Yardımcılar                                                         */
/* ------------------------------------------------------------------ */

export function parseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const value = JSON.parse(raw);
    return (value ?? fallback) as T;
  } catch {
    return fallback;
  }
}

export type UiColors = { bg?: string; surface?: string; ink?: string; accent?: string; button?: string; price?: string; detailFx?: string };

const HEX = /^#[0-9a-fA-F]{6}$/;

function isHex(v: string | undefined | null): v is string {
  return !!v && HEX.test(v);
}

function rgb(hex: string) {
  return {
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  };
}

function toHex(r: number, g: number, b: number) {
  const p = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  return `#${p(r)}${p(g)}${p(b)}`;
}

/** a -> b karışımı; weight = b'nin ağırlığı (0..1). */
function mix(a: string, b: string, weight: number) {
  const x = rgb(a);
  const y = rgb(b);
  return toHex(x.r * (1 - weight) + y.r * weight, x.g * (1 - weight) + y.g * weight, x.b * (1 - weight) + y.b * weight);
}

function alpha(hex: string, a: number) {
  const { r, g, b } = rgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function isLight(hex: string) {
  const { r, g, b } = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
}

/* ------------------------------------------------------------------ */
/* Tema çözümleme                                                      */
/* ------------------------------------------------------------------ */

export function themeForPage(s: Record<string, string>, page?: PageKey | null): ThemeKey {
  const pageThemes = s.pageThemeEnabled === "0" ? {} : parseJson<Record<string, string>>(s.pageTheme, {});
  const key = ((page && pageThemes[page]) || s.theme || "paper") as ThemeKey;
  return THEMES[key] ? key : "paper";
}

export function storeVars(s: Record<string, string>, page?: PageKey | null): Record<string, string> {
  const themeKey = themeForPage(s, page);
  const base = THEMES[themeKey].vars;
  const vars: Record<string, string> = { ...base };
  const colors = parseJson<UiColors>(s.uiColors, {});

  const bg = isHex(colors.bg) ? colors.bg : base["--bg"];
  const surface = isHex(colors.surface) ? colors.surface : base["--surface"];
  const ink = isHex(colors.ink) ? colors.ink : base["--ink"];

  if (isHex(colors.bg)) {
    vars["--bg"] = bg;
    vars["--bg-alt"] = mix(bg, ink, 0.045);
  }
  if (isHex(colors.surface)) {
    vars["--surface"] = surface;
    vars["--surface-2"] = mix(surface, bg, 0.35);
  }
  if (isHex(colors.ink)) {
    vars["--ink"] = ink;
    vars["--ink-2"] = mix(ink, bg, 0.35);
    vars["--ink-3"] = mix(ink, bg, 0.55);
    vars["--line"] = alpha(ink, 0.1);
    vars["--line-strong"] = alpha(ink, 0.22);
  }

  const accent = isHex(colors.accent) ? colors.accent : isHex(s.accentColor) ? s.accentColor : "";
  if (accent) {
    vars["--accent"] = accent;
    vars["--accent-hover"] = mix(accent, "#000000", 0.18);
    vars["--accent-pale"] = mix(accent, surface, 0.88);
    vars["--accent-text"] = mix(accent, ink, 0.45);
    vars["--btn-ink"] = isLight(accent) ? "#111111" : "#FFFFFF";
  }

  if (isHex(colors.button)) {
    vars["--btn-bg"] = colors.button;
    vars["--btn-bg-hover"] = mix(colors.button, "#000000", 0.16);
    vars["--btn-ink"] = isLight(colors.button) ? "#111111" : "#FFFFFF";
  }

  if (isHex(colors.price)) {
    vars["--price-color"] = colors.price;
  }

  if (isHex(colors.detailFx)) {
    vars["--detail-fx-color"] = colors.detailFx;
  }

  const radii = RADII[s.uiRadius || ""];
  if (radii) {
    vars["--radius-sm"] = radii[0];
    vars["--radius"] = radii[1];
    vars["--radius-lg"] = radii[2];
    vars["--btn-radius"] = radii[0];
  }

  const bodyStack = resolveFontStack(s.fontFamily || "plex", s.fontCustomBody);
  if (bodyStack) vars["--font-sans"] = bodyStack;

  const headingStack = resolveFontStack(s.uiHeadingFont || "", s.fontCustomHeading);
  if (headingStack) vars["--font-heading"] = headingStack;

  return vars;
}

export function buttonStyleFor(s: Record<string, string>, page?: PageKey | null): ButtonStyleKey {
  const pageStyles = parseJson<Record<string, string>>(s.pageButtonStyle, {});
  const value = (page && pageStyles[page]) || s.uiButtonStyle || "solid";
  return (BUTTON_STYLE_KEYS.includes(value as ButtonStyleKey) ? value : "solid") as ButtonStyleKey;
}

function buttonCss(style: ButtonStyleKey): string {
  const btn = "var(--btn-bg, var(--accent))";
  const hover = "var(--btn-bg-hover, var(--accent-hover))";
  const ink = "var(--btn-ink, #fff)";
  switch (style) {
    case "outline":
      return `.btn-primary { background: transparent; color: var(--accent-text, var(--accent)); border-color: var(--accent-text, var(--accent)); } .btn-primary:hover { background: var(--accent-pale); color: var(--accent-hover); }`;
    case "soft":
      return `.btn-primary { background: var(--accent-pale); color: ${btn}; border-color: transparent; } .btn-primary:hover { background: color-mix(in srgb, ${btn} 22%, var(--surface)); }`;
    case "sharp":
      return `.btn { border-radius: 0; } .btn-primary { background: ${btn}; color: ${ink}; border-color: transparent; } .btn-primary:hover { background: ${hover}; }`;
    default:
      return `.btn-primary { background: ${btn}; color: ${ink}; border-color: transparent; } .btn-primary:hover { background: ${hover}; }`;
  }
}

/** Temadan bağımsız kişilik kuralları: token'ları gerçek bileşenlere bağlar. */
const PERSONALITY_CSS = `
.btn { border-radius: var(--btn-radius, var(--radius-sm)); }
.product-card, .cat-card, .service-card, .hero-panel, .empty-state, .order-cta-box, .side-block { box-shadow: var(--card-shadow, none); border-width: var(--border-w, 1px); }
.badge, .chip { border-width: var(--border-w, 1px); }
.site-header { background: color-mix(in srgb, var(--bg) 92%, transparent); }
.ad-strip { background: var(--ink); color: var(--bg); }
.section-title, .hero-title { letter-spacing: var(--heading-tracking, -0.02em); text-transform: var(--heading-transform, none); font-weight: var(--heading-weight, 600); font-style: var(--heading-style, normal); }
h1, h2, h3, .section-title, .hero-title { font-family: var(--font-heading, var(--font-sans)), sans-serif; }
`;

export function buildThemeCss(s: Record<string, string>, page?: PageKey | null): string {
  const themeKey = themeForPage(s, page);
  const vars = storeVars(s, page);
  const lines = Object.entries(vars).map(([k, v]) => `${k}: ${v};`);
  return [
    `:root { ${lines.join(" ")} }`,
    PERSONALITY_CSS,
    THEMES[themeKey].ui || "",
    buttonCss(buttonStyleFor(s, page)),
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Metinler                                                            */
/* ------------------------------------------------------------------ */

export function uiTexts(s: Record<string, string>): Record<UiTextKey, string> {
  const stored = parseJson<Partial<Record<UiTextKey, string>>>(s.uiTexts, {});
  const out = {} as Record<UiTextKey, string>;
  for (const key of Object.keys(UI_TEXT_FIELDS) as UiTextKey[]) {
    out[key] = (stored[key] ?? "").trim() || UI_TEXT_FIELDS[key].def;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Geri uyumluluk                                                      */
/* ------------------------------------------------------------------ */

export function themeVars(theme: string | undefined, accent: string | undefined, font: string | undefined): Record<string, string> {
  return storeVars({ theme: theme || "paper", accentColor: accent || "", fontFamily: font || "plex" });
}



export const GOOGLE_FONT_LIST = ["ABeeZee","Abel","Abril Fatface","Acme","Alegreya","Alegreya Sans","Aleo","Alfa Slab One","Amatic SC","Anton","Archivo","Archivo Black","Archivo Narrow","Arimo","Arvo","Asap","Asap Condensed","Assistant","Barlow","Barlow Condensed","Barlow Semi Condensed","Bebas Neue","Bitter","Bodoni Moda","Bree Serif","Cabin","Cairo","Cantarell","Cardo","Catamaran","Caveat","Chakra Petch","Cinzel","Comfortaa","Cormorant Garamond","Courgette","Crete Round","Crimson Pro","Crimson Text","Cuprum","DM Sans","DM Serif Display","DM Serif Text","Dancing Script","Didact Gothic","Domine","Dosis","EB Garamond","Eczar","Exo 2","Figtree","Fira Sans","Fira Sans Condensed","Fjalla One","Francois One","Frank Ruhl Libre","Fraunces","Gelasio","Gloria Hallelujah","Great Vibes","Heebo","Hind","Hind Madurai","Hind Siliguri","IBM Plex Mono","IBM Plex Sans","IBM Plex Serif","Inconsolata","Indie Flower","Inter","Inter Tight","Josefin Sans","Josefin Slab","Jost","Kalam","Kanit","Karla","Kaushan Script","Khand","Lato","League Spartan","Lexend","Libre Baskerville","Libre Franklin","Lilita One","Lobster","Lobster Two","Lora","M PLUS Rounded 1c","Mada","Manrope","Marcellus","Maven Pro","Merriweather","Merriweather Sans","Montserrat","Montserrat Alternates","Mukta","Mulish","Nanum Gothic","Noto Color Emoji","Noto Kufi Arabic","Noto Sans","Noto Sans Arabic","Noto Sans JP","Noto Sans KR","Noto Sans SC","Noto Sans TC","Noto Serif","Noto Serif JP","Nunito","Nunito Sans","Old Standard TT","Open Sans","Orbitron","Oswald","Outfit","Overpass","Oxygen","PT Sans","PT Sans Caption","PT Sans Narrow","PT Serif","Pacifico","Passion One","Pathway Gothic One","Patua One","Paytone One","Permanent Marker","Philosopher","Play","Playfair Display","Plus Jakarta Sans","Poppins","Prata","Prompt","Public Sans","Quattrocento","Quattrocento Sans","Questrial","Quicksand","Rajdhani","Raleway","Red Hat Display","Red Hat Text","Righteous","Roboto","Roboto Condensed","Roboto Flex","Roboto Mono","Roboto Serif","Roboto Slab","Rokkitt","Rowdies","Rubik","Rubik Mono One","Ruda","Russo One","Saira","Saira Condensed","Sarabun","Satisfy","Secular One","Shadows Into Light","Signika","Signika Negative","Slabo 27px","Sora","Source Code Pro","Source Sans 3","Source Serif 4","Space Grotesk","Space Mono","Spectral","Syne","Tajawal","Teko","Tenor Sans","Tinos","Titillium Web","Ubuntu","Ubuntu Condensed","Ubuntu Mono","Urbanist","Varela Round","Vollkorn","Work Sans","Yanone Kaffeesatz","Yellowtail","Yeseva One","Zeyada","Zilla Slab"];
export function googleFontHref(s: Record<string, string>): string {
  const families = new Set<string>();
  const add = (key?: string) => {
    if (!key) return;
    if (key.startsWith("gfont:")) {
      const name = key.slice(6).trim();
      if (name) families.add(name.replace(/\s+/g, "+"));
      return;
    }
    const f = FONTS[key];
    if (f?.google) families.add(f.google);
  };
  add(s.fontFamily);
  add(s.uiHeadingFont);
  add(s.fontCustomBody);
  add(s.fontCustomHeading);
  // also parse direct names
  for (const k of ["fontCustomBody","fontCustomHeading","productStripFontFamily"]) {
    const v = (s[k] || "").trim();
    if (v) families.add(v.replace(/\s+/g, "+"));
  }
  if (families.size === 0) return "";
  const fam = Array.from(families).map((f) => "family=" + f + ":wght@400;500;600;700").join("&");
  return "https://fonts.googleapis.com/css2?" + fam + "&display=swap";
}

export function resolveFontStack(key: string | undefined, customName?: string): string {
  const custom = (customName || "").trim();
  if (custom) return "'" + custom.replace(/'/g, "") + "', system-ui, sans-serif";
  if (!key) return "";
  if (key.startsWith("gfont:")) {
    const name = key.slice(6).trim();
    return name ? "'" + name.replace(/'/g, "") + "', system-ui, sans-serif" : "";
  }
  return FONTS[key]?.stack || "";
}


export type HeroSlideDef = {
  eyebrow?: string;
  title: string;
  text?: string;
  href?: string;
  button?: string;
  image?: string;
  imageAlt?: string;
};

export type WorkBrandDef = {
  name: string;
  main?: string;
  sub?: string;
  icon?: string;
  image?: string;
  href?: string;
  bg?: string;
  imgWidth?: string | number;
  imgHeight?: string | number;
  imgScale?: string | number;
  imgShiftX?: string | number;
  imgShiftY?: string | number;
  imgColor?: string;
};

export const DEFAULT_HERO_SLIDES: HeroSlideDef[] = [
  { eyebrow: "ENDÜSTRİYEL TEDARİK", title: "Shıma Seıkı Yedek Parçaları", text: "Orijinal uyumlu parçalar, hızlı tedarik.", href: "/urunler", button: "İncele →", image: "", imageAlt: "" },
  { eyebrow: "GÜVENİLİR TEDARİK", title: "Makina Parçalarında Tek Adres", text: "Stoktan teslim, uzman destek.", href: "/urunler", button: "Ürünleri Gör", image: "", imageAlt: "" },
];

export const DEFAULT_WORK_BRANDS: WorkBrandDef[] = [
  { name: "Shıma Seıkı", sub: "Yedek parça", icon: "sparkles", image: "", href: "" },
  { name: "Groz", sub: "Endüstriyel", icon: "shield", image: "", href: "" },
  { name: "Kern", sub: "Makina", icon: "cog", image: "", href: "" },
  { name: "Sugiura", sub: "Parça", icon: "wrench", image: "", href: "" },
  { name: "Miller", sub: "Çözüm", icon: "award", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
  { name: "", sub: "", icon: "sparkles", image: "", href: "" },
];

export const DEFAULT_BRANDS_YEDEK_IMAGES: string[] = [
  "/uploads/1797599990297-gemini_generated_image_5e2cc923cf3c5574.webp",
  "/uploads/1797600873975-gemini_generated_image_dba9fb47d16df94d.webp",
  "/uploads/1797601713459-gemini_generated_image_7e2a8aeb4e8ec909.webp",
  "/uploads/1797602539850-gemini_generated_image_1e56ddac358dbf91.webp",
  "/uploads/1797604531116-gemini_generated_image_4b6e17b2338b7db1.webp",
  "/uploads/1797604640942-gemini_generated_image_2498b6815f0658bb.webp",
  "/uploads/1797604867423-gemini_generated_image_849f1ff6ba85e4cb.webp",
  "/uploads/1797605080557-gemini_generated_image_b967a02ab247a1c2.webp",
  "/uploads/1797605819237-gemini_generated_image_3a3b6f7cd05af967.webp",
  "/uploads/1797606559873-gemini_generated_image_4e7234e9ff449ddb.webp",
  "/uploads/1797606832805-gemini_generated_image_95d99eba09a8e50b.webp",
  "/uploads/1797607315710-gemini_generated_image_c070b147b9c9635e.webp",
  "/uploads/1797608082841-gemini_generated_image_c24983c137587204.webp",
  "/uploads/1797608374385-gemini_generated_image_c0031f0cda18d019.webp",
  "/uploads/1797851852893-71ed49f23e6a6b56.webp",
  "/uploads/1797853668076-ba37fdba5081ca11.webp",
  "/uploads/Gemini_Generated_Image_a4a1ca072061361a.png",
  "/uploads/Gemini_Generated_Image_bd75414fd546f3a9 (1).png",
];

export const DEFAULT_CARGO_BRANDS: WorkBrandDef[] = [
  { name: "Aras Kargo", sub: "", icon: "truck", image: "", href: "" },
  { name: "Yurtiçi Kargo", sub: "", icon: "truck", image: "", href: "" },
  { name: "MNG Kargo", sub: "", icon: "truck", image: "", href: "" },
  { name: "PTT Kargo", sub: "", icon: "truck", image: "", href: "" },
  { name: "Sürat Kargo", sub: "", icon: "truck", image: "", href: "" },
  { name: "DHL", sub: "", icon: "truck", image: "", href: "" },
];

