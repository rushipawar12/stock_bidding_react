import type { AuctionState } from '../types/auction';

// WhatsApp notification service
export class WhatsAppService {
  private static instance: WhatsAppService;
  private webhookUrl: string;

  private constructor() {
    // You can use services like:
    // - WhatsApp Business API
    // - Twilio WhatsApp API
    // - MessageBird
    // - Or a custom webhook service
    this.webhookUrl = import.meta.env.VITE_WHATSAPP_WEBHOOK || '';
  }

  public static getInstance(): WhatsAppService {
    if (!WhatsAppService.instance) {
      WhatsAppService.instance = new WhatsAppService();
    }
    return WhatsAppService.instance;
  }

  // Send auction result notification
  public async sendAuctionResult(
    phoneNumber: string,
    auctionState: AuctionState,
    stockSymbol: string
  ): Promise<boolean> {
    try {
      const message = this.formatAuctionResultMessage(auctionState, stockSymbol);
      
      // Method 1: Using WhatsApp Business API
      if (this.webhookUrl) {
        return await this.sendViaWebhook(phoneNumber, message);
      }
      
      // Method 2: Using WhatsApp Web API (for development/testing)
      return await this.sendViaWhatsAppWeb(phoneNumber, message);
      
    } catch (error) {
      console.error('Failed to send WhatsApp notification:', error);
      return false;
    }
  }

  // Send bid notification
  public async sendBidNotification(
    phoneNumber: string,
    bidAmount: number,
    stockSymbol: string
  ): Promise<boolean> {
    try {
      const message = `🎯 New bid placed on ${stockSymbol}!\n\nAmount: ₹${bidAmount.toFixed(2)}\nTime: ${new Date().toLocaleString()}\n\nStay tuned for more updates!`;
      
      if (this.webhookUrl) {
        return await this.sendViaWebhook(phoneNumber, message);
      }
      
      return await this.sendViaWhatsAppWeb(phoneNumber, message);
      
    } catch (error) {
      console.error('Failed to send bid notification:', error);
      return false;
    }
  }

  // Send auction start notification
  public async sendAuctionStartNotification(
    phoneNumber: string,
    stockSymbol: string,
    duration: number
  ): Promise<boolean> {
    try {
      const message = `🚀 Auction Started!\n\nStock: ${stockSymbol}\nDuration: ${duration} minutes\n\nPlace your bids now!`;
      
      if (this.webhookUrl) {
        return await this.sendViaWebhook(phoneNumber, message);
      }
      
      return await this.sendViaWhatsAppWeb(phoneNumber, message);
      
    } catch (error) {
      console.error('Failed to send auction start notification:', error);
      return false;
    }
  }

  private formatAuctionResultMessage(auctionState: AuctionState, stockSymbol: string): string {
    if (!auctionState.winner || !auctionState.winningBid) {
      return `🏁 Auction Ended - ${stockSymbol}\n\nNo bids were placed in this auction.`;
    }

    return `🏆 Auction Result - ${stockSymbol}\n\n` +
           `Winner: ${auctionState.winner}\n` +
           `Winning Bid: ₹${auctionState.winningBid.toFixed(2)}\n` +
           `Total Bids: ${auctionState.bids.length}\n` +
           `End Time: ${new Date().toLocaleString()}\n\n` +
           `Congratulations to the winner! 🎉`;
  }

  // Send via webhook (for production)
  private async sendViaWebhook(phoneNumber: string, message: string): Promise<boolean> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone: phoneNumber,
          message: message,
          timestamp: new Date().toISOString()
        })
      });

      return response.ok;
    } catch (error) {
      console.error('Webhook error:', error);
      return false;
    }
  }

  // Public method for EOD reports
  public async sendEODReport(phoneNumber: string, message: string): Promise<boolean> {
    return this.sendViaWebhook(phoneNumber, message);
  }

  // Send via WhatsApp Web (for development/testing)
  private async sendViaWhatsAppWeb(phoneNumber: string, message: string): Promise<boolean> {
    try {
      // This is a simplified version for development
      // In production, you'd use a proper WhatsApp Business API
      
      // For now, we'll simulate the notification
      console.log('📱 WhatsApp Notification (Simulated):');
      console.log(`To: ${phoneNumber}`);
      console.log(`Message: ${message}`);
      
      // You can integrate with services like:
      // - Twilio WhatsApp API
      // - MessageBird
      // - WhatsApp Business API
      
      return true; // Simulate success
    } catch (error) {
      console.error('WhatsApp Web error:', error);
      return false;
    }
  }

  // Validate phone number format
  public validatePhoneNumber(phoneNumber: string): boolean {
    // Basic validation - you might want to use a library like libphonenumber-js
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    return phoneRegex.test(phoneNumber.replace(/\s/g, ''));
  }

  // Format phone number for WhatsApp
  public formatPhoneNumber(phoneNumber: string): string {
    let formatted = phoneNumber.replace(/\s/g, '');
    
    // Add country code if not present
    if (!formatted.startsWith('+')) {
      formatted = '+91' + formatted; // Default to India (+91)
    }
    
    return formatted;
  }
}

export default WhatsAppService.getInstance();
