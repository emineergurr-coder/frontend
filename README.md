https://emineergurr-frontend.vercel.app
# Kampüs Etkinlikleri Yönetim Sistemi (Full-Stack Web Uygulaması)

**Öğrenci:** Emine Ergür  
**Öğrenci No:** 2311012827  
**Ders:** Web Geliştirme (Sprint 11 – Full-Stack Entegrasyon & Canlı Dağıtım)

Kampüs içi etkinliklerin listelenmesini, detaylarının görüntülenmesini ve yetkili kullanıcılar tarafından etkinlik oluşturulup yönetilmesini sağlayan uçtan uca (Full-Stack) web uygulamasıdır.

---

## Canlı Bağlantılar

- **Frontend (Vercel):** https://emineergurr-frontend.vercel.app
- **Backend API (Render):** https://webodev-backend.onrender.com
- **Sağlık Kontrolü (Health Check):** https://webodev-backend.onrender.com/health

> **Not:** Backend sunucusu Render ücretsiz planında barındırıldığı için 15 dakikalık hareketsizlik sonrasında uyku moduna geçmektedir. İlk istekte sunucunun uyanması ve verilerin yüklenmesi yaklaşık **30–50 saniye** sürebilir.

---

## Kullanılan Teknolojiler

### Frontend
- **React 18 & TypeScript** (Vite)
- **React Router DOM** (Sayfa yönlendirme ve korumalı rotalar)
- **Axios** (Merkezi API istemcisi, JWT Interceptor ve özelleştirilmiş hata yönetimi)
- **Context API** (`AuthContext` ve `EventsContext` ile canlı durum yönetimi)

### Backend
- **Node.js & Express.js**
- **MongoDB Atlas & Mongoose** (Kalıcı veri depolama ve şema doğrulama)
- **JSON Web Token (JWT) & bcrypt** (Kimlik doğrulama ve sahiplik bazlı yetkilendirme)
- **CORS** (Ortam değişkeni tabanlı alan adı kısıtlaması)

---

## Temel Özellikler

- **Kimlik Doğrulama ve Oturum Sürekliliği:** Kullanıcı kayıt (`/auth/register`), giriş (`/auth/login`) ve sayfa yenilemelerinde `/auth/me` üzerinden oturum doğrulama.
- **Sahiplik Kontrolü (Authorization):** Kullanıcılar tüm etkinlikleri görüntüleyebilir; ancak düzenleme ve silme işlemlerini yalnızca kendi oluşturdukları etkinlikler üzerinde gerçekleştirebilir.
- **Tam CRUD İşlemleri:** Etkinlik listeleme, detay görüntüleme, yeni etkinlik ekleme, güncelleme ve silme işlemlerinin tamamı canlı veritabanı üzerinden yürütülür.
- **İstemci ve Sunucu Tarafı Doğrulama:** Tarih dönüşümleri, kontenjan kontrolü, çift tıklamayı önleyen yükleme kilitleri ve Türkçe kullanıcı dostu hata mesajları.

---

## Yerel Kurulum ve Çalıştırma

Projeyi yerel ortamda çalıştırmak için aşağıdaki adımları izleyebilirsiniz:

### 1. Depoyu Klonlayın
```bash
git clone [https://github.com/emineergurr-coder/frontend.git](https://github.com/emineergurr-coder/frontend.git)
cd frontend
