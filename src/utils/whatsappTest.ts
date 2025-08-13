import whatsappService from '../services/whatsappService';
import eodReportService from '../services/eodReportService';

// WhatsApp testing utilities
export class WhatsAppTestUtils {
  
  // Test basic WhatsApp configuration
  static testConfiguration(): void {
    console.log('🔧 WhatsApp Configuration Test');
    console.log('================================');
    
    const config = {
      enabled: import.meta.env.VITE_ENABLE_WHATSAPP === 'true',
      webhook: !!import.meta.env.VITE_WHATSAPP_WEBHOOK,
      twilio: !!(import.meta.env.VITE_TWILIO_ACCOUNT_SID && import.meta.env.VITE_TWILIO_AUTH_TOKEN),
      messageBird: !!import.meta.env.VITE_MESSAGEBIRD_API_KEY
    };
    
    console.log('✅ Enabled:', config.enabled);
    console.log('🔗 Webhook configured:', config.webhook);
    console.log('📱 Twilio configured:', config.twilio);
    console.log('🐦 MessageBird configured:', config.messageBird);
    
    if (!config.enabled) {
      console.warn('⚠️ WhatsApp is disabled. Set VITE_ENABLE_WHATSAPP=true');
    }
    
    if (!config.webhook && !config.twilio && !config.messageBird) {
      console.warn('⚠️ No WhatsApp provider configured. Messages will be simulated.');
    }
  }
  
  // Test phone number validation
  static testPhoneValidation(phoneNumber: string): boolean {
    console.log(`📞 Testing phone number: ${phoneNumber}`);
    
    const isValid = whatsappService.validatePhoneNumber(phoneNumber);
    const formatted = whatsappService.formatPhoneNumber(phoneNumber);
    
    console.log('✅ Valid:', isValid);
    console.log('📱 Formatted:', formatted);
    
    return isValid;
  }
  
  // Send test notification
  static async sendTestNotification(phoneNumber: string): Promise<boolean> {
    console.log('🧪 Sending test notification...');
    
    if (!this.testPhoneValidation(phoneNumber)) {
      console.error('❌ Invalid phone number');
      return false;
    }
    
    try {
      const success = await whatsappService.sendAuctionStartNotification(
        phoneNumber,
        'TEST',
        5
      );
      
      if (success) {
        console.log('✅ Test notification sent successfully');
      } else {
        console.error('❌ Test notification failed');
      }
      
      return success;
    } catch (error) {
      console.error('❌ Test notification error:', error);
      return false;
    }
  }
  
  // Send test EOD report
  static async sendTestEODReport(phoneNumber: string): Promise<boolean> {
    console.log('📊 Sending test EOD report...');

    if (!this.testPhoneValidation(phoneNumber)) {
      console.error('❌ Invalid phone number');
      return false;
    }

    try {
      // Add realistic sample data
      eodReportService.addSampleData();

      const success = await eodReportService.sendEODReport(phoneNumber);

      if (success) {
        console.log('✅ Test EOD report sent successfully');
      } else {
        console.error('❌ Test EOD report failed');
      }

      return success;
    } catch (error) {
      console.error('❌ Test EOD report error:', error);
      return false;
    }
  }
  
  // Run all tests
  static async runAllTests(phoneNumber?: string): Promise<void> {
    console.log('🚀 Running WhatsApp Integration Tests');
    console.log('=====================================');
    
    // Test configuration
    this.testConfiguration();
    console.log('');
    
    if (phoneNumber) {
      // Test phone validation
      const isValidPhone = this.testPhoneValidation(phoneNumber);
      console.log('');
      
      if (isValidPhone) {
        // Test notification
        await this.sendTestNotification(phoneNumber);
        console.log('');
        
        // Test EOD report
        await this.sendTestEODReport(phoneNumber);
      }
    } else {
      console.log('📞 No phone number provided. Skipping notification tests.');
      console.log('💡 Usage: WhatsAppTestUtils.runAllTests("+919876543210")');
    }
    
    console.log('');
    console.log('🏁 Tests completed. Check console for results.');
  }
}

// Make it available globally for browser console testing
if (typeof window !== 'undefined') {
  (window as any).WhatsAppTestUtils = WhatsAppTestUtils;
  console.log('💡 WhatsApp test utilities available as window.WhatsAppTestUtils');
  console.log('💡 Try: WhatsAppTestUtils.runAllTests("+919876543210")');
}

export default WhatsAppTestUtils;
