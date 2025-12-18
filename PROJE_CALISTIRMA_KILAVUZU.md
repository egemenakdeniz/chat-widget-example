# 🚀 Projeyi Nasıl Çalıştırırsın? (Kısa ve Net)

Bu dosya, projeyi sıfırdan alan birinin **3 dakikada** ayağa kaldırabilmesi için hazırlanmıştır.

---

# 1️⃣ Chat-Core (Backend) Çalıştırma

## 📁 Klasöre gir
```
cd chat-core
```

## 📦 Bağımlılıkları kur
```
npm install
```

## 🔐 .env dosyası oluştur
Dosya: `chat-core/.env`

İçerik:
```
ABLY_API_KEY=BURAYA_ABLY_KEY
```

## ▶️ Backend’i başlat
```
npm start
```

Başarılı çıktıda şunları görmelisin:
```
Chat-Core http://localhost:3001 üzerinde çalışıyor
/realtime/auth endpoint hazır
History endpoint hazır
```

---

# 2️⃣ Chat-Widget (React + Vite) Çalıştırma

## 📁 Klasöre gir
```
cd chat-widget
```

## 📦 Bağımlılıkları kur
```
npm install
npm install ably
```

## 🔐 .env oluştur
Dosya: `chat-widget/.env`

```
VITE_ABLY_API_KEY=BURAYA_ABLY_KEY
```

## ▶️ Widget’ı başlat
```
npm run dev
```

## 🌍 Widget’ı aç
Tarayıcıya şu adresi yaz:
```
http://localhost:5173/?projectId=demo-project&channelId=homepage&apiBase=http://localhost:3001&clientId=demo-client
```

---

# 3️⃣ host-demo (Script ile Gömme) Çalıştırma

## 📁 Klasöre gir
```
cd host-demo
```

## ▶️ Sunucuyu çalıştır
```
npx serve .
```

## 🌍 Demo adresi
```
http://localhost:3000
```

Site sağ alt köşesinde chat widget otomatik görünür.

---

# 🎯 ÖZET (En Kısa Hali)

1) **Chat-Core**  
```
cd chat-core
npm start
```

2) **Chat-Widget**  
```
cd chat-widget
npm run dev
```

3) **host-demo (opsiyonel)**  
```
cd host-demo
npx serve .
```

Her şey bu kadar!
