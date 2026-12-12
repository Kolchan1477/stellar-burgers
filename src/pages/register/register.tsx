import { RegisterUI } from '@ui-pages';
import { type SyntheticEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useDispatch } from '../../services/store';
import { registerUser } from '../../services/userSlice';

export const Register = (): React.JSX.Element => {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorText, setErrorText] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Оставляем функцию асинхронной внутри
  const handleSubmit = async (e: SyntheticEvent): Promise<void> => {
    e.preventDefault();

    try {
      await dispatch(registerUser({ name: userName, email, password })).unwrap();
      // Линтер требует использовать void, если мы не ждем выполнения navigate
      void navigate('/', { replace: true });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Ошибка регистрации. Попробуйте снова.';
      setErrorText(errorMessage);
    }
  };

  // Создаем синхронную обертку для передачи в UI
  const onSubmit = (e: SyntheticEvent): void => {
    void handleSubmit(e); // Явно указываем, что запускаем промис и не ждем его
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
      handleSubmit={onSubmit} // <-- Передаем синхронную обертку
    />
  );
};
