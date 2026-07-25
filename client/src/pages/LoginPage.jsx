import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff } from 'lucide-react';
import { clearError, login } from '../store/authSlice';
import '../components/AuthModal.css';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', password: '' });
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    const result = await dispatch(login(form));
    if (login.fulfilled.match(result)) {
      const role = result.payload.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'manager') navigate('/manager');
      else navigate('/');
    }
  };

  return (
    <div className="modal-overlay">
      <div className="auth-modal">
        <button type="button" className="modal-close" onClick={() => navigate('/')}>
          ×
        </button>

        <div className="auth-modal__inner">
          <h2 className="auth-modal__title">Вход</h2>

          <form className="auth-modal__form" onSubmit={handleSubmit}>
          <div className="auth-modal__field">
            <label htmlFor="login-name">ФИО</label>
            <input
              id="login-name"
              type="text"
              required
              placeholder="Иван Клиентов"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="auth-modal__field auth-modal__field--password">
            <label htmlFor="login-password">Пароль</label>
            <input
              id="login-password"
              type={showPass ? 'text' : 'password'}
              required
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
            <button type="submit" className="btn-auth-submit">
              Войти
            </button>
          </div>
          </form>

          <p className="auth-modal__footer">
            Нет аккаунта,{' '}
            <Link to="/register">зарегистрироваться</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
