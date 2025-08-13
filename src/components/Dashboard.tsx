import React, { useState, useEffect } from 'react';
import eodReportService from '../services/eodReportService';
import type { EODReport } from '../services/eodReportService';
import WhatsAppTestUtils from '../utils/whatsappTest';

const Dashboard: React.FC = () => {
  const [dailyStats, setDailyStats] = useState({
    totalAuctions: 0,
    totalBids: 0,
    totalVolume: 0,
    averageBid: 0
  });
  const [eodReport, setEodReport] = useState<EODReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [sendingEOD, setSendingEOD] = useState(false);

  useEffect(() => {
    updateStats();
    // Update more frequently for real-time feel
    const interval = setInterval(updateStats, 10000); // Update every 10 seconds
    
    // Listen for auction completion events
    const handleAuctionCompleted = () => {
      console.log('Auction completed, updating dashboard...');
      updateStats();
    };
    
    window.addEventListener('auctionCompleted', handleAuctionCompleted);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('auctionCompleted', handleAuctionCompleted);
    };
  }, []);

  const updateStats = () => {
    try {
      const stats = eodReportService.getDailyStats();
      setDailyStats(stats);
      
      const report = eodReportService.generateEODReport();
      setEodReport(report);
      setLoading(false);
    } catch (error) {
      console.error('Error updating dashboard stats:', error);
      setLoading(false);
    }
  };

  const handleSendEODReport = async () => {
    setSendingEOD(true);
    
    try {
      const userSettings = localStorage.getItem('userSettings');
      if (!userSettings) {
        alert('Please configure your profile settings first');
        return;
      }

      const settings = JSON.parse(userSettings);
      if (!settings.phoneNumber) {
        alert('Please set your WhatsApp number in Profile settings');
        return;
      }

      const success = await eodReportService.sendEODReport(settings.phoneNumber);
      if (success) {
        alert('✅ EOD report sent successfully!');
      } else {
        alert('⚠️ Failed to send EOD report. Check console for details.');
      }
    } catch (error) {
      console.error('Error sending EOD report:', error);
      alert('❌ Error sending EOD report');
    } finally {
      setSendingEOD(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-card">
          <div className="loading">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <div className="dashboard-card">
        <div className="dashboard-header">
          <h2>📊 Daily Dashboard</h2>
          <button 
            onClick={updateStats} 
            className="refresh-button"
            title="Refresh dashboard data"
          >
            🔄 Refresh
          </button>
        </div>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div className="stat-value">{dailyStats.totalAuctions}</div>
            <div className="stat-label">Total Auctions</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div className="stat-value">{dailyStats.totalBids}</div>
            <div className="stat-label">Total Bids</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div className="stat-value">₹{dailyStats.totalVolume.toFixed(2)}</div>
            <div className="stat-label">Total Volume</div>
          </div>
          
          <div className="stat-card">
            <div className="stat-icon">📈</div>
            <div className="stat-value">₹{dailyStats.averageBid.toFixed(2)}</div>
            <div className="stat-label">Average Bid</div>
          </div>
        </div>

        {eodReport && eodReport.totalAuctions > 0 && (
          <div className="eod-preview">
            <h3>📋 EOD Report Preview</h3>
            
            <div className="eod-summary">
              <div className="eod-item">
                <strong>Highest Bid:</strong> ₹{eodReport.highestBid.toFixed(2)}
              </div>
              <div className="eod-item">
                <strong>Lowest Bid:</strong> ₹{eodReport.lowestBid.toFixed(2)}
              </div>
              <div className="eod-item">
                <strong>Profit/Loss:</strong> 
                <span className={eodReport.profitLoss.netProfit >= 0 ? 'profit' : 'loss'}>
                  ₹{eodReport.profitLoss.netProfit.toFixed(2)}
                </span>
              </div>
              <div className="eod-item">
                <strong>Profit Margin:</strong> 
                <span className={eodReport.profitLoss.profitMargin >= 0 ? 'profit' : 'loss'}>
                  {eodReport.profitLoss.profitMargin.toFixed(1)}%
                </span>
              </div>
            </div>

            {eodReport.topBidders.length > 0 && (
              <div className="top-bidders">
                <h4>🏆 Top Bidders Today</h4>
                {eodReport.topBidders.slice(0, 3).map((bidder, index) => (
                  <div key={index} className="bidder-item">
                    <span className="bidder-rank">{index + 1}</span>
                    <span className="bidder-name">{bidder.name}</span>
                    <span className="bidder-stats">
                      {bidder.totalBids} bids • ₹{bidder.totalAmount.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginBottom: '10px', fontSize: '14px', color: '#666' }}>
              ⏰ Next automatic EOD report: <strong>{eodReportService.getNextEODTime()}</strong>
            </div>

            <button
              onClick={handleSendEODReport}
              disabled={sendingEOD}
              className="send-eod-button"
            >
              {sendingEOD ? '📤 Sending...' : '📱 Send EOD Report Now'}
            </button>
          </div>
        )}

        {eodReport && eodReport.totalAuctions === 0 && (
          <div className="no-data">
            <p>📊 No auctions completed today yet.</p>
            <p>Start bidding to see daily statistics!</p>
          </div>
        )}

        {/* Debug Section */}
        <div className="debug-section" style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px', fontSize: '12px' }}>
          <h4>🔧 WhatsApp Debug Tools</h4>
          <p>Open browser console and try:</p>
          <code style={{ display: 'block', margin: '5px 0', padding: '5px', backgroundColor: '#fff', borderRadius: '4px' }}>
            WhatsAppTestUtils.runAllTests("+918975476286")
          </code>
          <p>Replace with your actual WhatsApp number (include country code)</p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => WhatsAppTestUtils.testConfiguration()}
              style={{ padding: '5px 10px', fontSize: '12px' }}
            >
              Test Configuration
            </button>
            <button
              onClick={() => {
                eodReportService.addSampleData();
                updateStats();
                console.log('✅ Sample auction data added! Check dashboard stats.');
              }}
              style={{ padding: '5px 10px', fontSize: '12px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px' }}
            >
              Add Sample Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
