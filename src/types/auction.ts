export interface Bid {
  id: string;
  bidderName: string;
  amount: number;
  timestamp: number;
  isCurrentUser: boolean;
}

export interface AuctionState {
  bids: Bid[];
  highestBid: number;
  minIncrement: number;
  auctionEndTime: number;
  currentTime: number;
  username: string;
  isAuctionActive: boolean;
  winner: string | null;
  winningBid: number | null;
}

export interface StockInfo {
  symbol: string;
  name: string;
  currentPrice: number;
}

export type AuctionAction =
  | { type: 'SET_USERNAME'; payload: string }
  | { type: 'PLACE_BID'; payload: Bid }
  | { type: 'UPDATE_TIMER'; payload: number }
  | { type: 'END_AUCTION'; payload: { winner: string; winningBid: number } }
  | { type: 'LOAD_FROM_STORAGE'; payload: AuctionState }
  | { type: 'SIMULATE_BOT_BID'; payload: Bid }
  | { type: 'RESET_AUCTION' };

export interface TimerState {
  minutes: number;
  seconds: number;
  isExpired: boolean;
}
