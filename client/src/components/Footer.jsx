import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer" id="contacts">
      <div className="container footer-inner">
        <div className="footer-logo">ЛОГО</div>
        <div className="social-row">
          <a href="https://vk.com" className="social-btn" aria-label="VK">
            <img src="/assets/social-vk.svg" alt="" />
          </a>
          <a href="https://t.me" className="social-btn" aria-label="Telegram">
            <img src="/assets/social-telegram.svg" alt="" />
          </a>
          <a href="https://youtube.com" className="social-btn" aria-label="YouTube">
            <img src="/assets/social-youtube.svg" alt="" />
          </a>
          <a href="https://ok.ru" className="social-btn" aria-label="OK">
            <img src="/assets/social-odnoklassniki.svg" alt="" />
          </a>
        </div>
        <p className="footer-copy">© 2026 BookLib — агрегатор библиотек Москвы</p>
      </div>
    </footer>
  );
}
