// src/services/feedSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { getFeedsApi, getOrdersApi } from '../utils/burger-api';
import { logoutUser } from './userSlice'; // <-- 1. ИМПОРТИРУЕМ ЭКШЕН ВЫХОДА

import type { TOrder } from '../utils/types';

// Запрос всей ленты
export const fetchFeeds = createAsyncThunk('feed/fetchFeeds', async () => {
  return await getFeedsApi();
});

// Запрос истории заказов пользователя
export const fetchProfileOrders = createAsyncThunk(
  'feed/fetchProfileOrders',
  async () => {
    return await getOrdersApi();
  }
);

type FeedState = {
  orders: TOrder[];
  profileOrders: TOrder[];
  total: number;
  totalToday: number;
  isLoading: boolean;
  error: string | null;
};

const initialState: FeedState = {
  orders: [],
  profileOrders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  error: null,
};

export const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // --- ЛЕНТА ЗАКАЗОВ ---
      .addCase(fetchFeeds.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders ?? action.payload;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка';
      })

      // --- ИСТОРИЯ ЗАКАЗОВ ---
      .addCase(fetchProfileOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProfileOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profileOrders = action.payload;
      })
      .addCase(fetchProfileOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка';
      })

      // --- ОЧИСТКА ПРИ ВЫХОДЕ ИЗ АККАУНТА ---
      // Слушаем экшен logoutUser из userSlice
      .addCase(logoutUser.fulfilled, (state) => {
        state.profileOrders = []; // <-- ОЧИЩАЕМ ИСТОРИЮ ЗАКАЗОВ
      });
  },
});

export const feedReducer = feedSlice.reducer;
