# 🚀 Stock Bidding Auction App

A real-time stock bidding auction application built with React + TypeScript and Vite. Users can participate in live auctions, place bids, view order books, and track bid history with a beautiful, responsive UI.

## ✨ Features

### Core Features (MVP)
- **Live Auction View**: Real-time display of stock information (AAPL - Apple Inc.)
- **Countdown Timer**: 5-minute auction window with live countdown
- **Bid Placement**: User-friendly bid form with validation
- **Live Updates**: Highest bid updates in real-time
- **Order Book**: Top 5 bids sorted by amount
- **Bid History**: Latest 10 bids with timestamps
- **Responsive Design**: Works on desktop and mobile devices

### Advanced Features
- **Bot Bidders**: Simulated competing bidders every 10-30 seconds
- **Persistence**: All data saved to localStorage
- **Quick Bid Buttons**: One-click bid increments
- **Winner Announcement**: Clear display when auction ends
- **Auction Reset**: Start new auctions after completion

### 📱 WhatsApp Integration
- **Real-time Notifications**: Instant alerts for auction events
- **Bid Alerts**: Notifications when new bids are placed
- **Auction Start/End**: Automatic notifications for auction lifecycle
- **EOD Reports**: Daily summary reports sent at 6:00 PM
- **Multiple Providers**: Support for Twilio, MessageBird, and custom webhooks
- **Phone Number Validation**: Automatic formatting and validation

### 📊 Analytics & Reporting
- **Dashboard**: Real-time statistics and performance metrics
- **EOD Reports**: Comprehensive daily summaries including:
  - Total auctions and bids
  - Profit/loss analysis
  - Top bidders ranking
  - Detailed auction results
- **Export Functionality**: Data export capabilities

## 🛠️ Tech Stack

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite
- **State Management**: React Context + useReducer
- **Styling**: Custom CSS with modern design
- **Storage**: localStorage for persistence
- **Real-time**: Simulated with setInterval

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd stock_bidding
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. **Configure WhatsApp (Optional)**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your WhatsApp credentials:
   ```env
   VITE_ENABLE_WHATSAPP=true
   VITE_TWILIO_ACCOUNT_SID=your_account_sid
   VITE_TWILIO_AUTH_TOKEN=your_auth_token
   VITE_TWILIO_WHATSAPP_NUMBER=+14155238886
   ```

5. Open your browser and navigate to `http://localhost:5173`

## 📱 WhatsApp Setup

For detailed WhatsApp integration setup, see [WHATSAPP_SETUP.md](./WHATSAPP_SETUP.md)

### Quick Setup:
1. **Twilio (Recommended)**: Get credentials from [Twilio Console](https://console.twilio.com/)
2. **MessageBird**: Get API key from [MessageBird Dashboard](https://dashboard.messagebird.com/)
3. **Custom Webhook**: Set up your own endpoint

## 🎯 How to Use

### 1. Enter Your Name
- Type your name in the "Your Name" field
- This will be displayed with your bids

### 2. Place Bids
- Enter your bid amount (must be higher than current highest bid)
- Use quick bid buttons for common increments
- Click "Place Bid" to submit

### 3. Watch the Auction
- Monitor the countdown timer
- See real-time updates of highest bids
- View order book and bid history
- Watch for competing bot bidders

### 4. Auction End
- When timer reaches 0, bidding stops
- Winner is announced with final bid amount
- Click "Start New Auction" to begin again

## 📱 Features Breakdown

### Timer Component
- Live countdown display
- Visual indication when auction ends
- Automatic auction termination

### Bid Form
- Input validation for bid amounts
- Quick bid increment buttons
- Error messages for invalid bids
- Disabled state when auction ends

### Order Book
- Top 5 bids sorted by amount
- Bidder names and timestamps
- Visual ranking indicators
- Real-time updates

### Bid History
- Latest 10 bids chronologically
- Detailed timestamp information
- User identification for current user

## 🎨 Design Features

- **Modern UI**: Clean, professional design with gradients
- **Responsive Layout**: Adapts to different screen sizes
- **Visual Feedback**: Hover effects and animations
- **Color Coding**: Different colors for different states
- **Typography**: Clear, readable fonts and sizing

## 🔧 Customization

### Changing Stock Information
Edit `src/components/AuctionCard.tsx`:
```typescript
const stockInfo = {
  symbol: 'GOOGL', // Change stock symbol
  name: 'Alphabet Inc.', // Change company name
  currentPrice: 150, // Change starting price
};
```

### Adjusting Auction Duration
Edit `src/context/auctionContext.tsx`:
```typescript
auctionEndTime: Date.now() + 10 * 60 * 1000, // 10 minutes
```

### Modifying Bot Behavior
Edit the bot simulation logic in the context:
```typescript
// Change bot bid frequency
10000 + Math.random() * 20000 // 10-30 seconds
```

## 📊 State Management

The app uses React Context with useReducer for state management:

- **Auction State**: Bids, timer, user info, auction status
- **Actions**: Place bid, update timer, end auction, simulate bot
- **Persistence**: Automatic localStorage saving/loading
- **Real-time Updates**: Timer and bot simulation effects

## 🧪 Testing

The app includes basic error handling and validation:

- Bid amount validation
- User name requirements
- Timer accuracy
- localStorage error handling
- Responsive design testing

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Deploy to Vercel/Netlify
The app can be easily deployed to static hosting platforms.

## 🔮 Future Enhancements

- **WebSocket Integration**: Real-time updates across multiple users
- **Multiple Stocks**: Auction multiple stocks simultaneously
- **User Authentication**: Login system with user profiles
- **Advanced Analytics**: Bid patterns and market insights
- **Mobile App**: React Native version
- **Database Integration**: Persistent storage with backend

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Happy Bidding! 🎯💰**
