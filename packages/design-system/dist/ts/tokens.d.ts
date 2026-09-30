// Airdata Token Types
export declare const primitiveTokens: Record<string, { $value: string; $type: string; $description?: string }>;
export declare const semanticTokens: Record<string, { $value: string; $type: string; $description?: string }>;
export declare const componentTokens: Record<string, { $value: string; $type: string; $description?: string }>;
export declare const breakpoints: {
  readonly md: '768px';
  readonly lg: '1024px';
};
export declare const mediaQueries: {
  readonly md: '(min-width: 48em)';
  readonly lg: '(min-width: 64em)';
};
export declare const motionDurations: {
  readonly none: '0ms';
  readonly fast: '100ms';
  readonly standard: '200ms';
  readonly slow: '300ms';
};
export declare const motionEasings: {
  readonly standard: 'cubic-bezier(0.4, 0, 0.2, 1)';
  readonly enter: 'cubic-bezier(0, 0, 0.2, 1)';
  readonly exit: 'cubic-bezier(0.4, 0, 1, 1)';
};
export declare type BreakpointTier = keyof typeof breakpoints;
export declare type MotionDurationTier = keyof typeof motionDurations;
export declare type MotionEasingTier = keyof typeof motionEasings;
export declare type ThemeName = 'core' | 'airdata' | 'product-a' | 'product-b';
export declare type ColorScheme = 'light' | 'dark' | 'system';
export declare interface ThemeBrandContract {
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primarySubtle: string;
  primaryBorder: string;
  onPrimary: string;
  focus: string;
}
export declare interface ThemeTypographyContract {
  familySans: string;
  familyMono: string;
}
export declare interface ThemeRadiusContract {
  none: string;
  sm: string;
  md: string;
  lg: string;
  full: string;
}
export declare interface ThemeElevationContract {
  none: string;
  low: string;
  medium: string;
  high: string;
}
export declare interface ThemeContract {
  brand: ThemeBrandContract;
  typography: ThemeTypographyContract;
  radius: ThemeRadiusContract;
  elevation: ThemeElevationContract;
}
export declare const themeNames: ThemeName[];
