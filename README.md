# Stock Market Dashboard - JarNox Assignment

A comprehensive stock market dashboard web application built with Flask backend and vanilla JavaScript frontend, featuring real-time stock data visualization and AI-powered price predictions.

## 🚀 Features

### Core Features
- **Responsive Web Design**: Clean, modern interface that works on desktop and mobile
- **Real-time Stock Data**: Fetches live stock data using Yahoo Finance API
- **Interactive Charts**: Beautiful stock price charts with multiple time periods (1M, 3M, 6M, 1Y, 2Y)
- **Company Search**: Searchable list of 12+ major companies
- **Technical Indicators**: 52-week high/low, moving averages (MA20, MA50), average volume

### Advanced Features
- **AI Price Prediction**: Simple machine learning model for next-day price forecasting
- **SQLite Database**: Local data storage for caching stock information
- **REST API**: Well-structured API endpoints for data retrieval
- **Loading States**: Smooth loading animations and user feedback
- **Error Handling**: Robust error handling with user-friendly messages

## 🛠️ Technologies Used

### Backend
- **Flask**: Python web framework
- **yfinance**: Yahoo Finance API for stock data
- **pandas**: Data manipulation and analysis
- **scikit-learn**: Machine learning for price prediction
- **SQLite**: Local database storage
- **Flask-CORS**: Cross-origin resource sharing

### Frontend
- **HTML5/CSS3**: Modern semantic markup and styling
- **JavaScript (ES6+)**: Interactive functionality
- **Chart.js**: Stock price visualization
- **Responsive Design**: Mobile-first approach

## 📦 Installation & Setup

### Prerequisites
- Python 3.8 or higher
- pip (Python package installer)

### Installation Steps

1. **Clone or download the project**
   ```bash
   cd stock-market-dashboard
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python app.py
   ```

4. **Access the dashboard**
   Open your browser and navigate to `http://localhost:5000`

## 🏗️ Project Structure

```
stock-market-dashboard/
├── app.py                 # Flask application and API endpoints
├── requirements.txt       # Python dependencies
├── README.md             # Project documentation
├── stock_data.db         # SQLite database (created automatically)
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── css/
    │   └── style.css     # Stylesheet
    └── js/
        └── app.js        # JavaScript application logic
```

## 🔌 API Endpoints

- `GET /` - Main dashboard page
- `GET /api/companies` - List of available companies
- `GET /api/stock/<symbol>?period=<period>` - Stock data for specific symbol
- `GET /api/stock/<symbol>/info` - Additional company information

## 📊 Supported Companies

The dashboard includes 12 major companies:
- Apple Inc. (AAPL)
- Microsoft Corporation (MSFT)
- Amazon.com Inc. (AMZN)
- Alphabet Inc. (GOOGL)
- Tesla Inc. (TSLA)
- Meta Platforms Inc. (META)
- NVIDIA Corporation (NVDA)
- Netflix Inc. (NFLX)
- Adobe Inc. (ADBE)
- Salesforce Inc. (CRM)
- PayPal Holdings Inc. (PYPL)
- Intel Corporation (INTC)

## 🤖 AI Prediction Model

The application includes a simple linear regression model that:
- Uses the last 30 days of stock price data
- Predicts the next day's closing price
- Provides confidence level based on recent price trends
- Shows trend direction (up/down)

**Note**: This is a demonstration model and should not be used for actual trading decisions.

## 🎨 UI/UX Features

- **Modern Design**: Gradient backgrounds and smooth animations
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Interactive Elements**: Hover effects and smooth transitions
- **Loading States**: Visual feedback during data fetching
- **Search Functionality**: Real-time company search
- **Time Period Selection**: Multiple chart time periods

## 🚀 Deployment Options

The application can be deployed on various platforms:

### Local Development
```bash
python app.py
```

### Cloud Platforms
- **Render**: Upload to GitHub and connect to Render
- **Railway**: Deploy directly from GitHub
- **Vercel**: For static frontend (requires API deployment separately)
- **Heroku**: Traditional PaaS deployment

### Docker Deployment
Create a `Dockerfile`:
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]
```

## 🔧 Configuration

### Environment Variables
- `FLASK_ENV`: Set to `development` for debug mode
- `PORT`: Server port (default: 5000)

### Database
- SQLite database is created automatically
- No additional database setup required

## 📈 Performance Features

- **Data Caching**: SQLite database for caching stock data
- **Efficient API Calls**: Optimized data fetching
- **Responsive Charts**: Smooth chart rendering with Chart.js
- **Lazy Loading**: Data loaded only when needed

## 🐛 Error Handling

- Network error handling for API failures
- User-friendly error messages
- Graceful fallbacks for missing data
- Loading states for better UX

## 🔮 Future Enhancements

- Real-time WebSocket updates
- More advanced ML models for prediction
- Portfolio tracking functionality
- News integration
- More technical indicators
- User authentication and preferences

## 📝 Development Notes

### Challenges Encountered
1. **API Rate Limits**: Yahoo Finance has rate limiting, handled with error catching
2. **Data Consistency**: Ensuring consistent data format across different time periods
3. **Responsive Design**: Making charts responsive across different screen sizes
4. **AI Prediction**: Balancing simplicity with accuracy for demonstration purposes

### Development Approach
1. **Backend First**: Built Flask API with all endpoints
2. **Frontend Integration**: Created responsive UI with Chart.js
3. **Data Flow**: Established clean data flow from API to visualization
4. **Error Handling**: Added comprehensive error handling
5. **Polish**: Added animations, loading states, and responsive design

## 📄 License

This project is created for the JarNox assignment and is for demonstration purposes.

## 👨‍💻 Author

Built for JarNox Full Stack Development Team Assignment

---

**Note**: This application uses Yahoo Finance data for demonstration purposes. For production use, consider using official financial data APIs with proper licensing.
