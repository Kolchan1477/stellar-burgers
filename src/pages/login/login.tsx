import { LoginUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useDispatch, useSelector } from '../../services/store';
import { loginUser } from '../../services/userSlice';

import type { Location } from 'react-router-dom';

export const Login = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Достаем флаг отправки из Redux
  const isAuthSubmitting = useSelector((state) => state.user.isAuthSubmitting);

  const from = (location.state as { from?: Location })?.from?.pathname ?? '/';

  const handleSubmit = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();

    const result = await dispatch(loginUser({ email, password }));

    // Игнорируем отклонение по condition (повторное нажатие)
    if (loginUser.rejected.match(result) && result.meta.condition) {
      return;
    }

    if (loginUser.fulfilled.match(result)) {
      void navigate(from, { replace: true });
    } else {
      const errorMessage =
        result.error?.message ?? 'Ошибка авторизации. Проверьте логин и пароль.';
      setErrorText(errorMessage);
    }
  };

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
      handleSubmit={onSubmit}
      isAuthSubmitting={isAuthSubmitting}
    />
  );
};
