import { ProfileMenuUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import { useDispatch } from '../../services/store';
import { logout } from '../../services/userSlice';

export const ProfileMenu = (): React.JSX.Element => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = (): void => {
    // 1. Очищаем данные пользователя и токены
    dispatch(logout());
    // 2. Перенаправляем на страницу авторизации
    void navigate('/login'); // <-- Добавили void
  };

  return <ProfileMenuUI handleLogout={handleLogout} pathname={pathname} />;
};
