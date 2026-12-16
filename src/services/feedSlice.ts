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
  isFeedLoading: boolean;
  isHistoryLoading: boolean;
  feedError: string | null;
  historyError: string | null;
  feedRequestId: string | null;
  historyRequestId: string | null;
};

const initialState: FeedState = {
  orders: [],
  profileOrders: [],
  total: 0,
  totalToday: 0,
  isFeedLoading: false,
  isHistoryLoading: false,
  feedError: null,
  historyError: null,
  feedRequestId: null,
  historyRequestId: null,
};

export const feedSlice = createSlice({
  name: 'feed',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // --- ЛЕНТА ЗАКАЗОВ ---
      .addCase(fetchFeeds.pending, (state, action) => {
        state.feedRequestId = action.meta.requestId;
        state.isFeedLoading = true;
        state.feedError = null;
      })
      .addCase(fetchFeeds.fulfilled, (state, action) => {
        if (state.feedRequestId !== action.meta.requestId) return;
        state.feedRequestId = null;
        state.isFeedLoading = false;
        state.orders = action.payload.orders ?? action.payload;
        state.total = action.payload.total;
        state.totalToday = action.payload.totalToday;
      })
      .addCase(fetchFeeds.rejected, (state, action) => {
        if (state.feedRequestId !== action.meta.requestId) return;
        state.feedRequestId = null;
        state.isFeedLoading = false;
        state.feedError = action.error.message ?? 'Ошибка';
      })

      // --- ИСТОРИЯ ЗАКАЗОВ ---
      .addCase(fetchProfileOrders.pending, (state, action) => {
        state.historyRequestId = action.meta.requestId;
        state.isHistoryLoading = true;
        state.historyError = null;
      })
      .addCase(fetchProfileOrders.fulfilled, (state, action) => {
        if (state.historyRequestId !== action.meta.requestId) return;
        state.historyRequestId = null;
        state.isHistoryLoading = false;
        state.profileOrders = action.payload;
      })
      .addCase(fetchProfileOrders.rejected, (state, action) => {
        if (state.historyRequestId !== action.meta.requestId) return;
        state.historyRequestId = null;
        state.isHistoryLoading = false;
        state.historyError = action.error.message ?? 'Ошибка';
      })

      // --- ОЧИСТКА ПРИ ВЫХОДЕ ---
      .addCase(logoutUser.fulfilled, (state) => {
        state.historyRequestId = null;
        state.profileOrders = [];
        state.isHistoryLoading = false;
        state.historyError = null;
      });
  },
});

export const feedReducer = feedSlice.reducer;
