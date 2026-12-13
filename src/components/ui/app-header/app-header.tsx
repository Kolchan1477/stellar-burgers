import {
  BurgerIcon,
  ListIcon,
  ProfileIcon,
  Logo,
} from '@krgaa/react-developer-burger-ui-components';
import clsx from 'clsx'; // <-- 1. Импортируем clsx
import { NavLink } from 'react-router-dom';

import type { TAppHeaderUIProps } from './type';

import styles from './app-header.module.css';

export const AppHeaderUI = ({ userName }: TAppHeaderUIProps): React.JSX.Element => (
  <header className={styles.header}>
    <nav className={`${styles.menu} p-4`}>
      <div className={styles.menu_part_left}>
        {/* 2. Добавляем проверку isActive для Конструктора */}
        <NavLink
          to="/"
          className={({ isActive }) =>
            clsx(styles.link, { [styles.link_active]: isActive })
          }
        >
          {({ isActive }) => (
            <>
              <BurgerIcon type={isActive ? 'primary' : 'secondary'} />
              <p
                className={clsx('text text_type_main-default ml-2 mr-10', {
                  text_color_inactive: !isActive,
                })}
              >
                Конструктор
              </p>
            </>
          )}
        </NavLink>

        {/* 3. То же самое для Ленты заказов */}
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
        {/* 4. То же самое для Личного кабинета */}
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
