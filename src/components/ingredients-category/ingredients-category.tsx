import { IngredientsCategoryUI } from '@ui';
import { useMemo } from 'react';

import { useSelector } from '../../services/store';

import type { TIngredientsCategoryProps } from './type';
import type { TIngredient } from '@utils-types';

export const IngredientsCategory = ({
  title,
  titleRef,
  ingredients,
  ref,
  handleAdd,
}: TIngredientsCategoryProps): React.JSX.Element => {
  // Берем конструктор из Redux (ИСПРАВЛЕНО: burgerConstructor вместо constructor)
  const burgerConstructor = useSelector((state) => state.burgerConstructor);

  const ingredientsCounters = useMemo(() => {
    const counters: Record<string, number> = {};

    // ЗАЩИТА: если конструктора нет, возвращаем пустые счетчики
    if (!burgerConstructor) return counters;

    const { bun, ingredients: constructorIngredients } = burgerConstructor;

    // ЗАЩИТА: проверяем, что массив ингредиентов существует
    if (Array.isArray(constructorIngredients)) {
      constructorIngredients.forEach((ingredient: TIngredient) => {
        if (!counters[ingredient._id]) counters[ingredient._id] = 0;
        counters[ingredient._id]++;
      });
    }

    if (bun) counters[bun._id] = 2;

    return counters;
  }, [burgerConstructor]);

  return (
    <IngredientsCategoryUI
      title={title}
      titleRef={titleRef}
      ingredients={ingredients}
      ingredientsCounters={ingredientsCounters}
      ref={ref}
      handleAdd={handleAdd}
    />
  );
};
