import { Preloader, IngredientDetailsUI } from '@ui';
import { useParams, useLocation } from 'react-router-dom';

import { useSelector } from '../../services/store';

import type { Location } from 'react-router-dom';

export const IngredientDetails = (): React.JSX.Element => {
  const { id } = useParams();
  const location = useLocation();

  // Проверяем, открыта ли модалка (есть ли background в state)
  const background = (location.state as { background?: Location })?.background;

  // Достаем ингредиенты и статус загрузки
  const { ingredients, isLoading } = useSelector((state) => state.ingredients);

  // Ищем ингредиент
  const ingredientData = ingredients.find((item) => item._id === id);

  if (isLoading) {
    return <Preloader />;
  }

  if (!ingredientData) {
    return <div className="text text_type_main-medium mt-10">Ингредиент не найден</div>;
  }

  // Если мы в модалке (есть background) — не дублируем заголовок
  if (background) {
    return <IngredientDetailsUI ingredientData={ingredientData} />;
  }

  // Если прямой переход — показываем заголовок и контейнер
  return (
    <div className="mt-10">
      <h2 className="text text_type_main-large mb-5">Детали ингредиента</h2>
      <IngredientDetailsUI ingredientData={ingredientData} />
    </div>
  );
};
