import React from 'react';
import { useAuction } from '../context/auctionContext';

const Timer: React.FC = () => {
  const { state } = useAuction();
  
  const calculateTimeRemaining = () => {
    const timeLeft = Math.max(0, state.auctionEndTime - state.currentTime);
    const minutes = Math.floor(timeLeft / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    
    return { minutes, seconds, isExpired: timeLeft <= 0 };
  };

  const { minutes, seconds, isExpired } = calculateTimeRemaining();

  const formatTime = (value: number): string => {
    return value.toString().padStart(2, '0');
  };

  if (isExpired) {
    return (
      <div className="timer time-expired">
        <h3>⏰ Auction Ended</h3>
        <div className="time-remaining">00:00</div>
      </div>
    );
  }

  return (
    <div className="timer">
      <h3>⏰ Time Remaining</h3>
      <div className="time-remaining">
        {formatTime(minutes)}:{formatTime(seconds)}
      </div>
    </div>
  );
};

export default Timer;
