import { Preloader, OrderInfoUI } from '@ui';
import { useMemo, useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';

import { loadOrder } from '../../services/orderSlice';
import { useSelector, useDispatch } from '../../services/store';

import type { TIngredient, TOrder } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const { number } = useParams();
  const location = useLocation();
  const dispatch = useDispatch();

  const { orders, profileOrders, isFeedLoading } = useSelector((state) => state.feed);
  const {
    ingredients,
    isLoading: isIngredientsLoading,
    error: catalogError, // <-- ДОБАВИЛИ
  } = useSelector((state) => state.ingredients);

  const [fetchedOrder, setFetchedOrder] = useState<TOrder | null>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const isProfile = location.pathname.includes('/profile/orders');
  const currentOrders = isProfile ? profileOrders : orders;

  const orderFromStore = currentOrders.find((order) => order.number === Number(number));

  useEffect(() => {
    if (orderFromStore || !number) {
      setIsFetching(false);
      setFetchError(null);
      return;
    }

    let active = true;
    setFetchedOrder(null);
    setFetchError(null);
    setIsFetching(true);

    void dispatch(loadOrder(Number(number)))
      .unwrap()
      .then((order) => {
        if (active) setFetchedOrder(order ?? null);
      })
      .catch((err: unknown) => {
        if (active) {
          setFetchedOrder(null);
          setFetchError(
            err instanceof Error ? err.message : 'Не удалось загрузить заказ'
          );
        }
      })
      .finally(() => {
        if (active) setIsFetching(false);
      });

    return (): void => {
      active = false;
    };
  }, [dispatch, number, orderFromStore]);

  const orderData =
    orderFromStore ?? (fetchedOrder?.number === Number(number) ? fetchedOrder : null);

  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);
    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item: string) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = { ...ingredient, count: 1 };
          }
        } else {
          acc[item].count++;
        }
        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return { ...orderData, ingredientsInfo, date, total };
  }, [orderData, ingredients]);

  if (!orderInfo && (isIngredientsLoading || isFeedLoading || isFetching)) {
    return <Preloader />;
  }

  // <-- ДОБАВИЛИ: ошибка каталога
  if (catalogError) {
    return (
      <div className="text text_type_main-medium mt-10">
        Не удалось загрузить ингредиенты: {catalogError}
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="text text_type_main-medium mt-10">
        Не удалось загрузить заказ: {fetchError}
      </div>
    );
  }

  if (!orderInfo) {
    return <div className="text text_type_main-medium mt-10">Заказ не найден</div>;
  }

  return (
    <div className="mt-10">
      <OrderInfoUI orderInfo={orderInfo} />
    </div>
  );
};
