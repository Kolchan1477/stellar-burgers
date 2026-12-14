// src/services/feedSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { getFeedsApi, getOrdersApi } from '../utils/burger-api';
import { logoutUser } from './userSlice';

import type { TOrder } from '../utils/types';

export const fetchFeeds = createAsyncThunk('feed/fetchFeeds', async () => {
  return await getFeedsApi();
});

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
  feedRequestId: string | null; // <-- 1. ДОБАВИЛИ ДЛЯ ЛЕНТЫ
  historyRequestId: string | null; // <-- 2. ДОБАВИЛИ ДЛЯ ИСТОРИИ
};

const initialState: FeedState = {
  orders: [],
  profileOrders: [],
  total: 0,
  totalToday: 0,
  isLoading: false,
  error: null,
  feedRequestId: null,
  historyRequestId: null,
};

export const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // --- ЛЕНТА ЗАКАЗОВ (С ЗАЩИТОЙ) ---
      .addCase(fetchFeeds.pending, (state, action) => {
        state.feedRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        if (state.feedRequestId !== action.meta.requestId) return;
        state.feedRequestId = null;
        state.isLoading = false;
        state.orders = action.payload.orders ?? action.payload;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        if (state.feedRequestId !== action.meta.requestId) return;
        state.feedRequestId = null;
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка';
      })

      // --- ИСТОРИЯ ЗАКАЗОВ (С ЗАЩИТОЙ) ---
      .addCase(fetchProfileOrders.pending, (state, action) => {
        state.historyRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProfileOrders.fulfilled, (state, action) => {
        if (state.historyRequestId !== action.meta.requestId) return;
        state.historyRequestId = null;
        state.isLoading = false;
        state.profileOrders = action.payload;
      })
      .addCase(fetchProfileOrders.rejected, (state, action) => {
        if (state.historyRequestId !== action.meta.requestId) return;
        state.historyRequestId = null;
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка';
      })

      // --- ОЧИСТКА ПРИ ВЫХОДЕ ---
      .addCase(logoutUser.fulfilled, (state) => {
        state.historyRequestId = null; // <-- 3. СБРАСЫВАЕМ ID ПРИ ВЫХОДЕ
        state.profileOrders = [];
        state.isLoading = false;
      });
  },
});

export const feedReducer = feedSlice.reducer;
