# WhatsApp Integration Setup Guide

This guide will help you set up WhatsApp notifications for your stock bidding application.

## Current Issues Fixed

✅ **Environment Variable Format**: Fixed invalid `.env` file format  
✅ **Service Configuration**: Added support for multiple WhatsApp providers  
✅ **Error Handling**: Improved validation and error messages  
✅ **EOD Scheduling**: Automatically schedules daily reports at 6 PM  
✅ **Phone Number Validation**: Added proper phone number formatting  

## Setup Options

### Option 1: Twilio WhatsApp API (Recommended)

1. **Create Twilio Account**
   - Go to [Twilio Console](https://console.twilio.com/)
   - Sign up for a free account
   - Get your Account SID and Auth Token

2. **Set up WhatsApp Sandbox**
   - Navigate to Messaging > Try it out > Send a WhatsApp message
   - Follow the sandbox setup instructions
   - Get your WhatsApp sandbox number

3. **Configure Environment Variables**
   ```env
   VITE_TWILIO_ACCOUNT_SID=your_account_sid_here
   VITE_TWILIO_AUTH_TOKEN=your_auth_token_here
   VITE_TWILIO_WHATSAPP_NUMBER=+14155238886
   VITE_ENABLE_WHATSAPP=true
   ```

### Option 2: MessageBird API

1. **Create MessageBird Account**
   - Go to [MessageBird Dashboard](https://dashboard.messagebird.com/)
   - Sign up and verify your account
   - Get your API key

2. **Configure Environment Variables**
   ```env
   VITE_MESSAGEBIRD_API_KEY=your_api_key_here
   VITE_ENABLE_WHATSAPP=true
   ```

### Option 3: Custom Webhook

1. **Set up your webhook endpoint**
   - Create an endpoint that accepts POST requests
   - Handle the JSON payload: `{phone, message, timestamp}`

2. **Configure Environment Variables**
   ```env
   VITE_WHATSAPP_WEBHOOK=https://your-webhook-url.com/whatsapp
   VITE_ENABLE_WHATSAPP=true
   ```

### Option 4: Development Mode (Testing)

For testing without real WhatsApp integration:

```env
VITE_ENABLE_WHATSAPP=true
# Leave other variables empty for simulation mode
```

## Configuration Steps

1. **Update .env file**
   ```bash
   # Copy the example and fill in your credentials
   cp .env .env.local
   # Edit .env.local with your actual credentials
   ```

2. **Restart the development server**
   ```bash
   npm run dev
   ```

3. **Test the integration**
   - Go to User Profile settings
   - Enter your WhatsApp number (with country code)
   - Save settings to trigger a test notification
   - Check console for success/error messages

## Phone Number Format

- **Include country code**: +91 for India, +1 for US, etc.
- **Examples**: 
  - India: +919876543210
  - US: +15551234567
  - UK: +447911123456

## Features

### Automatic Notifications

1. **Bid Notifications**: Sent when new bids are placed
2. **Auction Start**: Sent when auctions begin
3. **Auction End**: Sent with winner details
4. **EOD Reports**: Daily summary at 6 PM

### Manual Actions

1. **Test EOD Report**: Send report immediately from Dashboard
2. **Settings Test**: Test notification when saving profile

## Troubleshooting

### Common Issues

1. **"WhatsApp notifications are disabled"**
   - Set `VITE_ENABLE_WHATSAPP=true` in .env

2. **"Invalid phone number"**
   - Include country code (+91, +1, etc.)
   - Remove spaces and special characters

3. **"No webhook configured"**
   - Set up one of the provider options above
   - Check environment variables are loaded

4. **Twilio errors**
   - Verify Account SID and Auth Token
   - Check WhatsApp sandbox setup
   - Ensure phone number is verified in sandbox

### Debug Mode

Check browser console for detailed logs:
- Configuration status on app start
- Message sending attempts
- API responses and errors

### Testing

1. **Profile Settings**: Save settings with phone number
2. **Dashboard**: Use "Send EOD Report Now" button
3. **Bidding**: Place bids to trigger notifications
4. **Console Logs**: Monitor for success/error messages

## Production Deployment

1. **Use environment-specific .env files**
2. **Secure API credentials**
3. **Set up proper webhook endpoints**
4. **Monitor notification delivery**
5. **Implement rate limiting**

## Support

If you encounter issues:
1. Check browser console for error messages
2. Verify environment variables are set correctly
3. Test with a simple webhook service first
4. Ensure phone numbers include country codes
