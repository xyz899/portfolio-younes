import { identity, ui } from '../content';
import { useLanguage } from '../i18n';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>
          © {new Date().getFullYear()} {identity.fullName}
        </p>
        <p className="footer-made">{t(ui.footer.made)}</p>
        <a href="#top">{t(ui.footer.top)}</a>
      </div>
    </footer>
  );
}
