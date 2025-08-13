import React, { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { AuctionAction, AuctionState, Bid } from '../types/auction';
import { saveToStorage, loadFromStorage } from '../utils/storage';
import { generateId, getRandomBotName } from '../utils/format';
import whatsappService from '../services/whatsappService';
import eodReportService from '../services/eodReportService';

const initialState: AuctionState = {
  bids: [],
  highestBid: 100,
  minIncrement: 1,
  auctionEndTime: Date.now() + 5 * 60 * 1000,
  currentTime: Date.now(),
  username: '',
  isAuctionActive: true,
  winner: null,
  winningBid: null,
};

const auctionReducer = (state: AuctionState, action: AuctionAction): AuctionState => {
  switch (action.type) {
    case 'SET_USERNAME':
      return { ...state, username: action.payload };
    
    case 'PLACE_BID':
      const newBids = [action.payload, ...state.bids];
      return {
        ...state,
        bids: newBids,
        highestBid: action.payload.amount,
      };
    
    case 'UPDATE_TIMER':
      const isActive = action.payload < state.auctionEndTime;
      return {
        ...state,
        currentTime: action.payload,
        isAuctionActive: isActive,
      };
    
    case 'END_AUCTION':
      return {
        ...state,
        isAuctionActive: false,
        winner: action.payload.winner,
        winningBid: action.payload.winningBid,
      };
    
    case 'LOAD_FROM_STORAGE':
      return { ...state, ...action.payload };
    
    case 'SIMULATE_BOT_BID':
      const botBids = [action.payload, ...state.bids];
      return {
        ...state,
        bids: botBids,
        highestBid: action.payload.amount,
      };
    
    case 'RESET_AUCTION':
      return {
        ...initialState,
        username: state.username,
        auctionEndTime: Date.now() + 5 * 60 * 1000,
      };
    
    default:
      return state;
  }
};

interface AuctionContextType {
  state: AuctionState;
  dispatch: React.Dispatch<AuctionAction>;
  placeBid: (amount: number) => void;
  simulateBotBid: () => void;
  resetAuction: () => void;
}

const AuctionContext = createContext<AuctionContextType | undefined>(undefined);

export const AuctionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(auctionReducer, initialState);

  useEffect(() => {
    const savedState = loadFromStorage();
    if (savedState) {
      dispatch({ type: 'LOAD_FROM_STORAGE', payload: { ...initialState, ...savedState } });
    }

    // Schedule EOD reports
    eodReportService.scheduleEODReport();
  }, []);
  


  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      dispatch({ type: 'UPDATE_TIMER', payload: now });

      if (now >= state.auctionEndTime && state.isAuctionActive) {
        const winner = state.bids.length > 0 ? state.bids[0].bidderName : 'No bids';
        const winningBid = state.bids.length > 0 ? state.bids[0].amount : 0;
        dispatch({ 
          type: 'END_AUCTION', 
          payload: { winner, winningBid } 
        });

        // Send WhatsApp notification for auction end
        sendAuctionEndNotification(winner, winningBid);

        // Add to EOD tracking
        eodReportService.addCompletedAuction(
          state,
          'AAPL',
          state.auctionEndTime - (5 * 60 * 1000), // 5 minutes ago
          Date.now()
        );

        // Dispatch custom event to notify dashboard
        window.dispatchEvent(new CustomEvent('auctionCompleted', {
          detail: { winner, winningBid, totalBids: state.bids.length }
        }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [state.auctionEndTime, state.isAuctionActive]);

  useEffect(() => {
    if (!state.isAuctionActive) return;

    const simulateBot = () => {
      const botAmount = state.highestBid + state.minIncrement + Math.floor(Math.random() * 5);
      const botBid: Bid = {
        id: generateId(),
        bidderName: getRandomBotName(),
        amount: botAmount,
        timestamp: Date.now(),
        isCurrentUser: false,
      };
      dispatch({ type: 'SIMULATE_BOT_BID', payload: botBid });
    };

    const botTimer = setInterval(() => {
      if (state.isAuctionActive && Math.random() > 0.3) {
        simulateBot();
      }
    }, 10000 + Math.random() * 20000);

    return () => clearInterval(botTimer);
  }, [state.isAuctionActive, state.highestBid, state.minIncrement]);

  const placeBid = (amount: number) => {
    if (!state.username.trim()) {
      alert('Please enter your name first!');
      return;
    }

    if (amount <= state.highestBid) {
      alert(`Bid must be greater than ₹${state.highestBid.toFixed(2)}`);
      return;
    }

    if (amount < state.highestBid + state.minIncrement) {
      alert(`Bid must be at least ₹${(state.highestBid + state.minIncrement).toFixed(2)} (minimum increment: ₹${state.minIncrement.toFixed(2)})`);
      return;
    }

    const newBid: Bid = {
      id: generateId(),
      bidderName: state.username,
      amount,
      timestamp: Date.now(),
      isCurrentUser: true,
    };

    dispatch({ type: 'PLACE_BID', payload: newBid });

    // Send WhatsApp notification for new bid
    sendBidNotification(amount);
  };

  // Send bid notification to all users
  const sendBidNotification = async (bidAmount: number) => {
    try {
      // Get user settings from localStorage
      const userSettings = localStorage.getItem('userSettings');
      if (userSettings) {
        const settings = JSON.parse(userSettings);
        if (settings.notifications?.newBids && settings.phoneNumber) {
          await whatsappService.sendBidNotification(
            settings.phoneNumber,
            bidAmount,
            'AAPL'
          );
        }
      }
    } catch (error) {
      console.error('Failed to send bid notification:', error);
    }
  };

  // Send auction end notification
  const sendAuctionEndNotification = async (winner: string, winningBid: number) => {
    try {
      // Get user settings from localStorage
      const userSettings = localStorage.getItem('userSettings');
      if (userSettings) {
        const settings = JSON.parse(userSettings);
        if (settings.notifications?.auctionEnd && settings.phoneNumber) {
          await whatsappService.sendAuctionResult(
            settings.phoneNumber,
            { ...state, winner, winningBid },
            'AAPL'
          );
        }
      }
    } catch (error) {
      console.error('Failed to send auction end notification:', error);
    }
  };

  const simulateBotBid = () => {
    const botAmount = state.highestBid + state.minIncrement + Math.floor(Math.random() * 5);
    const botBid: Bid = {
      id: generateId(),
      bidderName: getRandomBotName(),
      amount: botAmount,
      timestamp: Date.now(),
      isCurrentUser: false,
    };
    dispatch({ type: 'SIMULATE_BOT_BID', payload: botBid });
  };

  const resetAuction = () => {
    dispatch({ type: 'RESET_AUCTION' });
  };

  const value: AuctionContextType = {
    state,
    dispatch,
    placeBid,
    simulateBotBid,
    resetAuction,
  };

  return (
    <AuctionContext.Provider value={value}>
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuction = (): AuctionContextType => {
  const context = useContext(AuctionContext);
  if (context === undefined) {
    throw new Error('useAuction must be used within an AuctionProvider');
  }
  return context;
};
