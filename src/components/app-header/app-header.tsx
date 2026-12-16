import { AppHeaderUI } from '@ui';

import { useSelector } from '../../services/store';

export const AppHeader = (): React.JSX.Element => {
  // Достаем пользователя из стора
  const user = useSelector((state) => state.user.user);

  // Берем имя, если пользователь есть (иначе undefined)
  const userName = user ? user.name : undefined;

  return <AppHeaderUI userName={userName} />;
};
