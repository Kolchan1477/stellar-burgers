import {
  BurgerIcon,
  ListIcon,
  ProfileIcon,
  Logo,
} from '@krgaa/react-developer-burger-ui-components';
import clsx from 'clsx';
import { NavLink, useLocation } from 'react-router-dom'; // <-- 1. Добавили useLocation

import type { TAppHeaderUIProps } from './type';

import styles from './app-header.module.css';

export const AppHeaderUI = ({ userName }: TAppHeaderUIProps): React.JSX.Element => {
  // <-- 2. Заменили неявный возврат на блок
  const { pathname } = useLocation();

  // 3. Проверяем, что мы на главной ИЛИ на странице ингредиента
  const isConstructor = pathname === '/' || pathname.startsWith('/ingredients/');

  return (
    <header className={styles.header}>
      <nav className={`${styles.menu} p-4`}>
        <div className={styles.menu_part_left}>
          {/* 4. Для конструктора используем isActive || isConstructor */}
          <NavLink
            to="/"
            className={({ isActive }) =>
              clsx(styles.link, { [styles.link_active]: isActive || isConstructor })
            }
          >
            {({ isActive }) => {
              const active = isActive || isConstructor;
              return (
                <>
                  <BurgerIcon type={active ? 'primary' : 'secondary'} />
                  <p
                    className={clsx('text text_type_main-default ml-2 mr-10', {
                      text_color_inactive: !active,
                    })}
                  >
                    Конструктор
                  </p>
                </>
              );
            }}
          </NavLink>

          <NavLink
            to="/feed"
            className={({ isActive }) =>
              clsx(styles.link, { [styles.link_active]: isActive })
            }
          >
            {({ isActive }) => (
              <>
                <ListIcon type={isActive ? 'primary' : 'secondary'} />
                <p
                  className={clsx('text text_type_main-default ml-2', {
                    text_color_inactive: !isActive,
                  })}
                >
                  Лента заказов
                </p>
              </>
            )}
          </NavLink>
        </div>

        <div className={styles.logo}>
          <Logo className="" />
        </div>

        <div className={styles.link_position_last}>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              clsx(styles.link, { [styles.link_active]: isActive })
            }
          >
            {({ isActive }) => (
              <>
                <ProfileIcon type={isActive ? 'primary' : 'secondary'} />
                <p
                  className={clsx('text text_type_main-default ml-2', {
                    text_color_inactive: !isActive,
                  })}
                >
                  {userName ?? 'Личный кабинет'}
                </p>
              </>
            )}
          </NavLink>
        </div>
      </nav>
    </header>
  );
};
