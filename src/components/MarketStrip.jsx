import { TrendingUp, TrendingDown } from "lucide-react";
import { companies, funds } from "../data/mockData";

const trending = [...companies.filter(c => c.trending), ...funds.filter(f => f.trending)];

function initials(name) {
  return name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

export default function MarketStrip({ onSelect, selectedId }) {
  return (
    <div className="market-strip">
      <span className="strip-label">Trending</span>
      <div className="strip-scroll">
        {trending.map((item) => {
          const isPos = item.changePercent >= 0;
          return (
            <button
              key={item.id}
              className={`strip-card ${item.id === selectedId ? "selected" : ""}`}
              onClick={() => onSelect(item)}
            >
              <div className={`strip-monogram ${item.type === "fund" ? "fund-mono" : ""}`}>
                {initials(item.name)}
              </div>
              <span className="strip-ticker">{item.ticker}</span>
              {item.type === "fund" && <span className="fund-badge">Fund</span>}
              <span className="strip-price">${item.lastTransacted.toFixed(2)}</span>
              <span className={`strip-change ${isPos ? "positive" : "negative"}`}>
                {isPos ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {isPos ? "+" : ""}{item.changePercent.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
