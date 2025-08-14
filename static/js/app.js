class StockDashboard {
    constructor() {
        this.companies = [];
        this.currentStock = null;
        this.chart = null;
        this.currentPeriod = '1y';
        
        this.init();
    }
    
    async init() {
        await this.loadCompanies();
        this.setupEventListeners();
    }
    
    async loadCompanies() {
        try {
            const response = await fetch('/api/companies');
            this.companies = await response.json();
            this.renderCompanyList();
        } catch (error) {
            console.error('Error loading companies:', error);
            this.showError('Failed to load companies');
        }
    }
    
    renderCompanyList() {
        const companyList = document.getElementById('companyList');
        companyList.innerHTML = '';
        
        this.companies.forEach(company => {
            const companyItem = document.createElement('div');
            companyItem.className = 'company-item';
            companyItem.dataset.symbol = company.symbol;
            
            companyItem.innerHTML = `
                <div class="company-name">${company.name}</div>
                <div class="company-symbol">${company.symbol}</div>
            `;
            
            companyItem.addEventListener('click', () => {
                this.selectCompany(company);
            });
            
            companyList.appendChild(companyItem);
        });
    }
    
    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.filterCompanies(e.target.value);
        });
        
        // Period buttons
        const periodButtons = document.querySelectorAll('.period-btn');
        periodButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const period = e.target.dataset.period;
                this.changePeriod(period);
            });
        });
    }
    
    filterCompanies(searchTerm) {
        const companyItems = document.querySelectorAll('.company-item');
        const term = searchTerm.toLowerCase();
        
        companyItems.forEach(item => {
            const name = item.querySelector('.company-name').textContent.toLowerCase();
            const symbol = item.querySelector('.company-symbol').textContent.toLowerCase();
            
            if (name.includes(term) || symbol.includes(term)) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
    
    async selectCompany(company) {
        // Update UI to show selected company
        document.querySelectorAll('.company-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const selectedItem = document.querySelector(`[data-symbol="${company.symbol}"]`);
        if (selectedItem) {
            selectedItem.classList.add('active');
        }
        
        // Show loading
        this.showLoading(true);
        
        try {
            await this.loadStockData(company.symbol);
        } catch (error) {
            console.error('Error loading stock data:', error);
            this.showError('Failed to load stock data');
        } finally {
            this.showLoading(false);
        }
    }
    
    async loadStockData(symbol) {
        const response = await fetch(`/api/stock/${symbol}?period=${this.currentPeriod}`);
        
        if (!response.ok) {
            throw new Error('Failed to fetch stock data');
        }
        
        const stockData = await response.json();
        this.currentStock = stockData;
        
        this.updateStockHeader(stockData);
        this.updateChart(stockData);
        this.updateIndicators(stockData);
        this.updatePrediction(stockData);
        
        // Show chart and info panels
        document.getElementById('welcomeMessage').style.display = 'none';
        document.getElementById('chartWrapper').style.display = 'flex';
        document.getElementById('stockHeader').style.display = 'flex';
        document.getElementById('infoPanel').style.display = 'grid';
    }
    
    updateStockHeader(stockData) {
        const stockName = document.getElementById('stockName');
        const stockSymbol = document.getElementById('stockSymbol');
        const currentPrice = document.getElementById('currentPrice');
        const priceChange = document.getElementById('priceChange');
        
        stockName.textContent = stockData.company_name;
        stockSymbol.textContent = stockData.symbol;
        
        if (stockData.data && stockData.data.length > 0) {
            const latestData = stockData.data[stockData.data.length - 1];
            const previousData = stockData.data[stockData.data.length - 2];
            
            currentPrice.textContent = `$${latestData.close}`;
            
            if (previousData) {
                const change = latestData.close - previousData.close;
                const changePercent = (change / previousData.close * 100).toFixed(2);
                
                priceChange.textContent = `${change >= 0 ? '+' : ''}${change.toFixed(2)} (${changePercent}%)`;
                priceChange.className = `change ${change >= 0 ? 'positive' : 'negative'}`;
            }
        }
    }
    
    updateChart(stockData) {
        const ctx = document.getElementById('stockChart').getContext('2d');
        
        if (this.chart) {
            this.chart.destroy();
        }
        
        const labels = stockData.data.map(item => {
            const date = new Date(item.date);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });
        
        const prices = stockData.data.map(item => item.close);
        const volumes = stockData.data.map(item => item.volume);
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Stock Price ($)',
                    data: prices,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.1,
                    pointRadius: 0,
                    pointHoverRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                const dataIndex = context.dataIndex;
                                const data = stockData.data[dataIndex];
                                return [
                                    `Price: $${data.close}`,
                                    `High: $${data.high}`,
                                    `Low: $${data.low}`,
                                    `Volume: ${data.volume.toLocaleString()}`
                                ];
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Price ($)'
                        },
                        beginAtZero: false
                    }
                }
            }
        });
    }
    
    updateIndicators(stockData) {
        const indicators = stockData.indicators || {};
        
        document.getElementById('week52High').textContent = 
            indicators.week_52_high ? `$${indicators.week_52_high}` : '--';
        document.getElementById('week52Low').textContent = 
            indicators.week_52_low ? `$${indicators.week_52_low}` : '--';
        document.getElementById('ma20').textContent = 
            indicators.ma_20 ? `$${indicators.ma_20}` : '--';
        document.getElementById('ma50').textContent = 
            indicators.ma_50 ? `$${indicators.ma_50}` : '--';
        document.getElementById('avgVolume').textContent = 
            indicators.avg_volume ? indicators.avg_volume.toLocaleString() : '--';
    }
    
    updatePrediction(stockData) {
        const prediction = stockData.prediction;
        
        if (prediction) {
            document.getElementById('predictedPrice').textContent = `$${prediction.predicted_price}`;
            document.getElementById('confidence').textContent = `${prediction.confidence}%`;
            
            const trendElement = document.getElementById('trend');
            trendElement.textContent = prediction.trend.toUpperCase();
            trendElement.className = `value ${prediction.trend}`;
        } else {
            document.getElementById('predictedPrice').textContent = '--';
            document.getElementById('confidence').textContent = '--';
            document.getElementById('trend').textContent = '--';
        }
    }
    
    async changePeriod(period) {
        if (period === this.currentPeriod || !this.currentStock) return;
        
        this.currentPeriod = period;
        
        // Update active button
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-period="${period}"]`).classList.add('active');
        
        // Reload current stock data with new period
        const currentSymbol = this.currentStock.symbol;
        this.showLoading(true);
        
        try {
            await this.loadStockData(currentSymbol);
        } catch (error) {
            console.error('Error changing period:', error);
            this.showError('Failed to load data for selected period');
        } finally {
            this.showLoading(false);
        }
    }
    
    showLoading(show) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }
    
    showError(message) {
        alert(`Error: ${message}`);
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new StockDashboard();
});

// Add some utility functions for better UX
function formatNumber(num) {
    if (num >= 1e9) {
        return (num / 1e9).toFixed(1) + 'B';
    } else if (num >= 1e6) {
        return (num / 1e6).toFixed(1) + 'M';
    } else if (num >= 1e3) {
        return (num / 1e3).toFixed(1) + 'K';
    }
    return num.toString();
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}
