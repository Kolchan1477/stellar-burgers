// src/services/constructorSlice.ts
import { createSlice } from '@reduxjs/toolkit';

import type { TConstructorIngredient, TIngredient } from '../utils/types';
import type { PayloadAction } from '@reduxjs/toolkit';

type ConstructorState = {
  bun: TConstructorIngredient | null;
  ingredients: TConstructorIngredient[];
};

const initialState: ConstructorState = {
  bun: null,
  ingredients: [],
};

export const constructorSlice = createSlice({
  name: 'constructor',
  initialState,
  reducers: {
    addIngredient: (state, action: PayloadAction<TIngredient>) => {
      // Генерируем уникальный id для ингредиента в корзине
      const ingredient = { ...action.payload, id: crypto.randomUUID() };

      if (ingredient.type === 'bun') {
        state.bun = ingredient;
      } else {
        state.ingredients.push(ingredient);
      }
    },
    removeIngredient: (state, action: PayloadAction<string>) => {
      state.ingredients = state.ingredients.filter((item) => item.id !== action.payload);
    },
    // НОВЫЙ ЭКШЕН: Переместить ингредиент вверх
    moveUp: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      if (index > 0) {
        // Меняем местами текущий элемент и тот, что над ним
        const temp = state.ingredients[index];
        state.ingredients[index] = state.ingredients[index - 1];
        state.ingredients[index - 1] = temp;
      }
    },
    // НОВЫЙ ЭКШЕН: Переместить ингредиент вниз
    moveDown: (state, action: PayloadAction<number>) => {
      const index = action.payload;
      if (index < state.ingredients.length - 1) {
        // Меняем местами текущий элемент и тот, что под ним
        const temp = state.ingredients[index];
        state.ingredients[index] = state.ingredients[index + 1];
        state.ingredients[index + 1] = temp;
      }
    },
    clearConstructor: (state) => {
      state.bun = null;
      state.ingredients = [];
    },
  },
});

// Не забываем экспортировать новые экшены!
export const { addIngredient, removeIngredient, moveUp, moveDown, clearConstructor } =
  constructorSlice.actions;
export const constructorReducer = constructorSlice.reducer;
