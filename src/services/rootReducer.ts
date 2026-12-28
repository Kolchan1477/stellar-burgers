// src/services/rootReducer.ts
import { combineReducers } from '@reduxjs/toolkit';

import { constructorReducer } from './constructorSlice'; // Импортируем
import { feedReducer } from './feedSlice';
import { ingredientsReducer } from './ingredientsSlice';
import { orderReducer } from './orderSlice'; // Импортируем
import { userReducer } from './userSlice';

export const rootReducer = combineReducers({
  ingredients: ingredientsReducer,
  user: userReducer,
  burgerConstructor: constructorReducer, // Добавляем
  order: orderReducer,
  feed: feedReducer, // Добавляем
});
