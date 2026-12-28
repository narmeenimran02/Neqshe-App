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
  { id: 'alice-kindness', title: 'Kindness', art: require('../assets/designs/alice-kindness.jpg'),
    name: { sample: 'Alice', x: 0.64, y: 0.485, length: 0.23, height: 0.13, color: '#F08ABE', font: 'Elegant' } },
  { id: 'alice-positive', title: 'Positive mind', art: require('../assets/designs/alice-positive.jpg'),
    name: { sample: 'Alice', x: 0.498, y: 0.786, length: 0.26, height: 0.085, color: '#580732', font: 'Light', capitals: true, spacing: 0.24 } },
  { id: 'adam-cream', title: 'Ride, cream', art: require('../assets/designs/adam-cream.jpg'),
    name: { sample: 'Adam', x: 0.93, y: 0.842, length: 0.26, height: 0.085, color: '#222222', font: 'Flowing', sideways: true } },
  { id: 'rebecca', title: 'Be-you-tiful purple', art: require('../assets/designs/rebecca.jpg'),
    name: { sample: 'Rebecca', x: 0.501, y: 0.712, length: 0.39, height: 0.078, color: '#9B4F9B', font: 'Light', capitals: true, spacing: 0.2 } },
  { id: 'nichelle', title: 'Little sparkle', art: require('../assets/designs/nichelle.jpg'),
    name: { sample: 'Nichelle', x: 0.17, y: 0.5, length: 0.66, height: 0.18, color: '#A87F2D', font: 'Flowing', sideways: true } },
  { id: 'billy', title: 'Drive life', art: require('../assets/designs/billy.jpg'),
    name: { sample: 'Billy', x: 0.828, y: 0.61, length: 0.058, height: 0.028, color: '#FFFFFF', font: 'Modern', capitals: true } },
  { id: 'margaret', title: 'Geometric', art: require('../assets/designs/margaret.jpg'),
    name: { sample: 'Margaret', x: 0.5, y: 0.255, length: 0.83, height: 0.16, color: '#34525E', font: 'Light', capitals: true, spacing: 0.22 } },
  { id: 'christine', title: 'Blessed teacher', art: require('../assets/designs/christine.jpg'),
    name: { sample: 'Christine', x: 0.81, y: 0.5, length: 0.65, height: 0.17, color: '#231F20', font: 'Flowing', sideways: true } },
  // Name is part of the picture, so it is not editable.
  { id: 'create', title: 'Create', art: require('../assets/designs/create.jpg') },
  { id: 'carrie', title: 'Be-you-tiful pink', art: require('../assets/designs/carrie.jpg'),
    name: { sample: 'Carrie', x: 0.515, y: 0.955, length: 0.12, height: 0.058, color: '#FFFFFF', font: 'Flowing' } },
  { id: 'great-things', title: 'Great things', art: require('../assets/designs/great-things.jpg') },
  { id: 'khirred', title: 'You are amazing', art: require('../assets/designs/khirred.jpg'),
    name: { sample: 'Khirred', x: 0.157, y: 0.742, length: 0.14, height: 0.045, color: '#5A3A1A', font: 'Slab' } },
  { id: 'not-perfect', title: 'Unique', art: require('../assets/designs/not-perfect.jpg') },
  { id: 'teaching', title: 'Teaching', art: require('../assets/designs/teaching.jpg') },
  { id: 'pauline', title: 'Stronger', art: require('../assets/designs/pauline.jpg'),
    name: { sample: 'Pauline', x: 0.305, y: 0.5, length: 0.6, height: 0.17, color: '#38504A', font: 'Flowing', sideways: true } },
  { id: 'stronger-storm', title: 'Stronger than the storm', art: require('../assets/designs/stronger-storm.jpg') },
  { id: 'luke', title: 'Football', art: require('../assets/designs/luke.jpg') },
  { id: 'beautiful-soul', title: 'Beautiful soul', art: require('../assets/designs/beautiful-soul.jpg') },
];
