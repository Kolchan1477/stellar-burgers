import { BurgerConstructorUI } from '@ui';
import { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { clearConstructor } from '../../services/constructorSlice';
import { createOrder, closeOrderModal } from '../../services/orderSlice';
import { useSelector, useDispatch } from '../../services/store';

import type { TConstructorIngredient } from '@utils-types';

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

  // 1. ОЧИЩАЕМ КОНСТРУКТОР ТОЛЬКО ПРИ УСПЕШНОМ ЗАКАЗЕ
  useEffect(() => {
    if (orderModalData) {
      dispatch(clearConstructor());
    }
  }, [orderModalData, dispatch]);

  const onOrderClick = (): void => {
    if (!constructorItems.bun || orderRequest) return;

    if (!user) {
      void navigate('/login');
      return;
    }

    const ingredientIds = [
      constructorItems.bun._id,
      ...constructorItems.ingredients.map((item: TConstructorIngredient) => item._id),
      constructorItems.bun._id,
    ];

    void dispatch(createOrder(ingredientIds));
  };

  // 2. ПРИ ЗАКРЫТИИ ОКНА ТОЛЬКО СБРАСЫВАЕМ ДАННЫЕ МОДАЛКИ
  const closeOrderModalHandler = (): void => {
    dispatch(closeOrderModal());
    // dispatch(clearConstructor()); <-- УБРАЛИ ОТСЮДА!
  };

  const price = useMemo(() => {
    return (
      (constructorItems.bun ? constructorItems.bun.price * 2 : 0) +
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
