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

  const {
    orders,
    profileOrders,
    isLoading: isFeedLoading,
  } = useSelector((state) => state.feed);
  const { ingredients, isLoading: isIngredientsLoading } = useSelector(
    (state) => state.ingredients
  );

  const [fetchedOrder, setFetchedOrder] = useState<TOrder | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  // Приоритет: если мы на /profile/orders, ищем в profileOrders
  const isProfile = location.pathname.includes('/profile/orders');
  const currentOrders = isProfile ? profileOrders : orders;

  // 1. Ищем заказ в Redux
  const orderFromStore = currentOrders.find((order) => order.number === Number(number));

  // 2. Если заказа нет в Redux — запрашиваем через Thunk
  useEffect(() => {
    if (orderFromStore || !number) {
      setIsFetching(false);
      return;
    }

    let active = true;
    setFetchedOrder(null);
    setIsFetching(true);

    // Используем .unwrap() для получения чистого payload
    void dispatch(loadOrder(Number(number)))
      .unwrap()
      .then((order) => {
        if (active) setFetchedOrder(order ?? null);
      })
      .catch(() => {
        if (active) setFetchedOrder(null);
      })
      .finally(() => {
        if (active) setIsFetching(false);
      });

    return (): void => {
      active = false;
    };
  }, [dispatch, number, orderFromStore]);

  // Итоговые данные: из Redux или с сервера, но только если номер совпадает с URL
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

  // Прелоадер только если данных нет и идёт загрузка
  if (!orderInfo && (isIngredientsLoading || isFeedLoading || isFetching)) {
    return <Preloader />;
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
