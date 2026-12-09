import { useState, useEffect } from "react";
// @ts-ignore
import "./App.css";
import type { PageName } from "./types/page";
import type { CampusEvent } from "./types/campus-event";
import { useAuth } from "./context/AuthContext";
import { useEvents } from "./context/EventsContext";
import { registerUser } from "./api/auth-service";
import { getEventById } from "./api/event-service";
import { getErrorMessage } from "./api/client";
import { formatDate } from "./utils/format-date";

import Header from "./components/layout/Header";
import Navigation from "./components/layout/Navigation";
import Footer from "./components/layout/Footer";

import EventList from "./components/events/EventList";
import EventFilter from "./components/events/EventFilter";
import EventDetail from "./components/events/EventDetail";
import EventForm from "./components/forms/EventForm";

export default function App() {
  const { user, login } = useAuth();
  const {
    events,
    upcomingEvents,
    loading,
    error,
    fetchEvents,
    addEvent,
    editEvent,
    removeEvent,
  } = useEvents();

  const [page, setPage] = useState<PageName | "forgot">("home");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailEvent, setDetailEvent] = useState<CampusEvent | undefined>(undefined);
  const [detailLoading, setDetailLoading] = useState(false);

  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<string>("");

  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formApiError, setFormApiError] = useState<string | null>(null);
  const [adminMessage, setAdminMessage] = useState<string | null>(null);

  // Kayıt Ol form durumları
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [regConfirmPass, setRegConfirmPass] = useState("");
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [regApiError, setRegApiError] = useState<string | null>(null);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  // Giriş Yap form durumları
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});
  const [loginApiError, setLoginApiError] = useState<string | null>(null);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Şifre sıfırlama form durumları
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotErrors, setForgotErrors] = useState<Record<string, string>>({});
  const [forgotSuccess, setForgotSuccess] = useState(false);

  function go(next: PageName | "forgot", id: string | null = null) {
    if ((next === "admin" || next === "add" || next === "update") && !user) {
      setPage("login");
      setLoginApiError("Bu sayfaya erişmek için giriş yapmalısınız.");
      return;
    }

    setPage(next);
    setSelectedId(id);
    setRegisterSuccess(false);
    setForgotSuccess(false);
    setRegErrors({});
    setLoginErrors({});
    setForgotErrors({});
    setRegApiError(null);
    setLoginApiError(null);
    setFormApiError(null);
    setAdminMessage(null);
  }

  useEffect(() => {
    document.title = `Kampüs Etkinlikleri — ${page}`;
  }, [page]);

  // Sunucu tarafı arama ve kategori filtreleme
  useEffect(() => {
    if (page === "events") {
      const timer = setTimeout(() => {
        fetchEvents({ search: searchText, category });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [page, searchText, category, fetchEvents]);

  // Detay veya güncelleme sayfasında etkinliği API'den taze çek
  useEffect(() => {
    if ((page === "detail" || page === "update") && selectedId) {
      const existing = events.find((e) => e._id === selectedId);
      if (existing) setDetailEvent(existing);

      setDetailLoading(true);
      getEventById(selectedId)
        .then((ev) => setDetailEvent(ev))
        .catch(() => setDetailEvent(undefined))
        .finally(() => setDetailLoading(false));
    }
  }, [page, selectedId, events]);

  // ETKİNLİK SİLME (API DELETE)
  const handleDelete = async (id: string) => {
    if (!window.confirm("Bu etkinliği silmek istediğinizden emin misiniz?")) return;
    setAdminMessage(null);
    try {
      await removeEvent(id);
      setAdminMessage("Etkinlik başarıyla silindi.");
    } catch (err) {
      setAdminMessage(getErrorMessage(err));
    }
  };

  // ETKİNLİK EKLEME VE GÜNCELLEME (API POST / PATCH)
  const handleSaveEvent = async (data: Omit<CampusEvent, "_id" | "owner">) => {
    setFormSubmitting(true);
    setFormApiError(null);
    try {
      if (page === "add") {
        await addEvent(data);
      } else if (page === "update" && selectedId) {
        await editEvent(selectedId, data);
      }
      go("admin");
    } catch (err) {
      setFormApiError(getErrorMessage(err));
    } finally {
      setFormSubmitting(false);
    }
  };

  // KAYIT OL DOĞRULAMA & API POST /auth/register
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regSubmitting) return;

    const errors: Record<string, string> = {};
    if (!regName.trim() || regName.trim().length < 2) {
      errors.name = "Ad soyad en az 2 karakter olmalıdır.";
    }
    if (!regEmail.trim() || !/\S+@\S+\.\S+/.test(regEmail)) {
      errors.email = "Geçerli bir e-posta girin.";
    }
    if (!regPass || regPass.length < 6) {
      errors.password = "Şifre en az 6 karakter olmalıdır.";
    }
    if (regPass !== regConfirmPass) {
      errors.confirmPassword = "Şifreler eşleşmiyor.";
    }

    setRegErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setRegSubmitting(true);
    setRegApiError(null);
    try {
      await registerUser(regName.trim(), regEmail.trim(), regPass);
      setRegisterSuccess(true);
      setRegName("");
      setRegEmail("");
      setRegPass("");
      setRegConfirmPass("");
    } catch (err) {
      setRegApiError(getErrorMessage(err));
    } finally {
      setRegSubmitting(false);
    }
  };

  // GİRİŞ YAP DOĞRULAMA & API POST /auth/login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginSubmitting) return;

    const errors: Record<string, string> = {};
    if (!loginEmail.trim() || !/\S+@\S+\.\S+/.test(loginEmail)) {
      errors.email = "Geçerli bir e-posta girin.";
    }
    if (!loginPass) {
      errors.password = "Şifre boş bırakılamaz.";
    }

    setLoginErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoginSubmitting(true);
    setLoginApiError(null);
    try {
      await login(loginEmail.trim(), loginPass);
      setLoginEmail("");
      setLoginPass("");
      go("admin");
    } catch (err) {
      setLoginApiError(getErrorMessage(err));
    } finally {
      setLoginSubmitting(false);
    }
  };

  // ŞİFRE SIFIRLAMA DOĞRULAMA
  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!forgotEmail.trim() || !/\S+@\S+\.\S+/.test(forgotEmail)) {
      errors.email = "Geçerli bir e-posta girin.";
    }
    setForgotErrors(errors);
    setForgotSuccess(Object.keys(errors).length === 0);
  };

  const categories = ["Seminer", "Atölye", "Söyleşi", "Konferans", "Diğer"];

  const getInputStyle = (hasError: boolean) => ({
    width: "100%",
    padding: "0.6rem",
    marginTop: "0.3rem",
    border: hasError ? "1px solid #b91c1c" : "1px solid #cbd5e1",
    backgroundColor: hasError ? "#fff5f5" : "#ffffff",
    borderRadius: "6px",
    outline: "none",
    fontSize: "0.95rem",
  });

  const buttonStyle = {
    width: "100%",
    marginTop: "0.5rem",
    backgroundColor: "#2563eb",
    color: "white",
    padding: "0.6rem",
    border: "none",
    borderRadius: "6px",
    fontWeight: "bold" as const,
    cursor: "pointer",
  };

  const homeList = upcomingEvents.length > 0 ? upcomingEvents.slice(0, 4) : events.slice(0, 4);

  return (
    <div>
      {/* ÜST BAR */}
      <div style={{ background: "white", borderBottom: "1px solid #e2e8f0" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", paddingRight: "1.5rem" }}>
          <Header
            title={
              page === "admin"
                ? "Etkinlik Yönetimi"
                : page === "login"
                ? "Giriş Yap"
                : page === "register"
                ? "Kayıt Ol"
                : page === "forgot"
                ? "Şifre Sıfırlama"
                : "Kampüs Etkinlikleri"
            }
          />
          <Navigation current={page as PageName} onNavigate={(p) => go(p)} />
        </div>
      </div>

      <main>
        {/* ANA SAYFA */}
        {page === "home" && (
          <section>
            <h2>Yaklaşan Etkinlikler</h2>
            {loading && <p>Etkinlikler yükleniyor...</p>}
            {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
            {!loading && !error && (
              <EventList events={homeList} onShowDetail={(id) => go("detail", id)} />
            )}
          </section>
        )}

        {/* TÜM ETKİNLİKLER SAYFASI */}
        {page === "events" && (
          <section>
            <h2>Tüm Etkinlikler</h2>
            <EventFilter
              searchText={searchText}
              category={category}
              categories={categories}
              onSearchChange={setSearchText}
              onCategoryChange={(cat) => setCategory(cat)}
            />
            {loading && <p>Etkinlikler yükleniyor...</p>}
            {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
            {!loading && !error && (
              <>
                <p>{events.length} etkinlik listeleniyor.</p>
                <EventList
                  events={events}
                  onShowDetail={(id) => go("detail", id)}
                  emptyText="Aramanıza uygun etkinlik bulunamadı."
                />
              </>
            )}
          </section>
        )}

        {/* ETKİNLİK DETAY SAYFASI */}
        {page === "detail" && (
          detailLoading ? (
            <section className="detay"><p>Detaylar yükleniyor...</p></section>
          ) : (
            <EventDetail
              event={detailEvent}
              onBack={() => go("events")}
              onEdit={(id) => go("update", id)}
            />
          )
        )}

        {/* ETKİNLİK EKLE / GÜNCELLE FORMU */}
        {(page === "add" || page === "update") && (
          <EventForm
            mode={page}
            initialData={page === "update" ? detailEvent : undefined}
            submitting={formSubmitting}
            apiError={formApiError}
            onSubmit={handleSaveEvent}
          />
        )}

        {/* YÖNETİM (ADMIN) SAYFASI */}
        {page === "admin" && user && (
          <section className="detay">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <button onClick={() => go("add")} style={{ ...buttonStyle, width: "auto", marginTop: 0 }}>
                + Yeni Etkinlik Ekle
              </button>
              <span style={{ fontSize: "0.9rem", color: "#475569" }}>
                Aktif hesap: <strong>{user.name}</strong> ({user.email})
              </span>
            </div>

            {adminMessage && (
              <div style={{ padding: "0.75rem 1rem", marginBottom: "1rem", border: "1px solid #cbd5e1", backgroundColor: "#f8fafc", borderRadius: "6px" }}>
                {adminMessage}
              </div>
            )}

            {loading ? (
              <p>Etkinlikler yükleniyor...</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid #e2e8f0", height: "45px" }}>
                    <th>Etkinlik</th>
                    <th>Tarih</th>
                    <th>Kategori</th>
                    <th>İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((item) => {
                    const ownerId = typeof item.owner === "string" ? item.owner : item.owner?._id;
                    const isOwner = Boolean(user && ownerId && user._id === ownerId);
                    return (
                      <tr key={item._id} style={{ borderBottom: "1px solid #e2e8f0", height: "50px" }}>
                        <td><strong>{item.title}</strong></td>
                        <td>{formatDate(item.date)}</td>
                        <td>{item.category}</td>
                        <td>
                          {isOwner ? (
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button onClick={() => go("update", item._id)} style={{ padding: "0.3rem 0.6rem" }}>
                                Düzenle
                              </button>
                              <button
                                onClick={() => handleDelete(item._id)}
                                style={{ background: "#ef4444", color: "white", padding: "0.3rem 0.6rem", border: "none", borderRadius: "4px", cursor: "pointer" }}
                              >
                                Sil
                              </button>
                            </div>
                          ) : (
                            <span style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Yetkiniz yok</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        )}

        {/* GİRİŞ YAP SAYFASI */}
        {page === "login" && (
          <section className="form" style={{ maxWidth: "450px", margin: "2rem auto" }}>
            {loginApiError && (
              <div style={{ padding: "0.85rem 1rem", marginBottom: "1.2rem", border: "1px solid #b91c1c", backgroundColor: "#fef2f2", color: "#991b1b", borderRadius: "8px" }}>
                {loginApiError}
              </div>
            )}
            <h2>Giriş Yap</h2>
            <form onSubmit={handleLoginSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
              <label>
                <strong>E-posta</strong>
                <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} style={getInputStyle(!!loginErrors.email)} />
                {loginErrors.email && <span style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>{loginErrors.email}</span>}
              </label>

              <label>
                <strong>Şifre</strong>
                <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} style={getInputStyle(!!loginErrors.password)} />
                {loginErrors.password && <span style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>{loginErrors.password}</span>}
              </label>

              <button type="submit" disabled={loginSubmitting} style={buttonStyle}>
                {loginSubmitting ? "Giriş yapılıyor..." : "Giriş Yap"}
              </button>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem", fontSize: "0.9rem" }}>
                <a style={{ color: "#2563eb", cursor: "pointer", textDecoration: "underline" }} onClick={() => go("forgot")}>
                  Şifremi unuttum
                </a>
                <a style={{ color: "#2563eb", cursor: "pointer", textDecoration: "underline" }} onClick={() => go("register")}>
                  Hesabın yok mu? Kayıt Ol
                </a>
              </div>
            </form>
          </section>
        )}

        {/* KAYIT OL SAYFASI */}
        {page === "register" && (
          <section className="form" style={{ maxWidth: "450px", margin: "2rem auto" }}>
            {registerSuccess && (
              <div style={{ padding: "1rem 1.25rem", marginBottom: "1.5rem", border: "1px solid #65a30d", backgroundColor: "#f7fee7", color: "#3f6212", borderRadius: "8px", fontSize: "1rem" }}>
                Kayıt başarılı! Şimdi giriş yapabilirsiniz.
              </div>
            )}
            {regApiError && (
              <div style={{ padding: "0.85rem 1rem", marginBottom: "1.2rem", border: "1px solid #b91c1c", backgroundColor: "#fef2f2", color: "#991b1b", borderRadius: "8px" }}>
                {regApiError}
              </div>
            )}
            <h2>Kayıt Ol</h2>
            <form onSubmit={handleRegisterSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
              <label>
                <strong>Ad Soyad</strong>
                <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} style={getInputStyle(!!regErrors.name)} />
                {regErrors.name && <span style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>{regErrors.name}</span>}
              </label>

              <label>
                <strong>E-posta</strong>
                <input type="email" value={regEmail} onChange={(e) => setRegEmail(e.target.value)} style={getInputStyle(!!regErrors.email)} />
                {regErrors.email && <span style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>{regErrors.email}</span>}
              </label>

              <label>
                <strong>Şifre</strong>
                <input type="password" value={regPass} onChange={(e) => setRegPass(e.target.value)} style={getInputStyle(!!regErrors.password)} />
                {regErrors.password && <span style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>{regErrors.password}</span>}
              </label>

              <label>
                <strong>Şifre Tekrar</strong>
                <input type="password" value={regConfirmPass} onChange={(e) => setRegConfirmPass(e.target.value)} style={getInputStyle(!!regErrors.confirmPassword)} />
                {regErrors.confirmPassword && <span style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>{regErrors.confirmPassword}</span>}
              </label>

              <button type="submit" disabled={regSubmitting} style={buttonStyle}>
                {regSubmitting ? "Kaydediliyor..." : "Kayıt Ol"}
              </button>

              <div style={{ textAlign: "center", marginTop: "0.5rem", fontSize: "0.9rem" }}>
                <a style={{ color: "#2563eb", cursor: "pointer", textDecoration: "underline" }} onClick={() => go("login")}>
                  Zaten hesabın var mı? Giriş Yap
                </a>
              </div>
            </form>
          </section>
        )}

        {/* ŞİFRE SIFIRLAMA SAYFASI */}
        {page === "forgot" && (
          <section className="form" style={{ maxWidth: "450px", margin: "2rem auto" }}>
            <p style={{ marginBottom: "1rem", color: "#374151" }}>
              Kayıtlı e-posta adresinizi yazın, şifre yenileme bağlantısı gönderelim.
            </p>
            {forgotSuccess && (
              <div style={{ padding: "1rem 1.25rem", marginBottom: "1.5rem", border: "1px solid #65a30d", backgroundColor: "#f7fee7", color: "#3f6212", borderRadius: "8px", fontSize: "1rem" }}>
                Bağlantı {forgotEmail} adresine gönderildi (demo).
              </div>
            )}
            <form onSubmit={handleForgotSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <label>
                <strong>E-posta</strong>
                <input type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} style={getInputStyle(!!forgotErrors.email)} />
                {forgotErrors.email && <span style={{ color: "#b91c1c", fontSize: "0.85rem", marginTop: "0.25rem", display: "block" }}>{forgotErrors.email}</span>}
              </label>
              <button type="submit" style={buttonStyle}>Bağlantı gönder</button>
              <div style={{ marginTop: "0.5rem", fontSize: "0.9rem" }}>
                <a style={{ color: "#2563eb", cursor: "pointer", textDecoration: "underline" }} onClick={() => go("login")}>
                  ← Giriş sayfasına dön
                </a>
              </div>
            </form>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}