import { Preloader, OrderInfoUI } from '@ui';
import { useMemo, useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';

import { useSelector } from '../../services/store';
import { getOrderByNumberApi } from '../../utils/burger-api';

import type { TIngredient, TOrder } from '@utils-types';

export const OrderInfo = (): React.JSX.Element => {
  const { number } = useParams();
  const location = useLocation();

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

  // Ревьювер: если мы на странице профиля, приоритет у profileOrders
  const isProfile = location.pathname.includes('/profile/orders');
  const currentOrders = isProfile ? profileOrders : orders;

  // 1. Ищем заказ в Redux
  const orderFromStore = currentOrders.find((order) => order.number === Number(number));

  // 2. Если заказа нет в Redux — делаем запрос к API
  useEffect(() => {
    if (!orderFromStore && number) {
      setIsFetching(true);
      // Используем void, чтобы линтер не ругался на плавающий промис
      void getOrderByNumberApi(Number(number))
        .then((res) => {
          // Обычно API возвращает { success: true, orders: [...] }
          if (res.success && res.orders && res.orders.length > 0) {
            setFetchedOrder(res.orders[0]);
          }
        })
        .catch((err) => {
          console.error('Ошибка загрузки заказа:', err);
        })
        .finally(() => {
          setIsFetching(false);
        });
    }
  }, [orderFromStore, number]);

  // Итоговые данные (из Redux или с сервера)
  const orderData = orderFromStore ?? fetchedOrder;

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

  // Если что-то грузится — показываем лоадер
  if (isIngredientsLoading || isFeedLoading || isFetching) {
    return <Preloader />;
  }

  // Если заказ не найден
  if (!orderInfo) {
    return <div className="text text_type_main-medium mt-10">Заказ не найден</div>;
  }

  // Возвращаем компонент (номер заказа будет в заголовке модалки, если мы ее открыли)
  return (
    <div className="mt-10">
      <OrderInfoUI orderInfo={orderInfo} />
    </div>
  );
};
