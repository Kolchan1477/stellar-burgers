// src/services/ingredientsSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { getIngredientsApi } from '../utils/burger-api';

import type { TIngredient } from '../utils/types';

export const fetchIngredients = createAsyncThunk(
  'ingredients/fetchIngredients',
  async () => {
    // getIngredientsApi уже типизирована как Promise<TIngredient[]>,
    // поэтому мы просто возвращаем результат, и TypeScript знает, что это массив.
    return await getIngredientsApi();
  }
);

type IngredientsState = {
  ingredients: TIngredient[];
  isLoading: boolean;
  error: string | null;
};

const initialState: IngredientsState = {
  ingredients: [],
  isLoading: false,
  error: null,
};

export const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchIngredients.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchIngredients.fulfilled, (state, action) => {
        state.isLoading = false;
        // Теперь TypeScript точно знает, что action.payload - это TIngredient[]
        state.ingredients = action.payload;
      })
      .addCase(fetchIngredients.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка загрузки';
      });
  },
});

export const ingredientsReducer = ingredientsSlice.reducer;
