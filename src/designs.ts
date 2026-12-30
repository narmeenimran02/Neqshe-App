// Each design is a full-wrap picture plus, optionally, a place for the name.
export const NAME_FONTS = {
  Script: require('../assets/fonts/Pacifico_400Regular.ttf'),
  Modern: require('../assets/fonts/Poppins_600SemiBold.ttf'),
  Classic: require('../assets/fonts/PlayfairDisplay_700Bold.ttf'),
  Handwritten: require('../assets/fonts/Caveat_700Bold.ttf'),
  Flowing: require('../assets/fonts/DancingScript_400Regular.ttf'),
  Chunky: require('../assets/fonts/LuckiestGuy_400Regular.ttf'),
  Slab: require('../assets/fonts/ZillaSlab_700Bold.ttf'),
  Light: require('../assets/fonts/Poppins_300Light.ttf'),
  Elegant: require('../assets/fonts/GreatVibes_400Regular.ttf'),
  Dainty: require('../assets/fonts/Sacramento_400Regular.ttf'),
  Retro: require('../assets/fonts/Lobster_400Regular.ttf'),
  Tall: require('../assets/fonts/BebasNeue_400Regular.ttf'),
  Royal: require('../assets/fonts/Cinzel_700Bold.ttf'),
};
export type FontKey = keyof typeof NAME_FONTS;

/** x, y: centre of the name (0 to 1). length, height: largest size, as a share of the artwork's width. */
export type NameSlot = {
  sample: string; x: number; y: number; length: number; height: number;
  color: string; font: FontKey; sideways?: boolean; capitals?: boolean;
  /** Extra room between letters, as a share of the font size. */
  spacing?: number;
};
export type Design = { id: string; title: string; art: number; name?: NameSlot };

export const DESIGNS: Design[] = [
  { id: 'adam-01', title: 'Adventure awaits', art: require('../assets/designs/adam-01.jpg') },
  { id: 'pauline', title: 'Bloom with confidence', art: require('../assets/designs/pauline.jpg') },
  { id: 'khirred', title: 'Golden Forest “Remember That”', art: require('../assets/designs/khirred.jpg') },
  { id: 'alice-kindness', title: 'Kindness Heart Vine', art: require('../assets/designs/alice-kindness.jpg') },
  { id: 'luke', title: 'Dynamic Football Player', art: require('../assets/designs/luke.jpg') },
  { id: 'beautiful-soul', title: 'Beautiful Soul Tartan Plaid', art: require('../assets/designs/beautiful-soul.jpg') },
  { id: 'great-things', title: 'Sage and Sunshine Motivational', art: require('../assets/designs/great-things.jpg') },
  { id: 'not-perfect', title: 'Sweetheart Diamond', art: require('../assets/designs/not-perfect.jpg') },
  { id: 'teaching', title: 'Heart Confetti', art: require('../assets/designs/teaching.jpg') },
  { id: 'stronger-storm', title: 'Purple Fierce & Graceful', art: require('../assets/designs/stronger-storm.jpg') },
  { id: 'christine', title: 'Pastel Heart Teacher', art: require('../assets/designs/christine.jpg') },
  { id: 'carrie', title: 'Strong Woman - You Are Beautiful Collection', art: require('../assets/designs/carrie.jpg') },
  { id: 'alice-positive', title: 'Blush and Ivory Botanical', art: require('../assets/designs/alice-positive.jpg') },
  { id: 'rebecca', title: 'Purple Ombre Diamond', art: require('../assets/designs/rebecca.jpg') },
  { id: 'nichelle', title: 'Gold Sparkle Dandelion', art: require('../assets/designs/nichelle.jpg') },
  { id: 'margaret', title: 'Retro Geometric Name', art: require('../assets/designs/margaret.jpg') },
  { id: 'billy', title: 'Sports Car "Road of Life"', art: require('../assets/designs/billy.jpg') },
];

export const STEEL_BOTTLE_DESIGNS: Design[] = [
  { id: 'steel-bottle-luke', title: 'Luke', art: require('../assets/designs/luke.jpg') },
  {
    id: 'steel-bottle-adventures',
    title: 'Say yes to new adventures',
    art: require('../assets/designs/steel-bottle-adventures.jpg'),
  },
  {
    id: 'steel-bottle-02',
    title: 'Luke football',
    art: require('../assets/designs/steel-bottle-02.jpg'),
  },
];

export const SLIM_BOTTLE_DESIGNS: Design[] = [
  { id: 'slim-bottle-khirred', title: 'Khirred', art: require('../assets/designs/khirred.jpg') },
];
