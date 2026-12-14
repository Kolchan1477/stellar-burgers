import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { fetchFeeds } from '../../services/feedSlice';
import { useSelector, useDispatch } from '../../services/store';
import { ORDERS_REFRESH_INTERVAL_MS } from '../../utils/constants';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.feed.orders);
  const isLoading = useSelector((state) => state.feed.isLoading);

  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds());
  };

  useEffect(() => {
    // 1. Загружаем при входе
    void dispatch(fetchFeeds());

    // 2. Настраиваем автообновление каждые 15 секунд
    const interval = setInterval((): void => {
      void dispatch(fetchFeeds());
    }, ORDERS_REFRESH_INTERVAL_MS);

    // 3. Очищаем таймер при уходе со страницы
    return (): void => {
      clearInterval(interval);
    };
  }, [dispatch]);

  // Если данные есть, кнопка "Обновить" просто обновляет их в фоне.
  if (!orders.length && isLoading) {
    return <Preloader />;
  }

  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
