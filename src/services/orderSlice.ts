// src/services/orderSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import { orderBurgerApi, getOrderByNumberApi } from '../utils/burger-api';
import { clearConstructor } from './constructorSlice';
import { logoutUser } from './userSlice';

import type { TOrder } from '../utils/types';
import type { RootState } from './store'; // Убедитесь, что RootState экспортируется из store

// Создание заказа
export const createOrder = createAsyncThunk(
  'order/createOrder',
  async (ingredients: string[], { dispatch, getState, requestId }) => {
    const response = await orderBurgerApi(ingredients);

    // Проверяем, что этот запрос все еще актуален в текущей сессии
    const state = getState() as RootState;
    if (state.order.orderRequestId === requestId) {
      dispatch(clearConstructor());
    }

    return response.order;
  }
);

// Загрузка заказа по номеру (для прямого перехода)
export const loadOrder = createAsyncThunk('order/loadOrder', async (number: number) => {
  const response = await getOrderByNumberApi(number);
  if (!response.success) {
    throw new Error('Не удалось получить заказ');
  }
  return response.orders.find((order) => order.number === number) ?? null;
});

type OrderState = {
  orderRequest: boolean;
  orderModalData: TOrder | null;
  error: string | null;
  orderRequestId: string | null;
};

const initialState: OrderState = {
  orderRequest: false,
  orderModalData: null,
  error: null,
  orderRequestId: null,
};

export const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    closeOrderModal: (state) => {
      state.orderModalData = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- СОЗДАНИЕ ЗАКАЗА ---
      .addCase(createOrder.pending, (state, action) => {
        state.orderRequestId = action.meta.requestId;
        state.orderRequest = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        if (state.orderRequestId !== action.meta.requestId) return;
        state.orderRequestId = null;
        state.orderRequest = false;
        state.orderModalData = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        if (state.orderRequestId !== action.meta.requestId) return;
        state.orderRequestId = null;
        state.orderRequest = false;
        state.error = action.error.message ?? 'Ошибка заказа';
      })

      // --- СБРОС ПРИ ВЫХОДЕ ИЗ АККАУНТА ---
      .addCase(logoutUser.fulfilled, (state) => {
        state.orderRequestId = null;
        state.orderRequest = false;
        state.orderModalData = null;
        state.error = null;
      });
  },
});

export const { closeOrderModal } = orderSlice.actions;
export const orderReducer = orderSlice.reducer;
