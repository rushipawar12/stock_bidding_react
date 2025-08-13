import React, { useState, useEffect } from 'react';
import eodReportService from '../services/eodReportService';
import type { EODReport } from '../services/eodReportService';

const Dashboard: React.FC = () => {
  const [dailyStats, setDailyStats] = useState({
    totalAuctions: 0,
    totalBids: 0,
    totalVolume: 0,
    averageBid: 0
  });
  const [eodReport, setEodReport] = useState<EODReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    updateStats();
    const interval = setInterval(updateStats, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const updateStats = () => {
    const stats = eodReportService.getDailyStats();
    setDailyStats(stats);
    
    const report = eodReportService.generateEODReport();
    setEodReport(report);
    setLoading(false);
  };

  const handleSendEODReport = async () => {
    try {
      const userSettings = localStorage.getItem('userSettings');
      if (userSettings) {
        const settings = JSON.parse(userSettings);
        if (settings.phoneNumber) {
          const success = await eodReportService.sendEODReport(settings.phoneNumber);
          if (success) {
            alert('✅ EOD report sent successfully!');
          } else {
            alert('⚠️ Failed to send EOD report');
          }
        } else {
          alert('Please set your WhatsApp number in Profile settings');
        }
      } else {
        alert('Please configure your profile settings first');
      }
    } catch (error) {
      alert('❌ Error sending EOD report');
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
        <h2>📊 Daily Dashboard</h2>
        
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

            <button
              onClick={handleSendEODReport}
              className="send-eod-button"
            >
              📱 Send EOD Report Now
            </button>
          </div>
        )}

        {eodReport && eodReport.totalAuctions === 0 && (
          <div className="no-data">
            <p>📊 No auctions completed today yet.</p>
            <p>Start bidding to see daily statistics!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
