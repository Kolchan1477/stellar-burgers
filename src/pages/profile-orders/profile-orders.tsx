import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { fetchProfileOrders } from '../../services/feedSlice';
import { useSelector, useDispatch } from '../../services/store';
import { ORDERS_REFRESH_INTERVAL_MS } from '../../utils/constants';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.feed.profileOrders);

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

  return <ProfileOrdersUI orders={orders} />;
};
