// Global değişkenler
let currentPredictions = {};
let currentFilter = 'all';
let searchTerm = '';

// DOM elementleri
const loadingScreen = document.getElementById('loadingScreen');
const statusText = document.getElementById('statusText');
const refreshBtn = document.getElementById('refreshBtn');
const updateModelsBtn = document.getElementById('updateModelsBtn');
const cryptoMenu = document.getElementById('cryptoMenu');
const cryptoDetails = document.getElementById('cryptoDetails');
const backBtn = document.getElementById('backBtn');
const detailTitle = document.getElementById('detailTitle');
const detailContent = document.getElementById('detailContent');
const searchInput = document.getElementById('searchInput');
const filterBtns = document.querySelectorAll('.filter-btn');

// İstatistik elementleri
const totalCryptosEl = document.getElementById('totalCryptos');
const predictedUpEl = document.getElementById('predictedUp');
const predictedDownEl = document.getElementById('predictedDown');
const accuracyRateEl = document.getElementById('accuracyRate');
const generalAccuracyEl = document.getElementById('generalAccuracy');
const lastUpdateEl = document.getElementById('lastUpdate');
const trainingDataEl = document.getElementById('trainingData');

// Sayfa yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

// Uygulama başlatma
async function initializeApp() {
    showLoadingScreen();
    updateStatus('Sistem başlatılıyor...');
    
    try {
        // Sistem durumunu kontrol et
        const status = await fetchStatus();
        
        if (status.model_ready) {
            updateStatus('Modeller hazır, veriler yükleniyor...');
            await loadPredictions();
            hideLoadingScreen();
            updateStatus('Sistem hazır');
        } else {
            updateStatus('Modeller eğitiliyor...');
            await trainModels();
        }
    } catch (error) {
        console.error('Başlatma hatası:', error);
        updateStatus('Hata oluştu');
        hideLoadingScreen();
    }
}

// Event listener'ları ayarla
function setupEventListeners() {
    refreshBtn.addEventListener('click', handleRefresh);
    updateModelsBtn.addEventListener('click', handleUpdateModels);
    backBtn.addEventListener('click', showCryptoMenu);
    searchInput.addEventListener('input', handleSearch);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', handleFilter);
    });
}

// Sistem durumunu getir
async function fetchStatus() {
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Durum getirme hatası:', error);
        throw error;
    }
}

// Tahminleri yükle
async function loadPredictions() {
    try {
        const response = await fetch('/api/predictions');
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        currentPredictions = data.predictions;
        updateStats(data);
        renderCryptoMenu();
        
        return data;
    } catch (error) {
        console.error('Tahmin yükleme hatası:', error);
        throw error;
    }
}

// İstatistikleri güncelle
function updateStats(data) {
    const predictions = Object.values(data.predictions);
    const upCount = predictions.filter(p => p.prediction === 'ARTIŞ').length;
    const downCount = predictions.filter(p => p.prediction === 'AZALIŞ').length;
    
    totalCryptosEl.textContent = predictions.length;
    predictedUpEl.textContent = upCount;
    predictedDownEl.textContent = downCount;
    accuracyRateEl.textContent = `${data.general_accuracy}%`;
    generalAccuracyEl.textContent = `${data.general_accuracy}%`;
    lastUpdateEl.textContent = data.last_update || '-';
    trainingDataEl.textContent = `${predictions.length} kripto para`;
}

// Kripto para menüsünü render et
function renderCryptoMenu() {
    const filteredPredictions = filterPredictions(currentPredictions);
    
    cryptoMenu.innerHTML = '';
    
    Object.values(filteredPredictions).forEach(prediction => {
        const cryptoItem = createCryptoItem(prediction);
        cryptoMenu.appendChild(cryptoItem);
    });
}

// Kripto para kartı oluştur
function createCryptoItem(prediction) {
    const item = document.createElement('div');
    item.className = 'crypto-item';
    item.dataset.ticker = prediction.ticker;
    
    const changeClass = prediction.price_change_24h >= 0 ? 'positive' : 'negative';
    const changeIcon = prediction.price_change_24h >= 0 ? 'fa-arrow-up' : 'fa-arrow-down';
    const predictionClass = prediction.prediction === 'ARTIŞ' ? 'up' : 'down';
    
    item.innerHTML = `
        <div class="crypto-header">
            <div class="crypto-name">${prediction.ticker}</div>
            <div class="crypto-price">$${prediction.current_price.toLocaleString()}</div>
        </div>
        <div class="crypto-change ${changeClass}">
            <i class="fas ${changeIcon}"></i>
            ${prediction.price_change_24h >= 0 ? '+' : ''}${prediction.price_change_24h}%
        </div>
        <div class="crypto-prediction">
            <span class="prediction-label">Tahmin:</span>
            <span class="prediction-value ${predictionClass}">${prediction.prediction}</span>
        </div>
        <div class="confidence">Güven: %${prediction.confidence}</div>
    `;
    
    item.addEventListener('click', () => showCryptoDetails(prediction.ticker));
    
    return item;
}

// Tahminleri filtrele
function filterPredictions(predictions) {
    let filtered = Object.values(predictions);
    
    // Arama filtresi
    if (searchTerm) {
        filtered = filtered.filter(p => 
            p.ticker.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    // Tahmin filtresi
    if (currentFilter === 'up') {
        filtered = filtered.filter(p => p.prediction === 'ARTIŞ');
    } else if (currentFilter === 'down') {
        filtered = filtered.filter(p => p.prediction === 'AZALIŞ');
    }
    
    return filtered.reduce((acc, pred) => {
        acc[pred.ticker] = pred;
        return acc;
    }, {});
}

// Kripto para detaylarını göster
async function showCryptoDetails(ticker) {
    try {
        showLoadingScreen();
        updateStatus(`${ticker} analizi yükleniyor...`);
        
        const response = await fetch(`/api/analysis/${ticker}`);
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        renderCryptoDetails(data);
        cryptoMenu.style.display = 'none';
        cryptoDetails.style.display = 'block';
        hideLoadingScreen();
        updateStatus('Sistem hazır');
        
    } catch (error) {
        console.error('Detay yükleme hatası:', error);
        updateStatus('Detay yüklenemedi');
        hideLoadingScreen();
    }
}

// Kripto para detaylarını render et
function renderCryptoDetails(data) {
    detailTitle.textContent = `${data.ticker} Detaylı Analiz`;
    
    detailContent.innerHTML = `
        <div class="detail-section">
            <h3><i class="fas fa-chart-line"></i> Model Performansı</h3>
            <div class="detail-grid">
                <div class="detail-item">
                    <div class="label">Doğruluk Oranı</div>
                    <div class="value">%${data.accuracy}</div>
                </div>
                <div class="detail-item">
                    <div class="label">Test Verisi</div>
                    <div class="value">${data.data_count} gün</div>
                </div>
                <div class="detail-item">
                    <div class="label">Tahmin Sayısı</div>
                    <div class="value">${data.predictions.length}</div>
                </div>
            </div>
        </div>
        
        <div class="detail-section">
            <h3><i class="fas fa-chart-area"></i> Fiyat Grafiği ve Tahminler</h3>
            <div class="chart-container">
                ${data.chart_image ? `<img src="data:image/png;base64,${data.chart_image}" alt="${data.ticker} Grafiği">` : '<p>Grafik yüklenemedi</p>'}
            </div>
        </div>
        
        <div class="detail-section">
            <h3><i class="fas fa-list"></i> Tahmin Geçmişi</h3>
            <div class="prediction-history">
                ${generatePredictionHistory(data)}
            </div>
        </div>
    `;
}

// Tahmin geçmişi oluştur
function generatePredictionHistory(data) {
    const history = data.dates.map((date, index) => {
        const prediction = data.predictions[index];
        const price = data.prices[index];
        const predictionClass = prediction === 1 ? 'up' : 'down';
        const predictionText = prediction === 1 ? 'ARTIŞ' : 'AZALIŞ';
        
        return `
            <div class="history-item">
                <div class="history-date">${date}</div>
                <div class="history-price">$${price.toFixed(4)}</div>
                <div class="history-prediction ${predictionClass}">${predictionText}</div>
            </div>
        `;
    }).join('');
    
    return `<div class="history-grid">${history}</div>`;
}

// Kripto para menüsünü göster
function showCryptoMenu() {
    cryptoDetails.style.display = 'none';
    cryptoMenu.style.display = 'grid';
}

// Yenileme işlemi
async function handleRefresh() {
    try {
        refreshBtn.classList.add('loading');
        updateStatus('Veriler yenileniyor...');
        
        await loadPredictions();
        
        refreshBtn.classList.remove('loading');
        updateStatus('Veriler güncellendi');
        
        setTimeout(() => {
            updateStatus('Sistem hazır');
        }, 2000);
        
    } catch (error) {
        console.error('Yenileme hatası:', error);
        refreshBtn.classList.remove('loading');
        updateStatus('Yenileme başarısız');
    }
}

// Model güncelleme
async function handleUpdateModels() {
    try {
        updateModelsBtn.classList.add('loading');
        updateStatus('Modeller güncelleniyor...');
        
        const response = await fetch('/api/update_models');
        const data = await response.json();
        
        if (data.message) {
            updateStatus(data.message);
            
            // Model eğitimi tamamlanana kadar bekle
            await waitForModelTraining();
            
            // Yeni tahminleri yükle
            await loadPredictions();
        }
        
        updateModelsBtn.classList.remove('loading');
        updateStatus('Modeller güncellendi');
        
        setTimeout(() => {
            updateStatus('Sistem hazır');
        }, 2000);
        
    } catch (error) {
        console.error('Model güncelleme hatası:', error);
        updateModelsBtn.classList.remove('loading');
        updateStatus('Güncelleme başarısız');
    }
}

// Model eğitimini bekle
async function waitForModelTraining() {
    const maxAttempts = 60; // 5 dakika
    let attempts = 0;
    
    while (attempts < maxAttempts) {
        try {
            const status = await fetchStatus();
            if (status.model_ready) {
                return;
            }
            
            await new Promise(resolve => setTimeout(resolve, 5000)); // 5 saniye bekle
            attempts++;
            
        } catch (error) {
            console.error('Model durumu kontrol hatası:', error);
            attempts++;
        }
    }
    
    throw new Error('Model eğitimi zaman aşımı');
}

// Modelleri eğit
async function trainModels() {
    try {
        const response = await fetch('/api/update_models');
        const data = await response.json();
        
        if (data.message) {
            updateStatus(data.message);
            await waitForModelTraining();
            await loadPredictions();
            hideLoadingScreen();
            updateStatus('Sistem hazır');
        }
        
    } catch (error) {
        console.error('Model eğitimi hatası:', error);
        updateStatus('Model eğitimi başarısız');
        hideLoadingScreen();
    }
}

// Arama işlemi
function handleSearch(event) {
    searchTerm = event.target.value;
    renderCryptoMenu();
}

// Filtre işlemi
function handleFilter(event) {
    // Aktif filtre butonunu güncelle
    filterBtns.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    // Filtreyi uygula
    currentFilter = event.target.dataset.filter;
    renderCryptoMenu();
}

// Loading ekranını göster
function showLoadingScreen() {
    loadingScreen.style.display = 'flex';
}

// Loading ekranını gizle
function hideLoadingScreen() {
    loadingScreen.style.display = 'none';
}

// Durum metnini güncelle
function updateStatus(text) {
    statusText.textContent = text;
}

// CSS stilleri ekle
const style = document.createElement('style');
style.textContent = `
    .history-grid {
        display: grid;
        gap: 0.5rem;
        max-height: 300px;
        overflow-y: auto;
    }
    
    .history-item {
        display: grid;
        grid-template-columns: 1fr 1fr 1fr;
        gap: 1rem;
        padding: 0.75rem;
        background: rgba(102, 126, 234, 0.05);
        border-radius: 8px;
        align-items: center;
    }
    
    .history-date {
        font-weight: 600;
        color: #666;
    }
    
    .history-price {
        font-weight: 700;
        color: #667eea;
    }
    
    .history-prediction {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-weight: 700;
        font-size: 0.85rem;
        text-align: center;
    }
    
    .history-prediction.up {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
    }
    
    .history-prediction.down {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
    }
    
    .prediction-history {
        margin-top: 1rem;
    }
`;
document.head.appendChild(style);
