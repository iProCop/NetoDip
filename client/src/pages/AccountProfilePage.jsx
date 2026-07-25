import AccountLayout from '../components/AccountLayout';
import { useSelector } from 'react-redux';
import './AccountProfilePage.css';

export default function AccountProfilePage() {
  const { user } = useSelector((s) => s.auth);

  return (
    <AccountLayout>
      <div className="account-profile">
        <h1 className="account-profile__title">Личная информация</h1>

        <form className="account-profile__form">
          <div className="account-profile__field">
            <label htmlFor="profile-name">ФИО</label>
            <input id="profile-name" type="text" defaultValue={user?.name || ''} readOnly />
          </div>
          <div className="account-profile__field">
            <label htmlFor="profile-phone">Телефон</label>
            <input
              id="profile-phone"
              type="text"
              defaultValue={user?.contactPhone || ''}
              readOnly
            />
          </div>
          <div className="account-profile__field">
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" type="email" defaultValue={user?.email || ''} readOnly />
          </div>
          <div className="account-profile__field">
            <label htmlFor="profile-password">Пароль</label>
            <input id="profile-password" type="password" defaultValue="********" readOnly />
          </div>

          <div className="account-profile__avatar">
            <p className="account-profile__avatar-title">Аватар</p>
            <div className="account-profile__avatar-preview">
              <img src="/assets/avatars/avatar 1.svg" alt="" />
            </div>
            <button type="button" className="account-profile__avatar-btn" disabled>
              Загрузить фото
            </button>
          </div>

          <button type="button" className="account-profile__submit" disabled>
            Сохранить изменения
          </button>
        </form>
      </div>
    </AccountLayout>
  );
}
