import { LevelMapDefinition } from '../types';

const TILE_SIZE = 32;
const WIDTH = 34;
const HEIGHT = 20;

const createEmptyMatrix = () => Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(0));

const layGround = (matrix: number[][]) => {
  for (let x = 0; x < WIDTH; x += 1) {
    matrix[HEIGHT - 1][x] = 1;
    if (x % 2 === 0) {
      matrix[HEIGHT - 2][x] = 1;
    }
  }
};

const addSlope = (matrix: number[][], startX: number, topRow: number) => {
  let row = HEIGHT - 2;
  for (let x = startX; x < WIDTH && row >= topRow; x += 1) {
    matrix[row][x] = 1;
    if (row + 1 < HEIGHT) {
      matrix[row + 1][x] = 1;
    }
    if (x % 3 === 0) {
      row -= 1;
    }
  }
};

const addPlatforms = (matrix: number[][]) => {
  const placements: Array<[number, number, number]> = [
    [HEIGHT - 6, 4, 4],
    [HEIGHT - 9, 9, 5],
    [HEIGHT - 11, 15, 4],
    [HEIGHT - 8, 22, 5],
    [HEIGHT - 5, 27, 4],
  ];

  placements.forEach(([row, start, length]) => {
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

const addPillars = (matrix: number[][]) => {
  for (let x = 2; x < WIDTH; x += 7) {
    for (let y = HEIGHT - 4; y > HEIGHT - 8; y -= 1) {
      if (y >= 0) {
        matrix[y][x] = 3;
      }
    }
  }
};

const createMountainLayout = () => {
  const matrix = createEmptyMatrix();
  layGround(matrix);
  addSlope(matrix, 6, HEIGHT - 8);
  addSlope(matrix, 16, HEIGHT - 10);
  addSlope(matrix, 24, HEIGHT - 12);

  addPlatforms(matrix);
  addPillars(matrix);

  return matrix;
};

export const mathMountainMap: LevelMapDefinition = {
  tileSize: TILE_SIZE,
  tiles: [
    { id: 0, name: 'air', color: 0x000000, collision: false, alpha: 0 },
    { id: 1, name: 'stone', color: 0x4a4e69, collision: true },
    { id: 2, name: 'crystal', color: 0x9a8c98, collision: true },
    { id: 3, name: 'formula', color: 0xe0def4, collision: false, alpha: 0.55 },
  ],
  layers: [
    {
      name: 'ground',
      data: createMountainLayout(),
      collisionTileIds: [1, 2],
    },
  ],
};
