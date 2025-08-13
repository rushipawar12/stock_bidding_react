import type { AuctionState, Bid } from '../types/auction';
import whatsappService from './whatsappService';

export interface EODReport {
  date: string;
  totalAuctions: number;
  totalBids: number;
  totalVolume: number;
  highestBid: number;
  lowestBid: number;
  averageBid: number;
  topBidders: Array<{ name: string; totalBids: number; totalAmount: number }>;
  profitLoss: {
    totalRevenue: number;
    totalCost: number;
    netProfit: number;
    profitMargin: number;
  };
  auctionDetails: Array<{
    symbol: string;
    winner: string;
    winningBid: number;
    totalBids: number;
    duration: number;
  }>;
}

export class EODReportService {
  private static instance: EODReportService;
  private dailyAuctions: Array<{
    auctionState: AuctionState;
    symbol: string;
    startTime: number;
    endTime: number;
  }> = [];

  public static getInstance(): EODReportService {
    if (!EODReportService.instance) {
      EODReportService.instance = new EODReportService();
    }
    return EODReportService.instance;
  }

  // Add completed auction to daily tracking
  public addCompletedAuction(
    auctionState: AuctionState,
    symbol: string,
    startTime: number,
    endTime: number
  ): void {
    this.dailyAuctions.push({
      auctionState,
      symbol,
      startTime,
      endTime
    });
  }

  // Generate EOD report
  public generateEODReport(): EODReport {
    const today = new Date().toDateString();
    const todayAuctions = this.dailyAuctions.filter(
      auction => new Date(auction.endTime).toDateString() === today
    );

    if (todayAuctions.length === 0) {
      return this.generateEmptyReport(today);
    }

    // Calculate totals
    const totalAuctions = todayAuctions.length;
    const totalBids = todayAuctions.reduce((sum, auction) => sum + auction.auctionState.bids.length, 0);
    const totalVolume = todayAuctions.reduce((sum, auction) => sum + (auction.auctionState.winningBid || 0), 0);

    // Find highest and lowest bids
    const allBids = todayAuctions.flatMap(auction => auction.auctionState.bids);
    const bidAmounts = allBids.map(bid => bid.amount);
    const highestBid = Math.max(...bidAmounts);
    const lowestBid = Math.min(...bidAmounts);
    const averageBid = bidAmounts.reduce((sum, amount) => sum + amount, 0) / bidAmounts.length;

    // Calculate top bidders
    const bidderStats = this.calculateBidderStats(allBids);
    const topBidders = Object.entries(bidderStats)
      .map(([name, stats]) => ({
        name,
        totalBids: stats.count,
        totalAmount: stats.totalAmount
      }))
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5);

    // Calculate profit/loss (simplified model)
    const profitLoss = this.calculateProfitLoss(todayAuctions);

    // Get auction details
    const auctionDetails = todayAuctions.map(auction => ({
      symbol: auction.symbol,
      winner: auction.auctionState.winner || 'No winner',
      winningBid: auction.auctionState.winningBid || 0,
      totalBids: auction.auctionState.bids.length,
      duration: Math.round((auction.endTime - auction.startTime) / (1000 * 60)) // minutes
    }));

    return {
      date: today,
      totalAuctions,
      totalBids,
      totalVolume,
      highestBid,
      lowestBid,
      averageBid,
      topBidders,
      profitLoss,
      auctionDetails
    };
  }

  // Send EOD report via WhatsApp
  public async sendEODReport(phoneNumber: string): Promise<boolean> {
    try {
      const report = this.generateEODReport();
      const message = this.formatEODReportMessage(report);
      
      return await whatsappService.sendEODReport(phoneNumber, message);
    } catch (error) {
      console.error('Failed to send EOD report:', error);
      return false;
    }
  }

  // Send EOD report to all users
  public async sendEODReportToAllUsers(): Promise<void> {
    try {
      const report = this.generateEODReport();
      
      // Get all user settings from localStorage (in production, get from database)
      const userSettings = localStorage.getItem('userSettings');
      if (userSettings) {
        const settings = JSON.parse(userSettings);
        if (settings.notifications?.eodReport && settings.phoneNumber) {
          await this.sendEODReport(settings.phoneNumber);
        }
      }
    } catch (error) {
      console.error('Failed to send EOD reports to all users:', error);
    }
  }

  // Clear daily data (call at start of new day)
  public clearDailyData(): void {
    this.dailyAuctions = [];
  }

  private generateEmptyReport(date: string): EODReport {
    return {
      date,
      totalAuctions: 0,
      totalBids: 0,
      totalVolume: 0,
      highestBid: 0,
      lowestBid: 0,
      averageBid: 0,
      topBidders: [],
      profitLoss: {
        totalRevenue: 0,
        totalCost: 0,
        netProfit: 0,
        profitMargin: 0
      },
      auctionDetails: []
    };
  }

  private calculateBidderStats(bids: Bid[]): Record<string, { count: number; totalAmount: number }> {
    const stats: Record<string, { count: number; totalAmount: number }> = {};
    
    bids.forEach(bid => {
      if (!stats[bid.bidderName]) {
        stats[bid.bidderName] = { count: 0, totalAmount: 0 };
      }
      stats[bid.bidderName].count++;
      stats[bid.bidderName].totalAmount += bid.amount;
    });
    
    return stats;
  }

  private calculateProfitLoss(auctions: Array<{ auctionState: AuctionState; symbol: string }>): {
    totalRevenue: number;
    totalCost: number;
    netProfit: number;
    profitMargin: number;
  } {
    const totalRevenue = auctions.reduce((sum, auction) => sum + (auction.auctionState.winningBid || 0), 0);
    
    // Simplified cost model (in real app, you'd have actual costs)
    const baseCostPerAuction = 50; // Platform fees, operational costs
    const totalCost = auctions.length * baseCostPerAuction;
    
    const netProfit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    
    return {
      totalRevenue,
      totalCost,
      netProfit,
      profitMargin
    };
  }

  private formatEODReportMessage(report: EODReport): string {
    if (report.totalAuctions === 0) {
      return `📊 End of Day Report - ${report.date}\n\n` +
             `No auctions completed today.\n\n` +
             `Have a great day! 🌟`;
    }

    const profitEmoji = report.profitLoss.netProfit >= 0 ? '📈' : '📉';
    const profitColor = report.profitLoss.netProfit >= 0 ? '🟢' : '🔴';

    let message = `📊 End of Day Report - ${report.date}\n\n` +
                  `📈 Daily Summary:\n` +
                  `• Total Auctions: ${report.totalAuctions}\n` +
                  `• Total Bids: ${report.totalBids}\n` +
                  `• Total Volume: ₹${report.totalVolume.toFixed(2)}\n\n` +
                  `💰 Bid Analysis:\n` +
                  `• Highest Bid: ₹${report.highestBid.toFixed(2)}\n` +
                  `• Lowest Bid: ₹${report.lowestBid.toFixed(2)}\n` +
                  `• Average Bid: ₹${report.averageBid.toFixed(2)}\n\n` +
                  `${profitEmoji} Profit & Loss:\n` +
                  `• Total Revenue: ₹${report.profitLoss.totalRevenue.toFixed(2)}\n` +
                  `• Total Cost: ₹${report.profitLoss.totalCost.toFixed(2)}\n` +
                  `• Net Profit: ${profitColor}₹${report.profitLoss.netProfit.toFixed(2)}\n` +
                  `• Profit Margin: ${profitColor}${report.profitLoss.profitMargin.toFixed(1)}%\n\n`;

    if (report.topBidders.length > 0) {
      message += `🏆 Top Bidders:\n`;
      report.topBidders.forEach((bidder, index) => {
        message += `${index + 1}. ${bidder.name}: ${bidder.totalBids} bids, ₹${bidder.totalAmount.toFixed(2)}\n`;
      });
      message += '\n';
    }

    if (report.auctionDetails.length > 0) {
      message += `📋 Auction Details:\n`;
      report.auctionDetails.forEach((auction, index) => {
        message += `${index + 1}. ${auction.symbol}: ${auction.winner} won at ₹${auction.winningBid.toFixed(2)} (${auction.totalBids} bids, ${auction.duration}min)\n`;
      });
    }

    message += `\n📅 Report generated at ${new Date().toLocaleString()}`;
    
    return message;
  }

  // Schedule EOD report (call this once per day)
  public scheduleEODReport(): void {
    const now = new Date();
    const eodTime = new Date(now);
    eodTime.setHours(18, 0, 0, 0); // 6:00 PM
    
    if (now > eodTime) {
      eodTime.setDate(eodTime.getDate() + 1); // Schedule for tomorrow
    }
    
    const timeUntilEOD = eodTime.getTime() - now.getTime();
    
    setTimeout(() => {
      this.sendEODReportToAllUsers();
      this.clearDailyData();
      this.scheduleEODReport(); // Schedule for next day
    }, timeUntilEOD);
  }

  // Get daily statistics for dashboard
  public getDailyStats(): {
    totalAuctions: number;
    totalBids: number;
    totalVolume: number;
    averageBid: number;
  } {
    const report = this.generateEODReport();
    return {
      totalAuctions: report.totalAuctions,
      totalBids: report.totalBids,
      totalVolume: report.totalVolume,
      averageBid: report.averageBid
    };
  }
}

export default EODReportService.getInstance();
