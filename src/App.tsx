import React from 'react';
import { AuctionProvider } from './context/auctionContext';
import AuctionCard from './components/AuctionCard';
import OrderBook from './components/OrderBook';
import BidHistory from './components/BidHistory';
import './App.css';

function App() {
  return (
    <AuctionProvider>
      <div className="app">
        <header className="header">
          <h1>🚀 Stock Bidding Auction</h1>
          <p>Bid on Apple Inc. (AAPL) shares in real-time!</p>
        </header>

        <main className="auction-container">
          <AuctionCard />
          
          <aside className="sidebar">
            <OrderBook />
            <BidHistory />
          </aside>
        </main>
      </div>
    </AuctionProvider>
  );
}

export default App;
