import type { PageName } from "../../types/page";
import { useAuth } from "../../context/AuthContext";

interface NavigationProps {
  current: PageName;
  onNavigate: (page: PageName) => void;
}

function Navigation({ current, onNavigate }: NavigationProps) {
  const { user, logout } = useAuth();

  return (
    <nav className="menu">
      <button
        type="button"
        aria-current={current === "home" ? "page" : undefined}
        onClick={() => onNavigate("home")}
      >
        Ana Sayfa
      </button>
      <button
        type="button"
        aria-current={current === "events" ? "page" : undefined}
        onClick={() => onNavigate("events")}
      >
        Etkinlikler
      </button>
      {user && (
        <button
          type="button"
          aria-current={current === "admin" ? "page" : undefined}
          onClick={() => onNavigate("admin")}
        >
          Yönetim
        </button>
      )}
      {user ? (
        <>
          <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#1e293b", padding: "0 0.4rem" }}>
            {user.name}
          </span>
          <button
            type="button"
            onClick={() => {
              logout();
              onNavigate("home");
            }}
          >
            Çıkış
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            aria-current={current === "login" ? "page" : undefined}
            onClick={() => onNavigate("login")}
          >
            Giriş
          </button>
          <button
            type="button"
            aria-current={current === "register" ? "page" : undefined}
            onClick={() => onNavigate("register")}
          >
            Kayıt Ol
          </button>
        </>
      )}
    </nav>
  );
}

export default Navigation;