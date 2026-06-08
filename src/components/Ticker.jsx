import { recentTransactions } from "../data/mockData";

const items = [...recentTransactions, ...recentTransactions];

export default function Ticker() {
  return (
    <div className="ticker-bar">
      <div className="ticker-label">Live Trades</div>
      <div className="ticker-track">
        <div className="ticker-inner">
          {items.map((tx, i) => (
            <span key={i} className="ticker-item">
              <span className="ticker-company">{tx.company}</span>
              <span className={`ticker-type ${tx.type}`}>{tx.type === "buy" ? "Buy" : "Sell"}</span>
              <span className="ticker-shares">{tx.shares.toLocaleString()} sh</span>
              <span className="ticker-price">@ ${tx.price.toFixed(2)}</span>
              <span className="ticker-time">{tx.time}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
