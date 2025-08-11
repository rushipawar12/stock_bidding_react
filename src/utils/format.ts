export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

export const formatRelativeTime = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ago`;
  } else if (minutes > 0) {
    return `${minutes}m ago`;
  } else {
    return `${seconds}s ago`;
  }
};

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
};

export const getRandomBotName = (): string => {
  const botNames = [
    'TradingBot_Alpha',
    'StockMaster_Pro',
    'AuctionBot_2024',
    'SmartTrader_X',
    'BidMaster_AI',
    'StockGuru_Bot',
    'TradeWizard_Pro',
    'AuctionKing_Bot',
    'StockNinja_AI',
    'BidHunter_Pro'
  ];
  return botNames[Math.floor(Math.random() * botNames.length)];
};
