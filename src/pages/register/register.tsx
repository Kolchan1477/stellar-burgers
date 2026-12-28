import { RegisterUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useDispatch, useSelector } from '../../services/store';
import { registerUser } from '../../services/userSlice';

import type { Location } from 'react-router-dom';

export const Register = (): React.JSX.Element => {
  const [userName, setUserName] = useState('');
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

    const result = await dispatch(registerUser({ name: userName, email, password }));

    // Игнорируем отклонение по condition (повторное нажатие)
    if (registerUser.rejected.match(result) && result.meta.condition) {
      return;
    }

    if (registerUser.fulfilled.match(result)) {
      void navigate(from, { replace: true });
    } else {
      const errorMessage =
        result.error?.message ?? 'Ошибка регистрации. Попробуйте снова.';
      setErrorText(errorMessage);
    }
  };

  const onSubmit = (e: SyntheticEvent): void => {
    void handleSubmit(e);
  };

  return (
    <RegisterUI
      errorText={errorText}
      email={email}
      userName={userName}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      setUserName={setUserName}
      handleSubmit={onSubmit}
      isAuthSubmitting={isAuthSubmitting}
    />
  );
};
