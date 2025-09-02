from flask import Flask, render_template, jsonify, request
import pandas as pd
import numpy as np
import yfinance as yf
from tqdm import tqdm
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import matplotlib.pyplot as plt
import seaborn as sns
import io
import base64
from datetime import datetime, timedelta
import threading
import time
import json

app = Flask(__name__)

# Global değişkenler
model_data = {}
prediction_cache = {}
last_update = None
update_interval = 3600  # 1 saat

def calculate_rsi(data, length=14):
    """RSI hesaplama fonksiyonu"""
    delta = data['Close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=length).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=length).mean()
    rs = gain / loss
    rsi = 100 - (100 / (1 + rs))
    return rsi

def train_models():
    """Model eğitimi fonksiyonu"""
    global model_data, last_update
    
    print("### ADIM 1: Kütüphaneler Yüklendi ###")
    
    # Güvenilir kripto paralar
    güvenilir_kriptolar = [
        'BTC-USD', 'ETH-USD', 'XRP-USD', 'LTC-USD', 'BCH-USD', 'ADA-USD',
        'DOGE-USD', 'BNB-USD', 'SOL-USD', 'AVAX-USD', 'DOT-USD', 'TRX-USD',
        'LINK-USD', 'MATIC-USD', 'ATOM-USD', 'ETC-USD', 'XLM-USD', 'NEAR-USD'
    ]
    
    işlenmiş_liste = []
    
    print("### ADIM 2 & 3: Veri Çekiliyor, Düzleştiriliyor ve İşleniyor ###")
    for ticker in tqdm(güvenilir_kriptolar, desc="Veri İşleme"):
        try:
            ham_veri = yf.download(tickers=ticker, period='5y', interval='1d', progress=False)
            if ham_veri.empty:
                continue

            temiz_veri = pd.DataFrame({
                'Open': ham_veri['Open'].values.flatten(), 
                'High': ham_veri['High'].values.flatten(),
                'Low': ham_veri['Low'].values.flatten(), 
                'Close': ham_veri['Close'].values.flatten(),
                'Volume': ham_veri['Volume'].values.flatten(),
            }, index=ham_veri.index)
            temiz_veri['Ticker'] = ticker

            temiz_veri['Değişim'] = temiz_veri['Close'].pct_change()
            temiz_veri['Hacim_Değişim'] = temiz_veri['Volume'].pct_change()
            temiz_veri['Volatilite'] = (temiz_veri['High'] - temiz_veri['Low']) / temiz_veri['Close']
            temiz_veri['RSI'] = calculate_rsi(temiz_veri, length=14)

            özellik_sütunları = ['Değişim', 'Hacim_Değişim', 'Volatilite', 'RSI']
            for özellik in özellik_sütunları:
                for i in range(1, 4):
                    temiz_veri[f'{özellik}_Lag_{i}'] = temiz_veri[özellik].shift(i)

            temiz_veri['Hedef'] = (temiz_veri['Close'].shift(-1) > temiz_veri['Close']).astype(int)
            işlenmiş_liste.append(temiz_veri)
        except Exception as e:
            print(f"\n{ticker} işlenirken bir hata oluştu: {e}. Bu coin atlanıyor.")

    if işlenmiş_liste:
        veri_işlenmiş = pd.concat(işlenmiş_liste)
        veri_hazır = veri_işlenmiş.dropna()
        print(f"\n.dropna() sonrası kullanılabilir satır sayısı: {len(veri_hazır)}")

        if not veri_hazır.empty:
            # Tarih indeksini korumak için onu normal bir sütuna çeviriyoruz
            veri_hazır.reset_index(inplace=True)
            veri_hazır.rename(columns={'index': 'Date'}, inplace=True)
            
            özellikler = [col for col in veri_hazır.columns if '_Lag_' in col]
            X = veri_hazır[özellikler]
            y = veri_hazır['Hedef']

            # Veriyi ayırırken, satırların orijinal konumlarını (indekslerini) saklıyoruz
            X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
            
            # Analiz için, X_test'in indekslerini kullanarak ana tablodan doğru satırları çekiyoruz
            X_test_analiz = veri_hazır.loc[X_test.index].copy()

            print("\n### ADIM 5: RandomForest Modeli Eğitiliyor ###")
            güçlü_model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1, max_depth=10)
            güçlü_model.fit(X_train, y_train)
            print("Model başarıyla eğitildi!")

            print("\n### ADIM 6: Genel Model Performansı Değerlendiriliyor ###")
            tahminler_genel = güçlü_model.predict(X_test)
            doğruluk = accuracy_score(y_test, tahminler_genel)
            
            # Kripto para bazında analiz
            analiz_sonuçları = {}
            analiz_edilecek_coinler = X_test_analiz['Ticker'].unique()
            
            for ticker in analiz_edilecek_coinler:
                df_coin = X_test_analiz[X_test_analiz['Ticker'] == ticker].sort_values(by='Date')
                
                if len(df_coin) >= 5:
                    gerçek_değerler = y_test.loc[df_coin.index]
                    coin_doğruluk = accuracy_score(gerçek_değerler, güçlü_model.predict(X_test.loc[df_coin.index]))
                    
                    analiz_sonuçları[ticker] = {
                        'accuracy': coin_doğruluk,
                        'data_count': len(df_coin),
                        'predictions': güçlü_model.predict(X_test.loc[df_coin.index]).tolist(),
                        'dates': df_coin['Date'].dt.strftime('%Y-%m-%d').tolist(),
                        'prices': df_coin['Close'].tolist()
                    }
            
            model_data = {
                'model': güçlü_model,
                'feature_columns': özellikler,
                'cryptos': güvenilir_kriptolar,
                'general_accuracy': doğruluk,
                'analysis_results': analiz_sonuçları,
                'test_data': X_test_analiz,
                'y_test': y_test
            }
            
            last_update = datetime.now()
            print(f"Model eğitimi tamamlandı! Genel doğruluk: %{doğruluk * 100:.2f}")
        else:
            print("Hiç veri işlenemedi!")
    else:
        print("Hiç veri işlenemedi!")

def get_prediction(ticker):
    """Tek bir kripto para için tahmin yapma"""
    global model_data, prediction_cache
    
    if not model_data:
        return None
    
    try:
        # Son 30 günlük veriyi çek
        data = yf.download(ticker, period='30d', interval='1d', progress=False, auto_adjust=True)
        if data.empty:
            return None
        
        # Veriyi hazırla
        data['Değişim'] = data['Close'].pct_change()
        data['Hacim_Değişim'] = data['Volume'].pct_change()
        data['Volatilite'] = (data['High'] - data['Low']) / data['Close']
        data['RSI'] = calculate_rsi(data, length=14)

        özellik_sütunları = ['Değişim', 'Hacim_Değişim', 'Volatilite', 'RSI']
        for özellik in özellik_sütunları:
            for i in range(1, 4):
                data[f'{özellik}_Lag_{i}'] = data[özellik].shift(i)
        
        # Son satırı al
        latest_data = data.iloc[-1:]
        features = latest_data[model_data['feature_columns']]
        
        if features.isnull().any().any():
            return None
        
        # Tahmin yap
        prediction = model_data['model'].predict(features)[0]
        confidence = model_data['model'].predict_proba(features)[0].max()
        
        # Fiyat bilgileri
        current_price = data['Close'].iloc[-1]
        price_change = data['Close'].pct_change().iloc[-1] * 100
        
        result = {
            'ticker': ticker,
            'current_price': round(current_price, 4),
            'price_change_24h': round(price_change, 2),
            'prediction': 'ARTIŞ' if prediction == 1 else 'AZALIŞ',
            'confidence': round(confidence * 100, 1),
            'timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
        }
        
        prediction_cache[ticker] = result
        return result
        
    except Exception as e:
        print(f"Tahmin hatası {ticker}: {e}")
        return None

def create_chart_image(ticker):
    """Grafik görseli oluşturma"""
    try:
        if ticker not in model_data.get('analysis_results', {}):
            return None
            
        coin_data = model_data['analysis_results'][ticker]
        
        plt.style.use('seaborn-v0_8-darkgrid')
        fig, ax = plt.subplots(figsize=(12, 6))
        
        dates = pd.to_datetime(coin_data['dates'])
        prices = coin_data['prices']
        predictions = coin_data['predictions']
        
        # Ana fiyat çizgisi
        ax.plot(dates, prices, label='Kapanış Fiyatı', color='cornflowerblue', alpha=0.8, linewidth=2)
        
        # Tahmin noktaları
        for i, (date, price, pred) in enumerate(zip(dates, prices, predictions)):
            if pred == 1:  # Artış tahmini
                ax.scatter(date, price, color='limegreen', marker='^', s=100, alpha=1, label='Artış Tahmini' if i == 0 else "")
            else:  # Azalış tahmini
                ax.scatter(date, price, color='red', marker='v', s=100, alpha=1, label='Azalış Tahmini' if i == 0 else "")
        
        ax.set_title(f'{ticker} Fiyat Hareketleri ve Model Tahminleri', fontsize=14, fontweight='bold')
        ax.set_xlabel('Tarih', fontsize=12)
        ax.set_ylabel('Fiyat (USD)', fontsize=12)
        ax.legend()
        ax.grid(True, alpha=0.3)
        
        # Grafik formatını ayarla
        plt.tight_layout()
        
        # Grafiği base64'e çevir
        img_buffer = io.BytesIO()
        plt.savefig(img_buffer, format='png', dpi=300, bbox_inches='tight')
        img_buffer.seek(0)
        img_str = base64.b64encode(img_buffer.getvalue()).decode()
        plt.close()
        
        return img_str
        
    except Exception as e:
        print(f"Grafik oluşturma hatası {ticker}: {e}")
        return None

@app.route('/')
def index():
    """Ana sayfa"""
    return render_template('index.html')

@app.route('/api/predictions')
def get_predictions():
    """Tüm tahminleri getir"""
    global model_data, last_update
    
    if not model_data:
        return jsonify({'error': 'Model henüz eğitilmedi'})
    
    predictions = {}
    for ticker in model_data['cryptos']:
        pred = get_prediction(ticker)
        if pred:
            predictions[ticker] = pred
    
    return jsonify({
        'predictions': predictions,
        'general_accuracy': round(model_data['general_accuracy'] * 100, 2),
        'last_update': last_update.strftime('%Y-%m-%d %H:%M:%S') if last_update else None
    })

@app.route('/api/analysis/<ticker>')
def get_analysis(ticker):
    """Kripto para analiz verilerini getir"""
    global model_data
    
    if not model_data or ticker not in model_data.get('analysis_results', {}):
        return jsonify({'error': 'Analiz verisi bulunamadı'})
    
    coin_data = model_data['analysis_results'][ticker]
    
    # Grafik görseli oluştur
    chart_image = create_chart_image(ticker)
    
    return jsonify({
        'ticker': ticker,
        'accuracy': round(coin_data['accuracy'] * 100, 2),
        'data_count': coin_data['data_count'],
        'chart_image': chart_image,
        'dates': coin_data['dates'],
        'prices': coin_data['prices'],
        'predictions': coin_data['predictions']
    })

@app.route('/api/update_models')
def update_models():
    """Modelleri güncelle"""
    global last_update
    
    if last_update and (datetime.now() - last_update).seconds < update_interval:
        return jsonify({'message': 'Modeller zaten güncel'})
    
    # Arka planda model eğitimi başlat
    thread = threading.Thread(target=train_models)
    thread.start()
    
    return jsonify({'message': 'Model güncelleme başlatıldı'})

@app.route('/api/status')
def get_status():
    """Sistem durumunu getir"""
    return jsonify({
        'model_ready': bool(model_data),
        'last_update': last_update.strftime('%Y-%m-%d %H:%M:%S') if last_update else None,
        'crypto_count': len(model_data.get('cryptos', [])) if model_data else 0,
        'general_accuracy': round(model_data.get('general_accuracy', 0) * 100, 2) if model_data else 0
    })

if __name__ == '__main__':
    # İlk model eğitimi
    train_models()
    app.run(debug=True, host='0.0.0.0', port=5000)
