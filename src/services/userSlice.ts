// src/services/userSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import {
  getUserApi,
  loginUserApi,
  updateUserApi,
  registerUserApi,
  logoutApi, // <-- 1. Добавили импорт logoutApi
} from '../utils/burger-api';
import { setCookie } from '../utils/cookie';

import type { TUser } from '../utils/types';

// 1. Запрос на авторизацию (логин)
export const loginUser = createAsyncThunk(
  'user/login',
  async (data: { email: string; password: string }) => {
    const response = await loginUserApi(data);
    setCookie('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    return response.user;
  }
);

// 2. Запрос на РЕГИСТРАЦИЮ
export const registerUser = createAsyncThunk(
  'user/register',
  async (data: { email: string; password: string; name: string }) => {
    const response = await registerUserApi(data);
    setCookie('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    return response.user;
  }
);

// 3. Запрос данных пользователя
export const getUser = createAsyncThunk('user/getUser', async () => {
  return await getUserApi();
});

// 4. ОБНОВЛЕНИЕ ДАННЫХ ПОЛЬЗОВАТЕЛЯ
export const updateUser = createAsyncThunk(
  'user/updateUser',
  async (data: { name?: string; email?: string; password?: string }) => {
    const response = await updateUserApi(data);
    return response.user;
  }
);

// 5. ВЫХОД ИЗ АККАУНТА (НОВЫЙ THUNK)
export const logoutUser = createAsyncThunk('user/logoutUser', async () => {
  // Сначала стучимся на сервер, чтобы убить сессию
  await logoutApi();
  // Только после успешного ответа удаляем токены
  setCookie('accessToken', '', { expires: new Date(0) });
  localStorage.removeItem('refreshToken');
});

type UserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  isLoading: boolean;
  error: string | null;
};

const initialState: UserState = {
  user: null,
  isAuthChecked: false,
  isLoading: false,
  error: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Редьюсер теперь ЧИСТЫЙ! Он только меняет стейт, никаких куки и localStorage
    clearUser: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- ЛОГИН ---
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка авторизации';
      })
      // --- РЕГИСТРАЦИЯ ---
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка регистрации';
      })
      // --- ПОЛУЧЕНИЕ ПОЛЬЗОВАТЕЛЯ ---
      .addCase(getUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.isAuthChecked = true;
      })
      .addCase(getUser.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthChecked = true;
      })
      // --- ОБНОВЛЕНИЕ ПОЛЬЗОВАТЕЛЯ ---
      .addCase(updateUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        state.isLoading = false;
        // ЗАЩИТА: Обновляем пользователя только если он не разлогинился, пока шел запрос
        if (state.user) {
          state.user = action.payload;
        }
      })
      .addCase(updateUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка обновления данных';
      })
      // --- ВЫХОД ---
      .addCase(logoutUser.fulfilled, (state) => {
        // Очищаем пользователя только после того, как сервер подтвердил выход
        state.user = null;
      });
  },
});

export const { clearUser } = userSlice.actions;
export const userReducer = userSlice.reducer;
