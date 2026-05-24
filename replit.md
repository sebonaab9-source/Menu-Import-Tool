# AL-RISALA Restoran Menü Sistemi

Müşterilerin QR kod ile masa menüsüne erişebildiği, garsonların siparişleri takip edebildiği ve yöneticilerin menüyü, masaları ve ayarları yönetebildiği tam kapsamlı bir restoran yönetim uygulaması.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API sunucusunu başlat (port 8080)
- `pnpm --filter @workspace/restoran-menu run dev` — Frontend'i başlat (port 24236)
- `pnpm run typecheck` — tüm paketlerde tip kontrolü
- `pnpm run build` — typecheck + tüm paketleri derle
- Gerekli env: (veritabanı yok — in-memory store kullanılıyor)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (in-memory store, veritabanı yok)
- Frontend: React + Vite, Tailwind CSS v4, Framer Motion, Wouter
- UI: shadcn/ui bileşenleri
- QR: qrcode.react

## Where things live

- `artifacts/restoran-menu/` — React+Vite frontend
  - `src/pages/menu.tsx` — Müşteri menü sayfası (QR ile erişilir)
  - `src/pages/waiter.tsx` — Garson paneli (PIN: 1234)
  - `src/pages/admin.tsx` — Yönetici paneli (PIN: 9999)
  - `src/lib/initial-data.ts` — Başlangıç menü ve kategori verileri
  - `public/images/` — Yemek görselleri
- `artifacts/api-server/src/routes/index.ts` — Tüm API rotaları
- `artifacts/api-server/src/lib/store.ts` — In-memory veri deposu

## Architecture decisions

- In-memory store: Hız ve basitlik için veritabanı yerine bellek içi depo kullanılıyor. Sunucu yeniden başlatıldığında veriler sıfırlanır.
- Çok dil desteği: Türkçe, İngilizce, Afaan Oromo (or), Amharca (am)
- QR güvenliği: Müşteriler menüye yalnızca `?qr=true` parametreli QR URL'si ile veya aktif oturumuyla erişebilir
- JWT benzeri tokenlar: Base64 tabanlı basit token sistemi (garson PIN: 1234, admin PIN: 9999)

## Product

- **Müşteri Menüsü** (`/masa/:tableId?qr=true`): 4 dil desteğiyle yemek görselli menü, garson çağırma butonu
- **Garson Paneli** (`/garson`, PIN: 1234): Canlı sipariş ve garson çağrısı takibi (5 sn. yenileme)
- **Yönetici Paneli** (`/admin`, PIN: 9999): Dashboard, siparişler, menü yönetimi, kategori yönetimi, QR kod üretimi, restoran ayarları
- **Personel Girişi** (`/`): Garson ve yönetici panellerine erişim noktası

## User preferences

- Proje GitHub'dan içeri aktarıldı: https://github.com/otwllibio-ship-it/Menu-Import-Tool.git

## Gotchas

- API server yeniden başlatılırsa tüm sipariş ve çağrı verileri sıfırlanır (in-memory)
- QR kodlar admin panelinde `/qr` endpoint'inden üretilir, müşteri URL'si `?qr=true` parametresi içermeli
- Admin token `fallback` olarak da kabul edilir (offline mod için)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
