import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/authContext';
import whatsappService from '../services/whatsappService';
import eodReportService from '../services/eodReportService';

const UserProfile: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [notifications, setNotifications] = useState({
    auctionStart: true,
    newBids: true,
    auctionEnd: true,
    eodReport: true
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Load existing settings on mount
  useEffect(() => {
    const userSettings = localStorage.getItem('userSettings');
    if (userSettings) {
      try {
        const settings = JSON.parse(userSettings);
        if (settings.phoneNumber) {
          setPhoneNumber(settings.phoneNumber);
        }
        if (settings.notifications) {
          setNotifications(settings.notifications);
        }
      } catch (error) {
        console.error('Error loading user settings:', error);
      }
    }
  }, []);

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    
    // Auto-format phone number
    if (value && !value.startsWith('+')) {
      setPhoneNumber('+91' + value.replace(/\D/g, ''));
    } else {
      setPhoneNumber(value);
    }
  };

  const handleSaveSettings = async () => {
    setLoading(true);
    setMessage('');

    try {
      // Validate phone number
      if (phoneNumber && !whatsappService.validatePhoneNumber(phoneNumber)) {
        setMessage('Please enter a valid phone number');
        setLoading(false);
        return;
      }

      // Save to localStorage for now (in production, save to Firebase)
      const userSettings = {
        phoneNumber: phoneNumber ? whatsappService.formatPhoneNumber(phoneNumber) : '',
        notifications,
        email: currentUser?.email,
        lastUpdated: new Date().toISOString()
      };

      localStorage.setItem('userSettings', JSON.stringify(userSettings));
      
      // Test WhatsApp notification
      if (phoneNumber) {
        const success = await whatsappService.sendAuctionStartNotification(
          whatsappService.formatPhoneNumber(phoneNumber),
          'AAPL',
          5
        );
        
        if (success) {
          setMessage('✅ Settings saved! Test notification sent to WhatsApp.');
          setTimeout(() => setMessage(''), 5000);
        } else {
          setMessage('⚠️ Settings saved, but test notification failed.');
          setTimeout(() => setMessage(''), 5000);
        }
      } else {
        setMessage('✅ Settings saved!');
        setTimeout(() => setMessage(''), 3000);
      }

    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage('❌ Error saving settings');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleTestEODReport = async () => {
    if (!phoneNumber) {
      setMessage('Please enter your WhatsApp number first');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      console.log('Testing EOD report...');

      // Add sample data for a realistic EOD report
      eodReportService.addSampleData();

      const success = await eodReportService.sendEODReport(
        whatsappService.formatPhoneNumber(phoneNumber)
      );

      if (success) {
        setMessage('✅ EOD report sent successfully! Check console for details.');
        setTimeout(() => setMessage(''), 5000);
      } else {
        setMessage('⚠️ Failed to send EOD report. Check console for details.');
        setTimeout(() => setMessage(''), 5000);
      }
    } catch (error) {
      console.error('Error testing EOD report:', error);
      setMessage('❌ Error sending EOD report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-profile">
      <div className="profile-card">
        <h2>👤 User Profile</h2>
        
        <div className="user-info">
          <p><strong>Email:</strong> {currentUser?.email}</p>
          <p><strong>User ID:</strong> {currentUser?.uid}</p>
        </div>

        <div className="settings-section">
          <h3>📱 WhatsApp Notifications</h3>
          
          <div className="form-group">
            <label htmlFor="phoneNumber">WhatsApp Number:</label>
            <input
              type="tel"
              id="phoneNumber"
              value={phoneNumber}
              onChange={handlePhoneNumberChange}
              placeholder="+91 98765 43210"
              className="phone-input"
            />
            <small>Include country code (e.g., +91 for India)</small>
          </div>

          <div className="notification-settings">
            <h4>Notification Preferences:</h4>
            
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={notifications.auctionStart}
                onChange={(e) => setNotifications({
                  ...notifications,
                  auctionStart: e.target.checked
                })}
              />
              🚀 Auction Start Notifications
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={notifications.newBids}
                onChange={(e) => setNotifications({
                  ...notifications,
                  newBids: e.target.checked
                })}
              />
              🎯 New Bid Notifications
            </label>

                         <label className="checkbox-label">
               <input
                 type="checkbox"
                 checked={notifications.auctionEnd}
                 onChange={(e) => setNotifications({
                   ...notifications,
                   auctionEnd: e.target.checked
                 })}
               />
               🏆 Auction End Results
             </label>

             <label className="checkbox-label">
               <input
                 type="checkbox"
                 checked={notifications.eodReport}
                 onChange={(e) => setNotifications({
                   ...notifications,
                   eodReport: e.target.checked
                 })}
               />
               📊 Daily EOD Reports (6:00 PM)
             </label>
          </div>

          {message && (
            <div className={`message ${message.includes('✅') ? 'success' : message.includes('❌') ? 'error' : 'warning'}`}>
              {message}
            </div>
          )}

                     <button
             onClick={handleSaveSettings}
             disabled={loading}
             className="save-button"
           >
             {loading ? 'Saving...' : '💾 Save Settings'}
           </button>

           <button
             onClick={handleTestEODReport}
             disabled={loading || !phoneNumber}
             className="test-eod-button"
           >
             📊 Test EOD Report
           </button>
        </div>

        <div className="logout-section">
          <button onClick={handleLogout} className="logout-button">
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
