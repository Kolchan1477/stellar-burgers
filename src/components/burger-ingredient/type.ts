import type { TIngredient } from '@utils-types';
import type { Location } from 'react-router-dom';

export type TBurgerIngredientProps = {
  ingredient: TIngredient;
  count: number;
  locationState?: { background: Location };
  // Добавляем эту строку, чтобы TypeScript знал о функции добавления
  handleAdd?: () => void;
};
