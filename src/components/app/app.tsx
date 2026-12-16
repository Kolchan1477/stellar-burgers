import { AppHeader, Modal, IngredientDetails, OrderInfo } from '@components';
import {
  ConstructorPage,
  Feed,
  Login,
  Register,
  ForgotPassword,
  ResetPassword,
  Profile,
  ProfileOrders,
  NotFound404,
} from '@pages';
import { Preloader } from '@ui';
import { useEffect } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';

import { fetchIngredients } from '../../services/ingredientsSlice';
import { useDispatch, useSelector } from '../../services/store';
import { getUser, markAuthChecked } from '../../services/userSlice';
import { getCookie } from '../../utils/cookie';

import type React from 'react';
import type { Location } from 'react-router-dom';

import '../../index.css';

import styles from './app.module.css';

type TProtectedRouteProps = {
  children: React.ReactNode;
  onlyUnAuth?: boolean;
};

const ProtectedRoute = ({
  children,
  onlyUnAuth = false,
}: TProtectedRouteProps): React.JSX.Element => {
  const location = useLocation();
  const { user, isAuthChecked } = useSelector((state) => state.user);

  if (!isAuthChecked) {
    return <Preloader />;
  }

  if (!onlyUnAuth && !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (onlyUnAuth && user) {
    const from = (location.state as { from?: Location })?.from?.pathname ?? '/';
    return <Navigate to={from} replace />;
  }

  return <>{children}</>;
};

const App = (): React.JSX.Element => {
  const dispatch = useDispatch();

  useEffect(() => {
    void dispatch(fetchIngredients());

    const token = getCookie('accessToken');

    if (token) {
      void dispatch(getUser());
    } else {
      dispatch(markAuthChecked());
    }
  }, [dispatch]);

  return (
    <div className={styles.app}>
      <AppHeader />
      <RouteComponent />
    </div>
  );
};

export default App;

type TAppContentProps = {
  isLoading: boolean;
  error: string | null;
  children: React.ReactNode;
};

// AppContent теперь принимает children и используется только для зависимых маршрутов
const AppContent = ({
  isLoading,
  error,
  children,
}: TAppContentProps): React.JSX.Element => {
  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return <p className="text text_type_main-medium mt-10">Ошибка: {error}</p>;
  }

  return <>{children}</>;
};

const RouteComponent = (): React.JSX.Element => {
  const location = useLocation();
  const navigate = useNavigate();

  const background = (location.state as { background?: Location })?.background;

  const isLoading = useSelector((state) => state.ingredients.isLoading);
  const error = useSelector((state) => state.ingredients.error);

  const handleCloseModal = (): void => {
    void navigate(-1);
  };

  return (
    <>
      {/* ОСНОВНОЙ БЛОК МАРШРУТОВ */}
      <Routes location={background ?? location}>
        {/* Конструктор — зависит от ингредиентов */}
        <Route
          path="/"
          element={
            <AppContent isLoading={isLoading} error={error}>
              <ConstructorPage />
            </AppContent>
          }
        />

        {/* Лента — не зависит от ингредиентов */}
        <Route path="/feed" element={<Feed />} />

        {/* Авторизация — не зависит от ингредиентов */}
        <Route
          path="/login"
          element={
            <ProtectedRoute onlyUnAuth>
              <Login />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedRoute onlyUnAuth>
              <Register />
            </ProtectedRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <ProtectedRoute onlyUnAuth>
              <ForgotPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <ProtectedRoute onlyUnAuth>
              <ResetPassword />
            </ProtectedRoute>
          }
        />

        {/* Профиль — не зависит от ингредиентов */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/orders"
          element={
            <ProtectedRoute>
              <ProfileOrders />
            </ProtectedRoute>
          }
        />

        {/* Детали ингредиента — зависят от ингредиентов */}
        <Route
          path="/ingredients/:id"
          element={
            <AppContent isLoading={isLoading} error={error}>
              <IngredientDetails />
            </AppContent>
          }
        />

        {/* Детали заказа — OrderInfo сам проверяет загрузку ингредиентов */}
        <Route path="/feed/:number" element={<OrderInfo />} />
        <Route
          path="/profile/orders/:number"
          element={
            <ProtectedRoute>
              <OrderInfo />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound404 />} />
      </Routes>

      {/* СЛОЙ МОДАЛОК */}
      {background && (
        <Routes>
          <Route
            path="/ingredients/:id"
            element={
              <Modal title="Детали ингредиента" onClose={handleCloseModal}>
                <IngredientDetails />
              </Modal>
            }
          />
          <Route
            path="/feed/:number"
            element={
              <Modal title="Информация о заказе" onClose={handleCloseModal}>
                <OrderInfo />
              </Modal>
            }
          />
          <Route
            path="/profile/orders/:number"
            element={
              <ProtectedRoute>
                <Modal title="Информация о заказе" onClose={handleCloseModal}>
                  <OrderInfo />
                </Modal>
              </ProtectedRoute>
            }
          />
        </Routes>
      )}
    </>
  );
};
