import { BurgerIngredientUI } from '@ui';
import { useLocation } from 'react-router-dom';

import { addIngredient } from '../../services/constructorSlice';
import { useDispatch } from '../../services/store';

import type { TBurgerIngredientProps } from './type';

export const BurgerIngredient = ({
  ingredient,
  count,
}: TBurgerIngredientProps): React.JSX.Element => {
  const dispatch = useDispatch();
  const location = useLocation(); // <-- Получаем location для модалки

  const handleAdd = (): void => {
    dispatch(addIngredient(ingredient));
  };

  return (
    <BurgerIngredientUI
      ingredient={ingredient}
      count={count}
      locationState={{ background: location }} // <-- Передаем в UI
      handleAdd={handleAdd}
    />
  );
};
