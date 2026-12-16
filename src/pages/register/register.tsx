import { RegisterUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { useDispatch } from '../../services/store';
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

  //  Достаем путь, откуда пришел пользователь (или '/' по умолчанию)
  const from = (location.state as { from?: Location })?.from?.pathname ?? '/';

  const handleSubmit = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();

    try {
      await dispatch(registerUser({ name: userName, email, password })).unwrap();
      // Возвращаем на from вместо жесткого '/'
      void navigate(from, { replace: true });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Ошибка регистрации. Попробуйте снова.';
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
    />
  );
};
