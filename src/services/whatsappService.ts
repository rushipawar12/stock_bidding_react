import type { AuctionState } from '../types/auction';

// WhatsApp notification service
export class WhatsAppService {
  private static instance: WhatsAppService;
  private webhookUrl: string;
  private twilioAccountSid: string;
  private twilioAuthToken: string;
  private twilioWhatsAppNumber: string;
  private messageBirdApiKey: string;
  private isEnabled: boolean;

  private constructor() {
    // Load configuration from environment variables
    this.webhookUrl = import.meta.env.VITE_WHATSAPP_WEBHOOK || '';
    this.twilioAccountSid = import.meta.env.VITE_TWILIO_ACCOUNT_SID || '';
    this.twilioAuthToken = import.meta.env.VITE_TWILIO_AUTH_TOKEN || '';
    // Clean up Twilio phone number (remove spaces)
    this.twilioWhatsAppNumber = (import.meta.env.VITE_TWILIO_WHATSAPP_NUMBER || '').replace(/\s/g, '');
    this.messageBirdApiKey = import.meta.env.VITE_MESSAGEBIRD_API_KEY || '';
    this.isEnabled = import.meta.env.VITE_ENABLE_WHATSAPP === 'true';

    console.log('WhatsApp Service Configuration:');
    console.log('- Enabled:', this.isEnabled);
    console.log('- Webhook URL:', this.webhookUrl ? 'Configured' : 'Not configured');
    console.log('- Twilio SID:', this.twilioAccountSid ? 'Configured' : 'Not configured');
    console.log('- Twilio Token:', this.twilioAuthToken ? 'Configured' : 'Not configured');
    console.log('- Twilio WhatsApp Number:', this.twilioWhatsAppNumber || 'Not configured');
    console.log('- MessageBird:', this.messageBirdApiKey ? 'Configured' : 'Not configured');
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
    if (!this.isEnabled) {
      console.log('WhatsApp notifications are disabled');
      return false;
    }

    if (!phoneNumber || !this.validatePhoneNumber(phoneNumber)) {
      console.error('Invalid phone number:', phoneNumber);
      return false;
    }

    try {
      const message = this.formatAuctionResultMessage(auctionState, stockSymbol);
      return await this.sendMessage(phoneNumber, message);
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
    if (!this.isEnabled) {
      console.log('WhatsApp notifications are disabled');
      return false;
    }

    if (!phoneNumber || !this.validatePhoneNumber(phoneNumber)) {
      console.error('Invalid phone number:', phoneNumber);
      return false;
    }

    try {
      const message = `🎯 New bid placed on ${stockSymbol}!\n\nAmount: ₹${bidAmount.toFixed(2)}\nTime: ${new Date().toLocaleString()}\n\nStay tuned for more updates!`;
      return await this.sendMessage(phoneNumber, message);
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
    if (!this.isEnabled) {
      console.log('WhatsApp notifications are disabled');
      return false;
    }

    if (!phoneNumber || !this.validatePhoneNumber(phoneNumber)) {
      console.error('Invalid phone number:', phoneNumber);
      return false;
    }

    try {
      const message = `🚀 Auction Started!\n\nStock: ${stockSymbol}\nDuration: ${duration} minutes\n\nPlace your bids now!`;
      return await this.sendMessage(phoneNumber, message);
    } catch (error) {
      console.error('Failed to send auction start notification:', error);
      return false;
    }
  }

  // Send save settings notification
  public async sendSaveSettingsNotification(
    phoneNumber: string,
    userName: string
  ): Promise<boolean> {
    if (!this.isEnabled) {
      console.log('WhatsApp notifications are disabled');
      return false;
    }

    if (!phoneNumber || !this.validatePhoneNumber(phoneNumber)) {
      console.error('Invalid phone number:', phoneNumber);
      return false;
    }

    try {
      const message = `⚙️ Settings Saved!\n\nHello ${userName}, your preferences have been updated successfully.`;
      return await this.sendMessage(phoneNumber, message);
    } catch (error) {
      console.error('Failed to send save settings notification:', error);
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

  // Generic send message method
  private async sendMessage(phoneNumber: string, message: string): Promise<boolean> {
    const formattedPhone = this.formatPhoneNumber(phoneNumber);

    // Try different sending methods in order of preference
    // Prioritize Twilio if properly configured
    if (this.twilioAccountSid && this.twilioAuthToken && this.twilioWhatsAppNumber) {
      console.log('🔄 Using Twilio WhatsApp API...');
      return await this.sendViaTwilio(formattedPhone, message);
    } else if (this.messageBirdApiKey) {
      console.log('🔄 Using MessageBird API...');
      return await this.sendViaMessageBird(formattedPhone, message);
    } else if (this.webhookUrl && this.webhookUrl !== 'https://web.whatsapp.com/') {
      console.log('🔄 Using custom webhook...');
      return await this.sendViaWebhook(formattedPhone, message);
    } else {
      console.log('🔄 Using simulation mode (no valid provider configured)...');
      return await this.sendViaWhatsAppWeb(formattedPhone, message);
    }
  }

  // Send via Twilio WhatsApp API
  private async sendViaTwilio(phoneNumber: string, message: string): Promise<boolean> {
    try {
      console.log('📱 Sending via Twilio WhatsApp API...');
      console.log('📋 Twilio Configuration:');
      console.log('- Account SID:', this.twilioAccountSid);
      console.log('- From Number:', this.twilioWhatsAppNumber);
      console.log('- To Number:', phoneNumber);
      console.log('- Message Length:', message.length);

      const auth = btoa(`${this.twilioAccountSid}:${this.twilioAuthToken}`);
      const url = `https://api.twilio.com/2010-04-01/Accounts/${this.twilioAccountSid}/Messages.json`;

      const body = new URLSearchParams({
        From: `whatsapp:${this.twilioWhatsAppNumber}`,
        To: `whatsapp:${phoneNumber}`,
        Body: message
      });

      console.log('🔗 Request URL:', url);
      console.log('📤 Request Body:', body.toString());

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body
      });

      console.log('📥 Response Status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`❌ Twilio API failed with status ${response.status}:`);
        console.error('Error details:', errorText);

        // Try to parse error JSON for better debugging
        try {
          const errorJson = JSON.parse(errorText);
          console.error('Parsed error:', errorJson);
        } catch (e) {
          console.error('Raw error text:', errorText);
        }
        return false;
      }

      const result = await response.json();
      console.log('✅ Twilio message sent successfully!');
      console.log('📋 Response details:', result);
      return true;
    } catch (error) {
      console.error('❌ Twilio error:', error);
      return false;
    }
  }

  // Send via MessageBird WhatsApp API
  private async sendViaMessageBird(phoneNumber: string, message: string): Promise<boolean> {
    try {
      console.log('📱 Sending via MessageBird WhatsApp API...');

      const response = await fetch('https://conversations.messagebird.com/v1/send', {
        method: 'POST',
        headers: {
          'Authorization': `AccessKey ${this.messageBirdApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          type: 'text',
          content: {
            text: message
          },
          channelId: 'whatsapp'
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`MessageBird API failed with status ${response.status}: ${errorText}`);
        return false;
      }

      const result = await response.json();
      console.log('✅ MessageBird message sent successfully:', result.id);
      return true;
    } catch (error) {
      console.error('❌ MessageBird error:', error);
      return false;
    }
  }

  // Send via webhook (for production)
  private async sendViaWebhook(phoneNumber: string, message: string): Promise<boolean> {
    try {
      console.log(`📱 Sending webhook to: ${this.webhookUrl}`);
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
      console.log(`Webhook response status: ${response.status}`);
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Webhook failed with status ${response.status}: ${errorText}`);
        return false;
      }
      console.log('✅ Webhook sent successfully');
      return true;
    } catch (error) {
      console.error('❌ Webhook error:', error);
      return false;
    }
  }

  // Public method for EOD reports
  public async sendEODReport(phoneNumber: string, message: string): Promise<boolean> {
    if (!this.isEnabled) {
      console.log('WhatsApp notifications are disabled');
      return false;
    }

    if (!phoneNumber || !this.validatePhoneNumber(phoneNumber)) {
      console.error('Invalid phone number:', phoneNumber);
      return false;
    }

    try {
      console.log('📱 Sending EOD report via WhatsApp...');
      console.log(`To: ${phoneNumber}`);
      console.log(`Message length: ${message.length} characters`);

      return await this.sendMessage(phoneNumber, message);
    } catch (error) {
      console.error('Error in sendEODReport:', error);
      return false;
    }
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
    if (!phoneNumber) return false;

    // Remove spaces and other formatting
    const cleaned = phoneNumber.replace(/[\s\-\(\)]/g, '');

    // Check for valid international format
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    const isValid = phoneRegex.test(cleaned);

    console.log('📞 Phone validation:');
    console.log('- Original:', phoneNumber);
    console.log('- Cleaned:', cleaned);
    console.log('- Valid:', isValid);

    return isValid;
  }

  // Format phone number for WhatsApp
  public formatPhoneNumber(phoneNumber: string): string {
    if (!phoneNumber) return '';

    // Remove all spaces, dashes, parentheses
    let formatted = phoneNumber.replace(/[\s\-\(\)]/g, '');

    // Add country code if not present
    if (!formatted.startsWith('+')) {
      // If it starts with 91 (India code), add +
      if (formatted.startsWith('91') && formatted.length === 12) {
        formatted = '+' + formatted;
      } else {
        // Default to India (+91) for 10-digit numbers
        formatted = '+91' + formatted;
      }
    }

    console.log('📱 Phone formatting:');
    console.log('- Original:', phoneNumber);
    console.log('- Formatted:', formatted);

    return formatted;
  }
}

export default WhatsAppService.getInstance();