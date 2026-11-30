import { FaApple, FaGooglePlay } from "react-icons/fa";
import { Link } from "@/lib/router";
import { HERO_AUTH, STORE_LINKS } from "@/constants/landing";

const STORE_ICONS = { appstore: FaApple, playstore: FaGooglePlay };

/**
 * Log in / Register on top, App Store / Google Play below.
 * Rendered inside both hero layers; the clipped light copy is decorative (`decorative`), so it is
 * unfocusable and its CSS makes it click-through, leaving the dark copy as the real, clickable one.
 */
const HeroActions = ({ decorative = false }) => {
  const tab = decorative ? { tabIndex: -1 } : {};
  return (
    <div className="hero-actions">
      <div className="hero-row">
        <Link to="/register" className="hero-btn hero-btn-solid" {...tab}>
          {HERO_AUTH.register}
        </Link>
        <Link to="/login" className="hero-btn hero-btn-outline" {...tab}>
          {HERO_AUTH.login}
        </Link>
      </div>
      <div className="hero-row">
        {STORE_LINKS.map(({ id, href, eyebrow, label }) => {
          const Icon = STORE_ICONS[id];
          return (
            <a
              key={id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-btn hero-btn-store"
              {...tab}>
              <Icon className="hero-store-icon" aria-hidden="true" />
              <span className="hero-store-text">
                <small>{eyebrow}</small>
                <strong>{label}</strong>
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
};

export default HeroActions;
