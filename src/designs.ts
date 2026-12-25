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
};
export type Design = { id: string; title: string; art: number; name?: NameSlot };

export const DESIGNS: Design[] = [
  { id: 'sarah-flowers', title: 'Pink flowers', art: require('../assets/designs/sarah-flowers.jpg'),
    name: { sample: 'Sarah', x: 0.48, y: 0.5, length: 0.54, height: 0.18, color: '#000F80', font: 'Flowing', sideways: true } },
  { id: 'pauline', title: 'Stronger', art: require('../assets/designs/pauline.jpg'),
    name: { sample: 'Pauline', x: 0.305, y: 0.5, length: 0.6, height: 0.17, color: '#38504A', font: 'Flowing', sideways: true } },
  { id: 'aliyah', title: 'Trees', art: require('../assets/designs/aliyah.jpg'),
    name: { sample: 'Aliyah', x: 0.5, y: 0.45, length: 0.88, height: 0.2, color: '#111111', font: 'Chunky', capitals: true } },
  { id: 'adam-orange', title: 'Ride, orange', art: require('../assets/designs/adam-orange.jpg'),
    name: { sample: 'Adam', x: 0.225, y: 0.5, length: 0.68, height: 0.21, color: '#FFFFFF', font: 'Flowing', sideways: true } },
  { id: 'adam-cream', title: 'Ride, cream', art: require('../assets/designs/adam-cream.jpg'),
    name: { sample: 'Adam', x: 0.93, y: 0.842, length: 0.26, height: 0.085, color: '#222222', font: 'Flowing', sideways: true } },
  { id: 'sarah-banner', title: 'Good vibes', art: require('../assets/designs/sarah-banner.jpg'),
    name: { sample: 'Sarah', x: 0.5, y: 0.856, length: 0.24, height: 0.045, color: '#FBE3DA', font: 'Light', capitals: true } },
  { id: 'doctor', title: 'Doctor life', art: require('../assets/designs/doctor-morrel.jpg'),
    name: { sample: 'Morrel', x: 0.737, y: 0.808, length: 0.4, height: 0.16, color: '#FFFFFF', font: 'Flowing' } },
  { id: 'khirred', title: 'You are amazing', art: require('../assets/designs/khirred.jpg'),
    name: { sample: 'Khirred', x: 0.157, y: 0.742, length: 0.14, height: 0.045, color: '#5A3A1A', font: 'Slab' } },
  { id: 'billy', title: 'Drive life', art: require('../assets/designs/billy.jpg'),
    name: { sample: 'Billy', x: 0.828, y: 0.61, length: 0.058, height: 0.028, color: '#FFFFFF', font: 'Modern', capitals: true } },
  { id: 'atiya', title: 'Be you tiful', art: require('../assets/designs/atiya.jpg'),
    name: { sample: 'Atiya', x: 0.494, y: 0.966, length: 0.125, height: 0.042, color: '#FFFFFF', font: 'Classic', capitals: true } },
  { id: 'nurse', title: 'Nurse life', art: require('../assets/designs/nurse.jpg') },
  // Name is still part of the picture, so it cannot be edited yet.
  { id: 'create', title: 'Create', art: require('../assets/designs/create.jpg') },
];
