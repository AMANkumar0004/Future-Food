/**
 * SAMPLE TEAM — names are placeholders. Replace names, roles, descriptions and
 * portraits with real team information. No credentials are implied.
 *
 * To use a photograph, add it to src/assets/photos and set `photo` to its
 * file name (without .jpg). Otherwise an illustrated placeholder is drawn.
 */
export interface TeamMember {
  name: string;
  role: string;
  about: string;
  photo?: string;
  colors: { bg: string; shape: string; figure: string };
}

export const team: TeamMember[] = [
  {
    name: 'Sample Name',
    role: 'Founder',
    about: 'Sets the direction and keeps the brand rooted in the grains it began with.',
    colors: { bg: '#1F3D2B', shape: '#E3A72F', figure: '#F7F1E3' },
  },
  {
    name: 'Sample Name',
    role: 'Food Research & Development',
    about: 'Turns traditional recipes into products that suit modern kitchens.',
    colors: { bg: '#B9573A', shape: '#F0D49A', figure: '#2C1A12' },
  },
  {
    name: 'Sample Name',
    role: 'Nutrition Specialist',
    about: 'Reviews recipes and helps keep product information clear and responsible.',
    colors: { bg: '#E3A72F', shape: '#F7F1E3', figure: '#1F3D2B' },
  },
  {
    name: 'Sample Team',
    role: 'Operations Team',
    about: 'Looks after sourcing, packing and dispatch from grain to doorstep.',
    colors: { bg: '#8A9A5B', shape: '#E9DCC3', figure: '#12261A' },
  },
];
