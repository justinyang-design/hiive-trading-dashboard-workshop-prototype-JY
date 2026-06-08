import { Bell, Search, TrendingUp, TrendingDown } from "lucide-react";
import { portfolio } from "../data/mockData";

export default function TopBar() {
  const isPositive = portfolio.dayChange >= 0;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="logo">
          <div className="logo-mark">H</div>
          <span className="logo-text">hiive</span>
          <span className="logo-badge">Markets</span>
        </div>
        <nav className="nav-links">
          <a className="nav-link active">Trade</a>
          <a className="nav-link">Portfolio</a>
          <a className="nav-link">Watchlist</a>
          <a className="nav-link">Research</a>
        </nav>
      </div>

      <div className="topbar-center">
        <div className="search-bar">
          <Search size={13} className="search-icon" />
          <input placeholder="Search companies, funds, tickers…" />
        </div>
      </div>

      <div className="topbar-right">
        <div className="portfolio-pill">
          <div className="portfolio-pill-inner">
            <span className="portfolio-label">Portfolio</span>
            <span className="portfolio-value">${portfolio.totalValue.toLocaleString()}</span>
            <span className={`portfolio-change ${isPositive ? "positive" : "negative"}`}>
              {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {isPositive ? "+" : ""}{portfolio.dayChangePercent}% today
            </span>
          </div>
          <div className="portfolio-divider" />
          <div className="portfolio-cash">
            <span className="portfolio-label">Cash</span>
            <span className="portfolio-value">${portfolio.cashBalance.toLocaleString()}</span>
          </div>
        </div>
        <button className="icon-btn">
          <Bell size={15} />
          <span className="notif-dot" />
        </button>
        <div className="avatar">JY</div>
      </div>
    </header>
  );
}
