import { BurgerConstructorElementUI } from '@ui';
import { memo } from 'react';

import { removeIngredient, moveUp, moveDown } from '../../services/constructorSlice';
// 1. Импортируем useDispatch и экшены из слайса конструктора
import { useDispatch } from '../../services/store';

import type { BurgerConstructorElementProps } from './type';

export const BurgerConstructorElement = memo(function BurgerConstructorElement({
  ingredient,
  index,
  totalItems,
}: BurgerConstructorElementProps): React.JSX.Element {
  const dispatch = useDispatch(); // 2. Получаем dispatch

  const handleMoveDown = (): void => {
    // 3. Вызываем экшен для перемещения вниз
    dispatch(moveDown(index));
  };

  const handleMoveUp = (): void => {
    // 4. Вызываем экшен для перемещения вверх
    dispatch(moveUp(index));
  };

  const handleClose = (): void => {
    // 5. Вызываем экшен для удаления (передаем уникальный id ингредиента)
    dispatch(removeIngredient(ingredient.id));
  };

  return (
    <BurgerConstructorElementUI
      ingredient={ingredient}
      index={index}
      totalItems={totalItems}
      handleMoveUp={handleMoveUp}
      handleMoveDown={handleMoveDown}
      handleClose={handleClose}
    />
  );
});
