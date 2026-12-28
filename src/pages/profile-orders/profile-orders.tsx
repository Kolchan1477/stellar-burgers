import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { fetchProfileOrders } from '../../services/feedSlice';
import { useSelector, useDispatch } from '../../services/store';
import { ORDERS_REFRESH_INTERVAL_MS } from '../../utils/constants';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.feed.profileOrders);
  const historyError = useSelector((state) => state.feed.historyError);
  const catalogError = useSelector((state) => state.ingredients.error); // <-- ДОБАВИЛИ

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const refresh = async (): Promise<void> => {
      await dispatch(fetchProfileOrders());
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

  return (
    <>
      {catalogError && (
        <p className="text text_type_main-default text_color_error mt-5">
          Не удалось загрузить ингредиенты: {catalogError}
        </p>
      )}
      {historyError && (
        <p className="text text_type_main-default text_color_error mt-5">
          {historyError}. Попробуйте позже.
        </p>
      )}
      <ProfileOrdersUI orders={orders} />
    </>
  );
};
