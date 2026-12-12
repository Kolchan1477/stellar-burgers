import {
  BurgerIcon,
  ListIcon,
  ProfileIcon,
  Logo,
} from '@krgaa/react-developer-burger-ui-components';
import { NavLink } from 'react-router-dom'; // <-- 1. ДОБАВЛЯЕМ ИМПОРТ

import type { TAppHeaderUIProps } from './type';

import styles from './app-header.module.css';

export const AppHeaderUI = ({ userName }: TAppHeaderUIProps): React.JSX.Element => (
  <header className={styles.header}>
    <nav className={`${styles.menu} p-4`}>
      <div className={styles.menu_part_left}>
        {/* 2. Оборачиваем в NavLink для перехода на главную */}
        <NavLink to="/" className={styles.link}>
          <BurgerIcon type={'primary'} />
          <p className="text text_type_main-default ml-2 mr-10">Конструктор</p>
        </NavLink>

        {/* 3. Оборачиваем в NavLink для перехода в ленту */}
        <NavLink to="/feed" className={styles.link}>
          <ListIcon type={'primary'} />
          <p className="text text_type_main-default ml-2">Лента заказов</p>
        </NavLink>
      </div>
      <div className={styles.logo}>
        <Logo className="" />
      </div>
      <div className={styles.link_position_last}>
        {/* 4. Оборачиваем в NavLink для перехода в профиль */}
        <NavLink to="/profile" className={styles.link}>
          <ProfileIcon type={'primary'} />
          <p className="text text_type_main-default ml-2">
            {userName ?? 'Личный кабинет'}
          </p>
        </NavLink>
      </div>
    </nav>
  </header>
);
