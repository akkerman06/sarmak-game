/** Геометрия поля из макета: шаг сетки и положение слоя ячейки в кадре. */
export const CELL_STEP_X = 205
export const CELL_STEP_Y = 192
/** Слой ячейки 256 px шире шага сетки, остаток выступает за последнюю колонку. */
export const CELL_OVERHANG = 51
export const BOARD_TOP = 328
const STAGE_WIDTH = 1440
const CELL_CENTER = 128

export const boardWidth = (columns: number) => columns * CELL_STEP_X + CELL_OVERHANG

/** Центр карточки с данным номером в координатах кадра. Нужен для вспышек искр. */
export function cardCenter(index: number, columns: number): { x: number; y: number } {
  const left = (STAGE_WIDTH - boardWidth(columns)) / 2
  return {
    x: left + (index % columns) * CELL_STEP_X + CELL_CENTER,
    y: BOARD_TOP + Math.floor(index / columns) * CELL_STEP_Y + CELL_CENTER,
  }
}
