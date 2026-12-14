import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { fetchProfileOrders } from '../../services/feedSlice';
import { useSelector, useDispatch } from '../../services/store';
import { ORDERS_REFRESH_INTERVAL_MS } from '../../utils/constants';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();

  const orders = useSelector((state) => state.feed.profileOrders);

  useEffect(() => {
    // 1. Загружаем историю при монтировании компонента
    void dispatch(fetchProfileOrders());

    // 2. Настраиваем автообновление каждые 15 секунд
    // Добавили : void для функции-коллбэка
    const interval = setInterval((): void => {
      void dispatch(fetchProfileOrders());
    }, ORDERS_REFRESH_INTERVAL_MS);

    // 3. Очищаем таймер при размонтировании
    // Добавили : void для функции очистки
    return (): void => {
      clearInterval(interval);
    };
  }, [dispatch]);

  return <ProfileOrdersUI orders={orders} />;
};
