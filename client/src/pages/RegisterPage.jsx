import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { authApi } from '../api';
import '../components/AuthModal.css';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    contactPhone: '',
  });
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await authApi.register(form);
      navigate('/login');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="auth-modal auth-modal--register">
        <button type="button" className="modal-close" onClick={() => navigate('/')}>
          ×
        </button>

        <div className="auth-modal__inner">
          <h2 className="auth-modal__title">Регистрация</h2>

          <form className="auth-modal__form" onSubmit={handleSubmit}>
            <div className="auth-modal__field">
              <label htmlFor="register-name">ФИО</label>
              <input
                id="register-name"
                type="text"
                required
                placeholder="Иван Клиентов"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="auth-modal__field">
              <label htmlFor="register-email">Почта</label>
              <input
                id="register-email"
                type="email"
                required
                placeholder="example@gmail.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="auth-modal__field auth-modal__field--password">
              <label htmlFor="register-password">Пароль</label>
              <input
                id="register-password"
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Введите пароль"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <button
                type="button"
                className="auth-modal__password-toggle"
                onClick={() => setShowPass(!showPass)}
                aria-label={showPass ? 'Скрыть пароль' : 'Показать пароль'}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {error && <p className="auth-modal__error">{error}</p>}

            <div className="auth-modal__submit-wrap">
              <button type="submit" className="btn-auth-submit btn-auth-submit--wide">
                Зарегистрироваться
              </button>
            </div>
          </form>

          <p className="auth-modal__footer">
            Уже есть аккаунт, <Link to="/login">войти</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
