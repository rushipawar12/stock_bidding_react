import React from 'react';
import { useAuction } from '../context/auctionContext';
import { formatCurrency, formatTime } from '../utils/format';

const BidHistory: React.FC = () => {
  const { state } = useAuction();

  // Get latest 10 bids
  const recentBids = state.bids.slice(0, 10);

  if (recentBids.length === 0) {
    return (
      <div className="bid-history">
        <h3>📜 Bid History</h3>
        <div style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
          No bids yet. Start the bidding!
        </div>
      </div>
    );
  }

  return (
    <div className="bid-history">
      <h3>📜 Bid History (Latest 10)</h3>
      <div>
        {recentBids.map((bid) => (
          <div key={bid.id} className="bid-item">
            <div>
              <div className="bidder-name">
                {bid.bidderName}
                {bid.isCurrentUser && ' (You)'}
              </div>
              <div className="bid-time">{formatTime(bid.timestamp)}</div>
            </div>
            <div className="bid-amount">{formatCurrency(bid.amount)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BidHistory;
