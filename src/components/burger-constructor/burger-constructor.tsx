// src/components/burger-constructor/burger-constructor.tsx
import { BurgerConstructorUI } from '@ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { clearConstructor } from '../../services/constructorSlice';
import { createOrder, closeOrderModal } from '../../services/orderSlice';
import { useSelector, useDispatch } from '../../services/store';

import type { TConstructorIngredient } from '@utils-types'; // <-- Импортируем тип

export const BurgerConstructor = (): React.JSX.Element | null => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const rawConstructorItems = useSelector((state) => state.burgerConstructor);
  const orderState = useSelector((state) => state.order);
  const user = useSelector((state) => state.user.user);

  const constructorItems = {
    bun: rawConstructorItems?.bun ?? null,
    ingredients: rawConstructorItems?.ingredients ?? [],
  };

  const orderRequest = orderState?.orderRequest ?? false;
  const orderModalData = orderState?.orderModalData ?? null;

  // 1. Указываем возвращаемый тип void
  const onOrderClick = (): void => {
    if (!constructorItems.bun || orderRequest) return;

    if (!user) {
      // 2. Добавляем void для navigate
      void navigate('/login');
      return;
    }

    const ingredientIds = [
      constructorItems.bun._id,
      ...constructorItems.ingredients.map((item: TConstructorIngredient) => item._id), // <-- Типизируем item
      constructorItems.bun._id,
    ];

    // 3. Добавляем void для dispatch
    void dispatch(createOrder(ingredientIds));
  };

  // 4. Указываем возвращаемый тип void
  const closeOrderModalHandler = (): void => {
    dispatch(closeOrderModal());
    dispatch(clearConstructor());
  };

  const price = useMemo(() => {
    return (
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
      // 5. Заменяем any на TConstructorIngredient
      constructorItems.ingredients.reduce(
        (s: number, v: TConstructorIngredient) => s + v.price,
        0
      )
    );
  }, [constructorItems]);

  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModalHandler}
    />
  );
};
