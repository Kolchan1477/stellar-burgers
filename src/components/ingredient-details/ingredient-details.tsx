import { Preloader, IngredientDetailsUI } from '@ui';
import { useParams } from 'react-router-dom'; // <-- Добавили useParams

import { useSelector } from '../../services/store'; // <-- Добавили useSelector

export const IngredientDetails = (): React.JSX.Element => {
  // 1. Получаем id ингредиента из URL (например, /ingredients/643d...)
  const { id } = useParams();

  // 2. Достаем все ингредиенты из стора и ищем нужный по id
  const ingredientData = useSelector((state) =>
    state.ingredients.ingredients.find((item) => item._id === id)
  );

  // Если ингредиент еще не загрузился или его нет — показываем прелоадер
  if (!ingredientData) {
    return <Preloader />;
  }

  return <IngredientDetailsUI ingredientData={ingredientData} />;
};
