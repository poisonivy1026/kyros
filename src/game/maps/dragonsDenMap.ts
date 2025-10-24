import { LevelMapDefinition } from '../types';

const TILE_SIZE = 32;
const WIDTH = 36;
const HEIGHT = 20;

const createMatrix = () => Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(0));

const carveBasaltFloor = (matrix: number[][]) => {
  for (let x = 0; x < WIDTH; x += 1) {
    matrix[HEIGHT - 1][x] = 1;
    matrix[HEIGHT - 2][x] = 1;
    if (x % 5 === 0) {
      matrix[HEIGHT - 3][x] = 1;
    }
  }
};

const addJaggedSpikes = (matrix: number[][]) => {
  for (let x = 4; x < WIDTH - 4; x += 6) {
    for (let y = HEIGHT - 4; y < HEIGHT - 1; y += 1) {
      if (y >= 0 && y < HEIGHT) {
        matrix[y][x] = 2;
      }
    }
  }
};

const addLavaPools = (matrix: number[][]) => {
  const pools: Array<[number, number, number]> = [
    [HEIGHT - 2, 2, 4],
    [HEIGHT - 2, 12, 3],
    [HEIGHT - 2, 20, 5],
    [HEIGHT - 2, 30, 4],
  ];

  pools.forEach(([row, start, length]) => {
    for (let i = 0; i < length; i += 1) {
      const column = start + i;
      if (column < WIDTH) {
        matrix[row][column] = 3;
        if (row - 1 >= 0) {
          matrix[row - 1][column] = 3;
        }
      }
    }
  });
};

const addHangingChains = (matrix: number[][]) => {
  for (let x = 5; x < WIDTH; x += 8) {
    for (let y = 2; y < 8; y += 1) {
      matrix[y][x] = 4;
    }
  }
};

const addPlatforms = (matrix: number[][]) => {
  const placements: Array<[number, number, number]> = [
    [HEIGHT - 7, 6, 5],
    [HEIGHT - 10, 14, 6],
    [HEIGHT - 12, 22, 5],
    [HEIGHT - 8, 28, 4],
  ];

  placements.forEach(([row, start, length]) => {
    for (let i = 0; i < length; i += 1) {
      const column = start + i;
      if (row >= 0 && column >= 0 && column < WIDTH) {
        matrix[row][column] = 2;
        if (row + 1 < HEIGHT && matrix[row + 1][column] === 0) {
          matrix[row + 1][column] = 1;
        }
      }
    }
  });
};

const createDenLayout = () => {
  const matrix = createMatrix();
  carveBasaltFloor(matrix);
  addJaggedSpikes(matrix);
  addPlatforms(matrix);
  addLavaPools(matrix);
  addHangingChains(matrix);
  return matrix;
};

export const dragonsDenMap: LevelMapDefinition = {
  tileSize: TILE_SIZE,
  tiles: [
    { id: 0, name: 'air', color: 0x000000, collision: false, alpha: 0 },
    { id: 1, name: 'basalt', color: 0x311b07, collision: true },
    { id: 2, name: 'obsidian-platform', color: 0x492a16, collision: true },
    { id: 3, name: 'lava', color: 0xff4d00, collision: false, alpha: 0.6 },
    { id: 4, name: 'chain', color: 0xffb347, collision: false, alpha: 0.4 },
  ],
  layers: [
    {
      name: 'ground',
      data: createDenLayout(),
      collisionTileIds: [1, 2],
    },
  ],
};
