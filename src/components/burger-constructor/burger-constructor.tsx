import { BurgerConstructorUI } from '@ui';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { createOrder, closeOrderModal } from '../../services/orderSlice';
import { useSelector, useDispatch } from '../../services/store';

import type { TConstructorIngredient } from '@utils-types';

export const BurgerConstructor = (): React.JSX.Element | null => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const bun = useSelector((state) => state.burgerConstructor.bun);
  const ingredients = useSelector((state) => state.burgerConstructor.ingredients);
  const orderState = useSelector((state) => state.order);
  const user = useSelector((state) => state.user.user);

  const constructorItems = {
    bun: bun ?? null,
    ingredients: ingredients ?? [],
  };

  const orderRequest = orderState?.orderRequest ?? false;
  const orderModalData = orderState?.orderModalData ?? null;

  const onOrderClick = (): void => {
    // 1. СНАЧАЛА проверяем авторизацию
    if (!user) {
      void navigate('/login');
      return;
    }

    // 2. Затем проверяем наличие булки и текущей загрузки
    if (!bun || orderRequest) return;

    const ingredientIds = [
      bun._id,
      ...ingredients.map((item: TConstructorIngredient) => item._id),
      bun._id,
    ];

    void dispatch(createOrder(ingredientIds));
  };

  const closeOrderModalHandler = (): void => {
    dispatch(closeOrderModal());
  };

  const price = useMemo(() => {
    return (
      (bun ? bun.price * 2 : 0) +
      ingredients.reduce((s: number, v: TConstructorIngredient) => s + v.price, 0)
    );
  }, [bun, ingredients]);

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
