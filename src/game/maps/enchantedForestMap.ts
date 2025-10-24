import { LevelMapDefinition } from '../types';

const TILE_SIZE = 32;
const WIDTH = 32;
const HEIGHT = 18;

const createEmptyMatrix = () => Array.from({ length: HEIGHT }, () => Array(WIDTH).fill(0));

const carvePlatform = (matrix: number[][], row: number, start: number, length: number, tile = 2) => {
  if (row < 0 || row >= HEIGHT) return;
  for (let i = 0; i < length; i += 1) {
    const column = start + i;
    if (column >= 0 && column < WIDTH) {
      matrix[row][column] = tile;
    }
  }
};

const growHill = (matrix: number[][], baseRow: number, start: number, width: number) => {
  for (let rowOffset = 0; rowOffset < 3; rowOffset += 1) {
    for (let col = 0; col < width - rowOffset; col += 1) {
      const row = baseRow - rowOffset;
      const column = start + col + rowOffset / 2;
      if (row >= 0 && row < HEIGHT && column >= 0 && column < WIDTH) {
        matrix[Math.floor(row)][Math.floor(column)] = 1;
      }
    }
  }
};

const createForestLayout = () => {
  const matrix = createEmptyMatrix();

  for (let x = 0; x < WIDTH; x += 1) {
    matrix[HEIGHT - 1][x] = 1;
    matrix[HEIGHT - 2][x] = 1;
    if (x % 7 === 0) {
      matrix[HEIGHT - 3][x] = 1;
    }
  }

  growHill(matrix, HEIGHT - 3, 5, 6);
  growHill(matrix, HEIGHT - 3, 20, 7);

  carvePlatform(matrix, HEIGHT - 6, 2, 5);
  carvePlatform(matrix, HEIGHT - 8, 10, 4);
  carvePlatform(matrix, HEIGHT - 10, 14, 5);
  carvePlatform(matrix, HEIGHT - 7, 25, 5);

  carvePlatform(matrix, HEIGHT - 4, WIDTH - 5, 3, 2);
  carvePlatform(matrix, HEIGHT - 5, WIDTH - 8, 4, 2);

  const canopyRows = [2, 3, 4];
  canopyRows.forEach((row) => {
    for (let x = 2; x < WIDTH; x += 6) {
      if (row < HEIGHT) {
        matrix[row][x] = 3;
        if (row + 1 < HEIGHT) {
          matrix[row + 1][x] = 3;
        }
      }
    }
  });

  return matrix;
};

export const enchantedForestMap: LevelMapDefinition = {
  tileSize: TILE_SIZE,
  tiles: [
    { id: 0, name: 'air', color: 0x000000, collision: false, alpha: 0 },
    { id: 1, name: 'earth', color: 0x2f5233, collision: true },
    { id: 2, name: 'moss', color: 0x4caf50, collision: true },
    { id: 3, name: 'glowvine', color: 0x8ef7b5, collision: false, alpha: 0.4 },
  ],
  layers: [
    {
      name: 'ground',
      data: createForestLayout(),
      collisionTileIds: [1, 2],
    },
  ],
};
