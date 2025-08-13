import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/authContext';
import { AuctionProvider } from './context/auctionContext';
import AuctionCard from './components/AuctionCard';
import OrderBook from './components/OrderBook';
import BidHistory from './components/BidHistory';
import Login from './components/Login';
import UserProfile from './components/UserProfile';
import Dashboard from './components/Dashboard';
import './App.css';

const AppContent: React.FC = () => {
  const { currentUser } = useAuth();
  const [showProfile, setShowProfile] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  if (!currentUser) {
    return <Login />;
  }

  return (
    <AuctionProvider>
      <div className="app">
        <header className="header">
          <div className="header-content">
            <div>
              <h1>🚀 Stock Bidding Auction</h1>
              <p>Bid on Apple Inc. (AAPL) shares in real-time!</p>
            </div>
            <div className="user-controls">
              <button 
                onClick={() => {
                  setShowDashboard(!showDashboard);
                  setShowProfile(false);
                }}
                className="dashboard-button"
              >
                📊 Dashboard
              </button>
              <button 
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowDashboard(false);
                }}
                className="profile-button"
              >
                👤 {currentUser.email}
              </button>
            </div>
          </div>
        </header>

        {showProfile ? (
          <UserProfile />
        ) : showDashboard ? (
          <Dashboard />
        ) : (
          <main className="auction-container">
            <AuctionCard />
            
            <aside className="sidebar">
              <OrderBook />
              <BidHistory />
            </aside>
          </main>
        )}
      </div>
    </AuctionProvider>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
