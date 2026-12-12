import { FeedInfoUI } from '@ui';

import { useSelector } from '../../services/store';

import type { TFeedState } from '@utils-types'; // <-- 1. Импортируем тип

// 2. Указываем тип возвращаемого значения
export const FeedInfo = (): React.JSX.Element => {
  const { orders, total, totalToday } = useSelector((state) => state.feed);

  const readyOrders = orders
    .filter((order) => order.status === 'done')
    .map((order) => order.number);

  const pendingOrders = orders
    .filter((order) => order.status === 'pending' || order.status === 'created')
    .map((order) => order.number);

  // 3. Создаем объект feed и приводим его к нужному типу (без any)
  const feedData: TFeedState = {
    total,
    totalToday,
    orders,
    isLoading: false,
    error: null,
  };

  return (
    <FeedInfoUI
      feed={feedData} // <-- Передаем объект правильного типа
      readyOrders={readyOrders}
      pendingOrders={pendingOrders}
    />
  );
};
