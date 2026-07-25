import { Link } from 'react-router-dom';
import AccountLayout from '../components/AccountLayout';
import './AccountHomePage.css';

export default function AccountHomePage() {
  return (
    <AccountLayout>
      <div className="account-home">
        <h1 className="account-home__title">Добро пожаловать в личный кабинет!</h1>
        <p className="account-home__text">
          Здесь вы можете управлять бронированиями, просматривать историю выдач и обновлять
          личные данные.
        </p>

        <div className="account-home__summary">
          <p className="account-home__summary-text">
            Вы забронировали <strong>12</strong> книг, из них <strong>3</strong> активных
          </p>
        </div>

        <div className="account-home__actions">
          <Link to="/my-rentals" className="account-home__btn account-home__btn--accent">
            Перейти к броням
          </Link>
          <Link to="/search" className="account-home__btn account-home__btn--green">
            Найти книгу
          </Link>
        </div>
      </div>
    </AccountLayout>
  );
}
