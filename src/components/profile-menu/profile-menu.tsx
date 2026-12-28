import { ProfileMenuUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch } from '../../services/store';
import { logoutUser } from '../../services/userSlice';

export const ProfileMenu = (): React.JSX.Element => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  //  Делаем функцию асинхронной
  const handleLogout = async (): Promise<void> => {
    try {
      //  Ждем завершения запроса к серверу
      await dispatch(logoutUser()).unwrap();
      //  Только после успеха перекидываем на логин
      void navigate('/login');
    } catch (err) {
      console.error('Ошибка выхода:', err);
    }
  };

  //  Создаем синхронную обертку для UI
  const onLogoutClick = (): void => {
    void handleLogout();
  };

  return <ProfileMenuUI handleLogout={onLogoutClick} pathname={pathname} />;
};
