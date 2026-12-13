import { Preloader, IngredientDetailsUI } from '@ui';
import { useParams } from 'react-router-dom';

import { useSelector } from '../../services/store';

export const IngredientDetails = (): React.JSX.Element => {
  const { id } = useParams();

  // 1. Достаем и ингредиенты, и статус загрузки
  const { ingredients, isLoading } = useSelector((state) => state.ingredients);

  // 2. Ищем ингредиент
  const ingredientData = ingredients.find((item) => item._id === id);

  // 3. Если идет загрузка — показываем лоадер
  if (isLoading) {
    return <Preloader />;
  }

  // 4. Если загрузка прошла, но ингредиента нет — показываем ошибку (или NotFound)
  if (!ingredientData) {
    return <div className="text text_type_main-medium mt-10">Ингредиент не найден</div>;
  }

  // 5. Оборачиваем в контейнер для красивого отображения (если это отдельная страница)
  return (
    <div className="mt-10">
      <h2 className="text text_type_main-large mb-5">Детали ингредиента</h2>
      <IngredientDetailsUI ingredientData={ingredientData} />
    </div>
  );
};
