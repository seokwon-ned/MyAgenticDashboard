// Original SecondBrain mark, 24x24 grid. Shared by the logo, favicon and graph core node.
export const BRAIN_OUTLINE = [
  // left hemisphere
  'M11 4.6C9.6 3.3 7.1 3.6 6.3 5.4C4.5 5.5 3.4 7.3 4 8.9C2.7 9.9 2.6 12 3.8 13.1C3.1 14.7 4 16.7 5.7 17C6 18.9 8 20.1 9.8 19.4C10.3 20 11 20.2 11 20.2Z',
  // right hemisphere
  'M13 4.6C14.4 3.3 16.9 3.6 17.7 5.4C19.5 5.5 20.6 7.3 20 8.9C21.3 9.9 21.4 12 20.2 13.1C20.9 14.7 20 16.7 18.3 17C18 18.9 16 20.1 14.2 19.4C13.7 20 13 20.2 13 20.2Z',
];
export const BRAIN_FOLDS = [
  'M8.1 8.4C9.1 8.6 9.9 9.4 10.1 10.4', 'M5.9 12.4C7.1 11.8 8.5 12.1 9.3 13.1', 'M7.6 16.1C8.4 15.3 9.6 15.1 10.6 15.5',
  'M15.9 8.4C14.9 8.6 14.1 9.4 13.9 10.4', 'M18.1 12.4C16.9 11.8 15.5 12.1 14.7 13.1', 'M16.4 16.1C15.6 15.3 14.4 15.1 13.4 15.5',
];
// neuron dots (x, y, r)
export const BRAIN_NODES: [number, number, number][] = [
  [8.1, 8.4, 1], [5.9, 12.4, 1], [7.6, 16.1, 1], [15.9, 8.4, 1], [18.1, 12.4, 1], [16.4, 16.1, 1], [12, 12, 1.3],
];
// links from the centre node to each hemisphere — the "second brain" connection
export const BRAIN_LINKS = ['M10.1 10.4L12 12L13.9 10.4', 'M9.3 13.1L12 12L14.7 13.1'];
