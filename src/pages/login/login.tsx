import { LoginUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useDispatch } from '../../services/store';
import { loginUser } from '../../services/userSlice';

import type { Location } from 'react-router-dom'; // <-- Импортируем тип

export const Login = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Безопасно получаем путь, откуда пришел пользователь
  const from = (location.state as { from?: Location })?.from?.pathname ?? '/';

  // 2. Делаем функцию асинхронной
  const handleSubmit = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();

    try {
      // 3. Ждем выполнения запроса
      await dispatch(loginUser({ email, password })).unwrap();
      // Перекидываем пользователя (используем void, так как navigate асинхронный)
      void navigate(from, { replace: true });
    } catch (err) {
      // 4. Безопасно обрабатываем ошибку
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Ошибка авторизации. Проверьте логин и пароль.';
      setErrorText(errorMessage);
    }
  };

  // 5. Создаем синхронную обертку для передачи в UI
  const onSubmit = (e: SyntheticEvent): void => {
    void handleSubmit(e);
  };

  return (
    <LoginUI
      errorText={errorText}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      handleSubmit={onSubmit} // <-- Передаем обертку
    />
  );
};
