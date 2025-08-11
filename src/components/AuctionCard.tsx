import React from 'react';
import { useAuction } from '../context/auctionContext';
import { formatCurrency } from '../utils/format';
import Timer from './Timer';
import BidForm from './BidForm';

const AuctionCard: React.FC = () => {
  const { state, resetAuction } = useAuction();

  const stockInfo = {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    currentPrice: 100,
  };

  return (
    <div className="auction-card">
      {/* Stock Information */}
      <div className="stock-info">
        <div className="stock-symbol">{stockInfo.symbol}</div>
        <div className="stock-name">{stockInfo.name}</div>
        <div className="current-price">
          Current Price: {formatCurrency(stockInfo.currentPrice)}
        </div>
      </div>

      {/* Timer */}
      <Timer />

      {/* Winner Announcement */}
      {!state.isAuctionActive && state.winner && (
        <div className="winner-announcement">
          <h2>🏆 Auction Winner!</h2>
          <div className="winner-name">{state.winner}</div>
          <div className="winning-bid">
            Winning Bid: {formatCurrency(state.winningBid || 0)}
          </div>
          <button
            onClick={resetAuction}
            style={{
              marginTop: '20px',
              padding: '12px 24px',
              background: 'white',
              color: '#f39c12',
              border: 'none',
              borderRadius: '8px',
              fontSize: '1rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🔄 Start New Auction
          </button>
        </div>
      )}

      {/* Highest Bid Display */}
      {state.bids.length > 0 && (
        <div className="highest-bid">
          <h3>🥇 Highest Bid</h3>
          <div className="highest-bid-amount">
            {formatCurrency(state.highestBid)}
          </div>
          <div style={{ fontSize: '1rem', opacity: 0.9 }}>
            by {state.bids[0]?.bidderName}
            {state.bids[0]?.isCurrentUser && ' (You)'}
          </div>
        </div>
      )}

      {/* Bid Form */}
      <BidForm />
    </div>
  );
};

export default AuctionCard;
