import { recentTransactions } from "../data/mockData";
import { watchlist } from "../data/mockData";

const feed = recentTransactions.filter(tx => {
  // match by company name against watchlist ids — use the data we have
  return true; // show all for now, labeled by company
});

export default function LiveActivity() {
  return (
    <div className="live-activity">
      <div className="la-header">
        <span className="la-title">Live Activity</span>
        <span className="la-subtitle">Watchlist</span>
      </div>
      <div className="la-list">
        {recentTransactions.map((tx) => {
          const isB = tx.type === "buy";
          return (
            <div key={tx.id} className="la-row">
              <div className="la-left">
                <div className={`la-dot ${isB ? "buy" : "sell"}`} />
                <div className="la-info">
                  <span className="la-company">{tx.company}</span>
                  <span className="la-detail">
                    {tx.shares.toLocaleString()} sh · ${tx.price.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className="la-right">
                <span className={`la-badge ${isB ? "buy" : "sell"}`}>
                  {isB ? "Buy" : "Sell"}
                </span>
                <span className="la-time">{tx.time}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
