import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearSession, logout } from '../store/authSlice';

export function useLogout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return async () => {
    dispatch(clearSession());
    navigate('/', { replace: true });
    try {
      await dispatch(logout()).unwrap();
    } catch {
      // Сессия уже сброшена на клиенте — игнорируем ошибку API
    }
  };
}
