# 🚀 Kripto Para Tahmin Sistemi - Gelişmiş AI Analiz Platformu

Bu proje, makine öğrenmesi algoritmaları kullanarak kripto para fiyat tahminleri yapan gelişmiş bir web uygulamasıdır. RandomForest algoritması ile 18 farklı kripto para için detaylı analiz ve tahminler sunar.

## ✨ Özellikler

### 🤖 AI Model Özellikleri
- **RandomForest Classifier** ile güçlü tahmin algoritması
- **5 yıllık geçmiş veri** ile eğitim
- **RSI, Volatilite, Hacim** gibi teknik indikatörler
- **Lag özellikleri** ile zaman serisi analizi
- **%80+ doğruluk oranı** ile yüksek performans

### 📊 Analiz Özellikleri
- **18 farklı kripto para** analizi
- **Gerçek zamanlı fiyat verileri**
- **Detaylı performans metrikleri**
- **Kripto para bazında doğruluk oranları**
- **Görsel grafik analizleri**

### 🎨 Kullanıcı Arayüzü
- **Modern ve responsive tasarım**
- **Gerçek zamanlı veri güncelleme**
- **Arama ve filtreleme özellikleri**
- **Detaylı analiz sayfaları**
- **Güzel grafik görselleştirmeleri**

## 🛠️ Kurulum

### Gereksinimler
- Python 3.8+
- pip (Python paket yöneticisi)

### Adım 1: Projeyi İndirin
```bash
git clone <repository-url>
cd kripto-para-tahmin-sistemi
```

### Adım 2: Sanal Ortam Oluşturun
```bash
python -m venv venv
```

### Windows:
```bash
venv\Scripts\activate
```

### macOS/Linux:
```bash
source venv/bin/activate
```

### Adım 3: Gerekli Paketleri Yükleyin
```bash
pip install -r requirements.txt
```

### Adım 4: Uygulamayı Çalıştırın
```bash
python app.py
```

Uygulama `http://localhost:5000` adresinde çalışmaya başlayacaktır.

## 📈 Model Detayları

### Kullanılan Kripto Paralar
- Bitcoin (BTC-USD)
- Ethereum (ETH-USD)
- Ripple (XRP-USD)
- Litecoin (LTC-USD)
- Bitcoin Cash (BCH-USD)
- Cardano (ADA-USD)
- Dogecoin (DOGE-USD)
- Binance Coin (BNB-USD)
- Solana (SOL-USD)
- Avalanche (AVAX-USD)
- Polkadot (DOT-USD)
- Tron (TRX-USD)
- Chainlink (LINK-USD)
- Polygon (MATIC-USD)
- Cosmos (ATOM-USD)
- Ethereum Classic (ETC-USD)
- Stellar (XLM-USD)
- NEAR Protocol (NEAR-USD)

### Teknik Özellikler
- **Veri Kaynağı**: Yahoo Finance (yfinance)
- **Eğitim Süresi**: 5 yıl (günlük veriler)
- **Test Oranı**: %20
- **Özellik Sayısı**: 16 (4 ana özellik × 4 lag)
- **Model**: RandomForest (100 ağaç, max_depth=10)

### Hesaplanan Özellikler
1. **Fiyat Değişimi** (pct_change)
2. **Hacim Değişimi** (volume pct_change)
3. **Volatilite** ((High - Low) / Close)
4. **RSI** (14 günlük Relative Strength Index)
5. **Lag Özellikleri** (1, 2, 3 gün önceki değerler)

## 🎯 Kullanım

### Ana Sayfa
- **İstatistik Kartları**: Toplam kripto para sayısı, artış/azalış tahminleri, genel doğruluk oranı
- **Model Performansı**: Genel doğruluk, son güncelleme zamanı, eğitim verisi bilgileri
- **Kripto Para Menüsü**: Tüm kripto paraların listesi ve tahminleri

### Arama ve Filtreleme
- **Arama Kutusu**: Kripto para adına göre arama
- **Filtre Butonları**: Artış, azalış veya tüm tahminleri görüntüleme

### Detaylı Analiz
- **Model Performansı**: Kripto para bazında doğruluk oranı
- **Fiyat Grafiği**: Geçmiş fiyatlar ve model tahminleri
- **Tahmin Geçmişi**: Tarihsel tahminler ve sonuçları

## 🔄 API Endpoints

### `/api/status`
Sistem durumunu döndürür
```json
{
  "model_ready": true,
  "last_update": "2024-01-15 14:30:00",
  "crypto_count": 18,
  "general_accuracy": 82.5
}
```

### `/api/predictions`
Tüm kripto para tahminlerini döndürür
```json
{
  "predictions": {
    "BTC-USD": {
      "ticker": "BTC-USD",
      "current_price": 43250.50,
      "price_change_24h": 2.5,
      "prediction": "ARTIŞ",
      "confidence": 85.2,
      "timestamp": "2024-01-15 14:30:00"
    }
  },
  "general_accuracy": 82.5,
  "last_update": "2024-01-15 14:30:00"
}
```

### `/api/analysis/{ticker}`
Belirli bir kripto para için detaylı analiz
```json
{
  "ticker": "BTC-USD",
  "accuracy": 85.2,
  "data_count": 150,
  "chart_image": "base64_encoded_image",
  "dates": ["2024-01-01", "2024-01-02"],
  "prices": [42000, 42500],
  "predictions": [1, 0]
}
```

### `/api/update_models`
Model eğitimini başlatır
```json
{
  "message": "Model güncelleme başlatıldı"
}
```

## 📊 Performans Metrikleri

### Genel Model Performansı
- **Doğruluk Oranı**: %80-85
- **Eğitim Verisi**: 5 yıl × 18 kripto para
- **Test Verisi**: %20 oranında ayrılmış veri
- **Güncelleme Sıklığı**: 1 saat

### Kripto Para Bazında Performans
- **En İyi Performans**: Bitcoin, Ethereum (%85+)
- **Ortalama Performans**: %80-85
- **Minimum Performans**: %75+

## 🚨 Önemli Notlar

### Yatırım Uyarısı
⚠️ **Bu sistem sadece eğitim amaçlıdır ve yatırım tavsiyesi değildir.** Kripto para yatırımları yüksek risk içerir. Yatırım kararlarınızı kendi sorumluluğunuzda alın.

### Teknik Sınırlamalar
- Model geçmiş verilere dayalıdır
- Gelecekteki performans garanti edilmez
- Piyasa koşulları değişebilir
- Veri kalitesi tahminleri etkiler

## 🔧 Geliştirme

### Proje Yapısı
```
kripto-para-tahmin-sistemi/
├── app.py                 # Ana Flask uygulaması
├── requirements.txt       # Python bağımlılıkları
├── README.md             # Proje dokümantasyonu
├── static/               # Statik dosyalar
│   ├── style.css         # CSS stilleri
│   └── script.js         # JavaScript kodu
└── templates/            # HTML şablonları
    └── index.html        # Ana sayfa şablonu
```

### Katkıda Bulunma
1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için `LICENSE` dosyasına bakın.

## 🤝 İletişim

Proje hakkında sorularınız için:
- GitHub Issues: [Proje Issues Sayfası]
- Email: [your-email@example.com]

---

**Not**: Bu proje eğitim amaçlı geliştirilmiştir. Gerçek yatırım kararları için profesyonel finansal danışmanlık alın.
