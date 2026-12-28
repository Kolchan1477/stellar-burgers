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
  const feedError = useSelector((state) => state.feed.feedError);
  const catalogError = useSelector((state) => state.ingredients.error); // <-- ДОБАВИЛИ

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
      if (!isLoadingRef.current) {
        await dispatch(fetchFeeds());
      }
      if (!stopped) {
        timer = setTimeout(() => void refresh(), ORDERS_REFRESH_INTERVAL_MS);
      }
    };

    void refresh();

    return (): void => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [dispatch]);

  if (!orders.length && isLoading) {
    return <Preloader />;
  }

  return (
    <>
      {catalogError && (
        <p className="text text_type_main-default text_color_error mt-5">
          Не удалось загрузить ингредиенты: {catalogError}
        </p>
      )}
      {feedError && (
        <p className="text text_type_main-default text_color_error mt-5">
          {feedError}. Нажмите «Обновить», чтобы повторить.
        </p>
      )}
      <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />
    </>
  );
};
