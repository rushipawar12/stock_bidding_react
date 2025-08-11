import React, { useState } from 'react';
import { useAuction } from '../context/auctionContext';
import { formatCurrency } from '../utils/format';

const BidForm: React.FC = () => {
  const { state, dispatch, placeBid } = useAuction();
  const [bidAmount, setBidAmount] = useState('');
  const [username, setUsername] = useState(state.username);
  const [error, setError] = useState('');

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUsername(e.target.value);
    dispatch({ type: 'SET_USERNAME', payload: e.target.value });
  };

  const handleBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Please enter your name first!');
      return;
    }

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }

    if (amount <= state.highestBid) {
      setError(`Bid must be greater than ${formatCurrency(state.highestBid)}`);
      return;
    }

    if (amount < state.highestBid + state.minIncrement) {
      setError(`Bid must be at least ${formatCurrency(state.highestBid + state.minIncrement)} (minimum increment: ${formatCurrency(state.minIncrement)})`);
      return;
    }

    placeBid(amount);
    setBidAmount('');
  };

  const getSuggestedBid = () => {
    return state.highestBid + state.minIncrement;
  };

  const handleQuickBid = (increment: number) => {
    const suggestedAmount = state.highestBid + increment;
    setBidAmount(suggestedAmount.toString());
  };

  return (
    <div className="bid-form">
      <h3>🎯 Place Your Bid</h3>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleBidSubmit}>
        <div className="form-group">
          <label htmlFor="username">Your Name:</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={handleUsernameChange}
            placeholder="Enter your name"
            disabled={!state.isAuctionActive}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="bidAmount">Bid Amount (₹):</label>
          <input
            type="number"
            id="bidAmount"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            placeholder={`Min: ${formatCurrency(getSuggestedBid())}`}
            min={getSuggestedBid()}
            step="0.01"
            disabled={!state.isAuctionActive}
            required
          />
        </div>

        <div className="form-group">
          <label>Quick Bids:</label>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => handleQuickBid(state.minIncrement)}
              disabled={!state.isAuctionActive}
              style={{
                padding: '8px 16px',
                border: '1px solid #667eea',
                borderRadius: '6px',
                background: 'white',
                color: '#667eea',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              +₹{state.minIncrement}
            </button>
            <button
              type="button"
              onClick={() => handleQuickBid(5)}
              disabled={!state.isAuctionActive}
              style={{
                padding: '8px 16px',
                border: '1px solid #667eea',
                borderRadius: '6px',
                background: 'white',
                color: '#667eea',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              +₹5
            </button>
            <button
              type="button"
              onClick={() => handleQuickBid(10)}
              disabled={!state.isAuctionActive}
              style={{
                padding: '8px 16px',
                border: '1px solid #667eea',
                borderRadius: '6px',
                background: 'white',
                color: '#667eea',
                cursor: 'pointer',
                fontSize: '0.9rem'
              }}
            >
              +₹10
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="bid-button"
          disabled={!state.isAuctionActive || !username.trim()}
        >
          {state.isAuctionActive ? '🚀 Place Bid' : 'Auction Ended'}
        </button>
      </form>

      <div style={{ marginTop: '15px', fontSize: '0.9rem', color: '#666' }}>
        <strong>Current highest bid:</strong> {formatCurrency(state.highestBid)}<br />
        <strong>Minimum increment:</strong> {formatCurrency(state.minIncrement)}
      </div>
    </div>
  );
};

export default BidForm;
