import { LevelMapDefinition } from '../types';

const TILE_SIZE = 32;
const WIDTH = 30;
const HEIGHT = 18;

const createMatrix = () => Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(0));

const layTerraces = (matrix: number[][]) => {
  for (let x = 0; x < WIDTH; x += 1) {
    matrix[HEIGHT - 1][x] = 1;
    if (x % 3 !== 0) {
      matrix[HEIGHT - 2][x] = 1;
    }
  }

  const terraces: Array<[number, number, number]> = [
    [HEIGHT - 4, 2, 8],
    [HEIGHT - 6, 12, 6],
    [HEIGHT - 5, 20, 6],
  ];

  terraces.forEach(([row, start, length]) => {
    for (let i = 0; i < length; i += 1) {
      const column = start + i;
      if (row >= 0 && row < HEIGHT && column >= 0 && column < WIDTH) {
        matrix[row][column] = 2;
        if (row + 1 < HEIGHT && matrix[row + 1][column] === 0) {
          matrix[row + 1][column] = 1;
        }
      }
    }
  });
};

const addMeditationPads = (matrix: number[][]) => {
  const placements: Array<[number, number]> = [
    [HEIGHT - 7, 6],
    [HEIGHT - 9, 16],
    [HEIGHT - 8, 24],
  ];

  placements.forEach(([row, start]) => {
    for (let i = 0; i < 3; i += 1) {
      const column = start + i;
      if (row >= 0 && column < WIDTH) {
        matrix[row][column] = 3;
      }
    }
  });
};

const addBloomingFlowers = (matrix: number[][]) => {
  for (let x = 1; x < WIDTH; x += 5) {
    for (let y = HEIGHT - 5; y > HEIGHT - 8; y -= 1) {
      if (y >= 0) {
        matrix[y][x] = 4;
      }
    }
  }
};

const createFieldsLayout = () => {
  const matrix = createMatrix();
  layTerraces(matrix);
  addMeditationPads(matrix);
  addBloomingFlowers(matrix);
  return matrix;
};

export const focusFieldsMap: LevelMapDefinition = {
  tileSize: TILE_SIZE,
  tiles: [
    { id: 0, name: 'air', color: 0x000000, collision: false, alpha: 0 },
    { id: 1, name: 'soil', color: 0x553c2a, collision: true },
    { id: 2, name: 'grass', color: 0x8bc34a, collision: true },
    { id: 3, name: 'meditation-mat', color: 0xc5e1a5, collision: true },
    { id: 4, name: 'flower', color: 0xfff59d, collision: false, alpha: 0.5 },
  ],
  layers: [
    {
      name: 'ground',
      data: createFieldsLayout(),
      collisionTileIds: [1, 2, 3],
    },
  ],
};
