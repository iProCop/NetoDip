import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Eye, EyeOff, Paperclip } from 'lucide-react';
import { managerApi } from '../../api';
import { fetchMe } from '../../store/authSlice';
import '../admin/admin-shared.css';
import '../admin/AdminSettingsPage.css';

export default function ManagerSettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    name: '',
    contactPhone: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        contactPhone: user.contactPhone || '',
        email: user.email || '',
        password: '',
      });
    }
  }, [user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: form.name,
        contactPhone: form.contactPhone,
        email: form.email,
      };
      if (form.password.trim()) payload.password = form.password;
      await managerApi.updateProfile(payload);
      await dispatch(fetchMe());
      setForm((prev) => ({ ...prev, password: '' }));
      setMessage('Изменения сохранены');
    } catch (err) {
      setMessage(err.message || 'Ошибка сохранения');
    }
  };

  return (
    <div className="admin-settings">
      <div className="admin-page__header">
        <h1 className="admin-page__title">Настройки</h1>
        <Link to="/manager" className="admin-btn admin-btn--accent">
          <ArrowLeft size={18} />
          Назад
        </Link>
      </div>

      {message && <p className="admin-message">{message}</p>}

      <form className="admin-settings__form" onSubmit={saveProfile}>
        <div className="admin-field">
          <label htmlFor="manager-settings-name">ФИО</label>
          <input
            id="manager-settings-name"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label htmlFor="manager-settings-phone">Телефон</label>
          <input
            id="manager-settings-phone"
            value={form.contactPhone}
            onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
          />
        </div>
        <div className="admin-field">
          <label htmlFor="manager-settings-email">Почта</label>
          <input
            id="manager-settings-email"
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="admin-field admin-settings__password">
          <label htmlFor="manager-settings-password">Пароль</label>
          <input
            id="manager-settings-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Оставьте пустым, если не меняете"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="button"
            className="admin-settings__toggle"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <div className="admin-settings__avatar">
          <p className="admin-settings__avatar-title">Аватар</p>
          <div className="admin-settings__avatar-preview">
            <img src="/assets/avatars/avatar 10.svg" alt="" />
          </div>
          <button type="button" className="admin-btn admin-btn--ghost" disabled>
            <Paperclip size={16} />
            Добавить фото
          </button>
        </div>

        <button type="submit" className="admin-btn admin-btn--accent admin-settings__submit">
          Сохранить изменения
        </button>
      </form>
    </div>
  );
}
