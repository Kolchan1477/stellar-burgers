import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect, useRef } from 'react';

import { fetchFeeds } from '../../services/feedSlice';
import { useSelector, useDispatch } from '../../services/store';
import { ORDERS_REFRESH_INTERVAL_MS } from '../../utils/constants';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.feed.orders);
  const isLoading = useSelector((state) => state.feed.isFeedLoading);
  // Ref для отслеживания, идет ли сейчас загрузка (чтобы не запускать фоновый запрос поверх ручного)
  const isLoadingRef = useRef(isLoading);

  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds());
  };

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const refresh = async (): Promise<void> => {
      // Пропускаем фоновый запуск, если уже идет загрузка
      if (!isLoadingRef.current) {
        await dispatch(fetchFeeds());
      }
      if (!stopped) {
        timer = setTimeout(() => void refresh(), ORDERS_REFRESH_INTERVAL_MS);
      }
    };

    // Первый запуск
    void refresh();

    return (): void => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [dispatch]);

  // Показываем прелоадер только при первой загрузке (когда данных нет)
  if (!orders.length && isLoading) {
    return <Preloader />;
  }

  return <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />;
};
