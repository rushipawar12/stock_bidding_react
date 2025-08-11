import React from 'react';
import { useAuction } from '../context/auctionContext';
import { formatCurrency, formatRelativeTime } from '../utils/format';

const OrderBook: React.FC = () => {
  const { state } = useAuction();
  

  // Get top 5 bids sorted by amount (descending)
  const topBids = [...state.bids]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  if (topBids.length === 0) {
    return (
      <div className="order-book">
        <h3>📊 Order Book</h3>
        <div style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
          No bids yet. Be the first to bid!
        </div>
      </div>
    );
  }

  return (
    <div className="order-book">
      <h3>📊 Order Book (Top 5)</h3>
      <div>
        {topBids.map((bid, index) => (
          <div key={bid.id} className="bid-item">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="bid-rank">{index + 1}</span>
              <div>
                <div className="bidder-name">
                  {bid.bidderName}
                  {bid.isCurrentUser && ' (You)'}
                </div>
                <div className="bid-time">{formatRelativeTime(bid.timestamp)}</div>
              </div>
            </div>
            <div className="bid-amount">{formatCurrency(bid.amount)}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderBook;
