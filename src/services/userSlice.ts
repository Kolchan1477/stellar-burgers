// src/services/userSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import {
  getUserApi,
  loginUserApi,
  updateUserApi,
  registerUserApi,
  logoutApi,
} from '../utils/burger-api';
import { setCookie } from '../utils/cookie';

import type { TLoginData, TRegisterData } from '../utils/burger-api';
import type { TUser } from '../utils/types';

// 1. Логин (с защитой от повторной отправки)
export const loginUser = createAsyncThunk(
  'user/login',
  async (data: TLoginData) => {
    const response = await loginUserApi(data);
    setCookie('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    return response.user;
  },
  {
    condition: (_data, { getState }) => {
      const state = getState() as { user: UserState };
      if (state.user.isAuthSubmitting) {
        return false; // Блокируем повторный запрос
      }
    },
  }
);

// 2. Регистрация (с защитой от повторной отправки)
export const registerUser = createAsyncThunk(
  'user/register',
  async (data: TRegisterData) => {
    const response = await registerUserApi(data);
    setCookie('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    return response.user;
  },
  {
    condition: (_data, { getState }) => {
      const state = getState() as { user: UserState };
      if (state.user.isAuthSubmitting) {
        return false;
      }
    },
  }
);

// 3. Получение пользователя
export const getUser = createAsyncThunk('user/getUser', async () => {
  return await getUserApi();
});

// 4. Обновление пользователя
export const updateUser = createAsyncThunk(
  'user/updateUser',
  async (data: Partial<TRegisterData>) => {
    const response = await updateUserApi(data);
    return response.user;
  }
);

// 5. Выход
export const logoutUser = createAsyncThunk('user/logoutUser', async () => {
  await logoutApi();
  setCookie('accessToken', '', { expires: new Date(0) });
  localStorage.removeItem('refreshToken');
});

type UserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  isLoading: boolean;
  isAuthSubmitting: boolean; // <-- НОВОЕ: блокировка повторной отправки
  error: string | null;
  updateRequestId: string | null;
  authRequestId: string | null;
};

const initialState: UserState = {
  user: null,
  isAuthChecked: false,
  isLoading: false,
  isAuthSubmitting: false, // <-- НОВОЕ
  error: null,
  updateRequestId: null,
  authRequestId: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUser: (state) => {
      state.user = null;
    },
    markAuthChecked: (state) => {
      state.isAuthChecked = true;
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- ЛОГИН ---
      .addCase(loginUser.pending, (state) => {
        state.isAuthSubmitting = true;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isAuthSubmitting = false;
        state.authRequestId = null;
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isAuthSubmitting = false;
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка авторизации';
      })

      // --- РЕГИСТРАЦИЯ ---
      .addCase(registerUser.pending, (state) => {
        state.isAuthSubmitting = true;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isAuthSubmitting = false;
        state.authRequestId = null;
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isAuthSubmitting = false;
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка регистрации';
      })

      // --- ПОЛУЧЕНИЕ ПОЛЬЗОВАТЕЛЯ (С ЗАЩИТОЙ) ---
      .addCase(getUser.pending, (state, action) => {
        state.authRequestId = action.meta.requestId;
        state.isLoading = true;
      })
      .addCase(getUser.fulfilled, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.authRequestId = null;
        state.isLoading = false;
        state.user = action.payload.user;
        state.isAuthChecked = true;
      })
      .addCase(getUser.rejected, (state, action) => {
        if (state.authRequestId !== action.meta.requestId) return;
        state.authRequestId = null;
        state.isLoading = false;
        state.user = null;
        state.isAuthChecked = true;
      })

      // --- ОБНОВЛЕНИЕ ПОЛЬЗОВАТЕЛЯ (С ЗАЩИТОЙ) ---
      .addCase(updateUser.pending, (state, action) => {
        state.updateRequestId = action.meta.requestId;
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        if (state.updateRequestId !== action.meta.requestId) return;
        state.updateRequestId = null;
        state.isLoading = false;
        state.user = action.payload;
      })
      .addCase(updateUser.rejected, (state, action) => {
        if (state.updateRequestId !== action.meta.requestId) return;
        state.updateRequestId = null;
        state.isLoading = false;
        state.error = action.error.message ?? 'Ошибка обновления данных';
      })

      // --- ВЫХОД ---
      .addCase(logoutUser.fulfilled, (state) => {
        state.isAuthSubmitting = false;
        state.authRequestId = null;
        state.updateRequestId = null;
        state.user = null;
        state.isLoading = false;
      });
  },
});

export const { clearUser, markAuthChecked } = userSlice.actions;
export const userReducer = userSlice.reducer;
