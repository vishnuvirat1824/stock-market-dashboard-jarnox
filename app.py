from flask import Flask, render_template, jsonify, request
from flask_cors import CORS
import yfinance as yf
import pandas as pd
import sqlite3
import json
from datetime import datetime, timedelta
import numpy as np
from sklearn.linear_model import LinearRegression
import warnings
warnings.filterwarnings('ignore')

app = Flask(__name__)
CORS(app)

# Sample company data with real stock symbols
COMPANIES = [
    {"name": "Apple Inc.", "symbol": "AAPL"},
    {"name": "Microsoft Corporation", "symbol": "MSFT"},
    {"name": "Amazon.com Inc.", "symbol": "AMZN"},
    {"name": "Alphabet Inc.", "symbol": "GOOGL"},
    {"name": "Tesla Inc.", "symbol": "TSLA"},
    {"name": "Meta Platforms Inc.", "symbol": "META"},
    {"name": "NVIDIA Corporation", "symbol": "NVDA"},
    {"name": "Netflix Inc.", "symbol": "NFLX"},
    {"name": "Adobe Inc.", "symbol": "ADBE"},
    {"name": "Salesforce Inc.", "symbol": "CRM"},
    {"name": "PayPal Holdings Inc.", "symbol": "PYPL"},
    {"name": "Intel Corporation", "symbol": "INTC"}
]

def init_db():
    """Initialize SQLite database"""
    conn = sqlite3.connect('stock_data.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS stock_prices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            symbol TEXT NOT NULL,
            date TEXT NOT NULL,
            open REAL,
            high REAL,
            low REAL,
            close REAL,
            volume INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()

def get_mock_data(symbol):
    """Generate mock stock data for demonstration"""
    import random
    from datetime import datetime, timedelta
    
    base_price = {"AAPL": 180, "MSFT": 350, "AMZN": 140, "GOOGL": 140, "TSLA": 250, 
                  "META": 320, "NVDA": 450, "NFLX": 400, "ADBE": 500, "CRM": 220, 
                  "PYPL": 60, "INTC": 35}
    
    price = base_price.get(symbol, 100)
    data = []
    current_date = datetime.now() - timedelta(days=365)
    
    for i in range(365):
        # Simulate price movement
        change = random.uniform(-0.05, 0.05)
        price = max(price * (1 + change), 1)
        
        data.append({
            'date': current_date.strftime('%Y-%m-%d'),
            'open': round(price * random.uniform(0.98, 1.02), 2),
            'high': round(price * random.uniform(1.01, 1.05), 2),
            'low': round(price * random.uniform(0.95, 0.99), 2),
            'close': round(price, 2),
            'volume': random.randint(1000000, 50000000)
        })
        current_date += timedelta(days=1)
    
    return data

def get_stock_data(symbol, period="1y"):
    """Fetch stock data using yfinance with fallback to mock data"""
    try:
        stock = yf.Ticker(symbol)
        hist = stock.history(period=period)
        
        if hist.empty:
            print(f"No data from yfinance for {symbol}, using mock data")
            return get_mock_data(symbol)
            
        # Convert to the format we need
        data = []
        for date, row in hist.iterrows():
            data.append({
                'date': date.strftime('%Y-%m-%d'),
                'open': round(float(row['Open']), 2),
                'high': round(float(row['High']), 2),
                'low': round(float(row['Low']), 2),
                'close': round(float(row['Close']), 2),
                'volume': int(row['Volume'])
            })
        
        return data
    except Exception as e:
        print(f"Error fetching data for {symbol}: {e}")
        print(f"Using mock data for {symbol}")
        return get_mock_data(symbol)

def calculate_technical_indicators(data):
    """Calculate technical indicators"""
    if not data or len(data) < 20:
        return {}
    
    closes = [item['close'] for item in data]
    highs = [item['high'] for item in data]
    lows = [item['low'] for item in data]
    
    # Calculate 52-week high and low
    week_52_high = max(highs)
    week_52_low = min(lows)
    
    # Calculate moving averages
    ma_20 = sum(closes[-20:]) / 20 if len(closes) >= 20 else sum(closes) / len(closes)
    ma_50 = sum(closes[-50:]) / 50 if len(closes) >= 50 else sum(closes) / len(closes)
    
    # Calculate average volume
    volumes = [item['volume'] for item in data]
    avg_volume = sum(volumes) / len(volumes)
    
    return {
        'week_52_high': round(week_52_high, 2),
        'week_52_low': round(week_52_low, 2),
        'ma_20': round(ma_20, 2),
        'ma_50': round(ma_50, 2),
        'avg_volume': int(avg_volume)
    }

def predict_next_day_price(data):
    """Simple AI-based price prediction using linear regression"""
    if not data or len(data) < 10:
        return None
    
    try:
        # Prepare data for prediction
        closes = [item['close'] for item in data[-30:]]  # Use last 30 days
        X = np.array(range(len(closes))).reshape(-1, 1)
        y = np.array(closes)
        
        # Train linear regression model
        model = LinearRegression()
        model.fit(X, y)
        
        # Predict next day
        next_day = len(closes)
        prediction = model.predict([[next_day]])[0]
        
        # Calculate confidence based on recent trend
        recent_change = (closes[-1] - closes[-5]) / closes[-5] * 100 if len(closes) >= 5 else 0
        confidence = min(abs(recent_change) * 10, 85)  # Cap at 85%
        
        return {
            'predicted_price': round(prediction, 2),
            'confidence': round(confidence, 1),
            'trend': 'up' if prediction > closes[-1] else 'down'
        }
    except Exception as e:
        print(f"Error in prediction: {e}")
        return None

@app.route('/')
def index():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/api/companies')
def get_companies():
    """Get list of companies"""
    return jsonify(COMPANIES)

@app.route('/api/stock/<symbol>')
def get_stock(symbol):
    """Get stock data for a specific symbol"""
    period = request.args.get('period', '1y')
    
    # Fetch stock data
    stock_data = get_stock_data(symbol, period)
    
    if not stock_data:
        return jsonify({'error': 'Unable to fetch stock data'}), 404
    
    # Calculate technical indicators
    indicators = calculate_technical_indicators(stock_data)
    
    # Get AI prediction
    prediction = predict_next_day_price(stock_data)
    
    # Get company info
    company_info = next((comp for comp in COMPANIES if comp['symbol'] == symbol), None)
    
    response = {
        'symbol': symbol,
        'company_name': company_info['name'] if company_info else symbol,
        'data': stock_data,
        'indicators': indicators,
        'prediction': prediction,
        'last_updated': datetime.now().isoformat()
    }
    
    return jsonify(response)

@app.route('/api/stock/<symbol>/info')
def get_stock_info(symbol):
    """Get additional stock information"""
    try:
        stock = yf.Ticker(symbol)
        info = stock.info
        
        return jsonify({
            'market_cap': info.get('marketCap', 'N/A'),
            'pe_ratio': info.get('trailingPE', 'N/A'),
            'dividend_yield': info.get('dividendYield', 'N/A'),
            'beta': info.get('beta', 'N/A'),
            'sector': info.get('sector', 'N/A'),
            'industry': info.get('industry', 'N/A')
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
