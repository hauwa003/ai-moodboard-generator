export interface PaletteColor {
  hex: string;
  role: string;
}

export interface Typography {
  heading: string;
  body: string;
  mono?: string;
}

export interface Inspiration {
  url?: string;
  category: string;
  alt: string;
}

export interface Moodboard {
  id: string;
  imageUrl: string;
  styleDescription: string;
  palette: PaletteColor[];
  typography: Typography;
  inspirations: Inspiration[];
}
