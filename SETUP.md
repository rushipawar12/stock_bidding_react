# 🚀 Stock Bidding Auction App - Setup Guide

## Features Added
- ✅ **Firebase Authentication** - User login/signup
- ✅ **WhatsApp Notifications** - Real-time auction updates
- ✅ **User Profile** - WhatsApp number and notification preferences
- ✅ **Auction Integration** - Automatic notifications on bids and auction end

## 🔥 Firebase Setup

### 1. Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `stock-bidding-auction`
4. Enable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication
1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password"
5. Click "Save"

### 3. Get Firebase Config
1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Add app" → Web app
4. Register app with name: `stock-bidding-web`
5. Copy the config object

### 4. Update Firebase Config
Replace the config in `src/config/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-actual-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "your-sender-id",
  appId: "your-app-id"
};
```

## 📱 WhatsApp Integration

### Option 1: WhatsApp Business API (Recommended)
1. **Twilio WhatsApp API**
   - Sign up at [Twilio](https://www.twilio.com/)
   - Get WhatsApp Business API access
   - Use the Twilio SDK for sending messages

2. **MessageBird**
   - Sign up at [MessageBird](https://messagebird.com/)
   - Enable WhatsApp Business API
   - Use their REST API

### Option 2: Webhook Service (Development)
For development/testing, you can use:
- [Ultramsg](https://ultramsg.com/) - WhatsApp API service
- [ChatAPI](https://chat-api.com/) - WhatsApp Business API
- [WAMR](https://wamr.app/) - WhatsApp API

### Option 3: Custom Webhook
Create your own webhook service that forwards messages to WhatsApp.

## 🔧 Environment Variables
Create a `.env` file in the root directory:

```env
REACT_APP_WHATSAPP_WEBHOOK=https://your-webhook-url.com/api/whatsapp
```

## 🚀 Running the App

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Test the App
1. Open `http://localhost:5173`
2. Sign up with email/password
3. Go to Profile → Set WhatsApp number
4. Test notifications by placing bids

## 📋 WhatsApp Notification Types

### 1. Auction Start
```
🚀 Auction Started!

Stock: AAPL
Duration: 5 minutes

Place your bids now!
```

### 2. New Bid
```
🎯 New bid placed on AAPL!

Amount: ₹105.00
Time: 12:30:45 PM

Stay tuned for more updates!
```

### 3. Auction End
```
🏆 Auction Result - AAPL

Winner: John Doe
Winning Bid: ₹125.00
Total Bids: 8
End Time: 12:35:00 PM

Congratulations to the winner! 🎉
```

## 🔒 Security Notes

### Firebase Security Rules
Add these Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /auctions/{auctionId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

### WhatsApp API Security
- Store API keys in environment variables
- Use HTTPS for webhook endpoints
- Validate incoming webhook requests
- Rate limit API calls

## 🎯 Next Steps

### Production Deployment
1. **Deploy to Vercel/Netlify**
   ```bash
   npm run build
   ```

2. **Set up Firebase Hosting**
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase init hosting
   firebase deploy
   ```

3. **Configure Custom Domain**
   - Add custom domain in Firebase Console
   - Update DNS records

### Advanced Features
- **Real-time Database**: Store auction data in Firestore
- **Push Notifications**: Add browser push notifications
- **Email Notifications**: Send email updates
- **Admin Panel**: Manage auctions and users
- **Payment Integration**: Add payment processing

## 🐛 Troubleshooting

### Common Issues
1. **Firebase Auth Error**: Check API key and domain settings
2. **WhatsApp Not Sending**: Verify webhook URL and API credentials
3. **Build Errors**: Clear node_modules and reinstall dependencies

### Debug Mode
Enable debug logging in `src/services/whatsappService.ts`:
```typescript
console.log('📱 WhatsApp Debug:', { phoneNumber, message });
```

## 📞 Support
For issues or questions:
- Check Firebase Console logs
- Review browser console for errors
- Test WhatsApp webhook endpoints
- Verify environment variables

---

**Happy Bidding! 🎯💰**
