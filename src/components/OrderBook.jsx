import { useState } from "react";
import { TrendingUp, TrendingDown, Lock } from "lucide-react";
import { orderBook, portfolio } from "../data/mockData";

function initials(name) {
  return name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

export default function OrderBook({ asset }) {
  const [orderType, setOrderType] = useState("buy");
  const [shares, setShares]       = useState("");
  const [price, setPrice]         = useState("");

  if (!asset) {
    return (
      <div className="order-book empty-state">
        <div className="empty-icon">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect x="4" y="8" width="24" height="2" rx="1" fill="currentColor" opacity="0.15"/>
            <rect x="4" y="13" width="18" height="2" rx="1" fill="currentColor" opacity="0.15"/>
            <rect x="4" y="18" width="21" height="2" rx="1" fill="currentColor" opacity="0.15"/>
            <rect x="4" y="23" width="14" height="2" rx="1" fill="currentColor" opacity="0.15"/>
          </svg>
        </div>
        <div className="empty-text">No asset selected</div>
        <div className="empty-sub">Click a listing or holding to view the order book and place orders</div>
      </div>
    );
  }

  const book = orderBook[asset.id] || orderBook[1];
  const maxShares = Math.max(...[...book.asks, ...book.bids].map(r => r.shares));
  const total = shares && price ? (parseFloat(shares) * parseFloat(price)).toFixed(2) : null;
  const isFund = asset.type === "fund";

  const holding = portfolio.holdings.find(h => h.companyId === asset.id);
  const unrealizedPnl = holding
    ? (asset.lastTransacted - holding.avgCost) * holding.shares
    : null;
  const unrealizedPct = holding
    ? ((asset.lastTransacted - holding.avgCost) / holding.avgCost) * 100
    : null;

  return (
    <div className="order-book">
      {/* Asset header */}
      <div className="ob-header">
        <span className="ob-title">Order Book</span>
        <div className="ob-asset">
          <div className={`ob-monogram ${isFund ? "fund-mono" : ""}`}>
            {isFund ? asset.ticker.slice(0, 2) : initials(asset.name)}
          </div>
          <div>
            <div className="ob-ticker">{asset.ticker}</div>
            <div className="ob-name">{asset.name}</div>
          </div>
        </div>
      </div>

      {/* Your position — only if held */}
      {holding && (
        <div className="ob-position">
          <div className="ob-position-header">
            <span className="ob-position-label">Your Position</span>
            <span className={`ob-position-pnl ${unrealizedPnl >= 0 ? "positive" : "negative"}`}>
              {unrealizedPnl >= 0 ? <TrendingUp size={10}/> : <TrendingDown size={10}/>}
              {unrealizedPnl >= 0 ? "+" : ""}${Math.abs(unrealizedPnl).toLocaleString(undefined, {maximumFractionDigits: 0})}
              &nbsp;({unrealizedPct >= 0 ? "+" : ""}{unrealizedPct.toFixed(2)}%)
            </span>
          </div>
          <div className="ob-position-grid">
            <div className="ob-pos-item">
              <span className="ob-pos-label">Shares held</span>
              <span className="ob-pos-value">{holding.shares.toLocaleString()}</span>
            </div>
            <div className="ob-pos-item">
              <span className="ob-pos-label">Avg cost</span>
              <span className="ob-pos-value">${holding.avgCost.toFixed(2)}</span>
            </div>
            <div className="ob-pos-item">
              <span className="ob-pos-label">Mkt value</span>
              <span className="ob-pos-value">${holding.value.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* Order book ladder */}
      <div className="ob-col-labels">
        <span>Shares</span>
        <span>Price</span>
      </div>

      <div className="ob-asks">
        {[...book.asks].reverse().map((row, i) => (
          <div key={i} className="ob-row">
            <span className="ob-shares">{row.shares.toLocaleString()}</span>
            <div className="ob-bar-wrap">
              <div className="ob-bar ask-bar" style={{ width: `${(row.shares / maxShares) * 100}%` }} />
            </div>
            <span className="ob-price ask-price">${row.price.toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="ob-spread">
        <span className="ob-spread-label">Spread</span>
        <span className="ob-spread-value">${asset.spread.toFixed(2)}</span>
        <span className="ob-spread-pct">({((asset.spread / asset.lastTransacted) * 100).toFixed(2)}%)</span>
      </div>

      <div className="ob-bids">
        {book.bids.map((row, i) => (
          <div key={i} className="ob-row">
            <span className="ob-shares">{row.shares.toLocaleString()}</span>
            <div className="ob-bar-wrap">
              <div className="ob-bar bid-bar" style={{ width: `${(row.shares / maxShares) * 100}%` }} />
            </div>
            <span className="ob-price bid-price">${row.price.toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Order form */}
      <div className="ob-form">
        <div className="order-tabs">
          <button
            className={`order-tab ${orderType === "buy" ? "buy-active" : ""}`}
            onClick={() => setOrderType("buy")}
          >Buy</button>
          <button
            className={`order-tab ${orderType === "sell" ? "sell-active" : ""} ${!holding ? "tab-disabled" : ""}`}
            onClick={() => holding && setOrderType("sell")}
            title={!holding ? `You don't hold ${asset.name}` : undefined}
          >
            {!holding && <Lock size={10} style={{marginRight: 4}}/>}
            Sell
          </button>
        </div>

        {orderType === "sell" && !holding ? (
          <div className="no-position-msg">
            <p>You don't hold any shares in <strong>{asset.name}</strong>.</p>
            <p>Switch to Buy to open a position.</p>
          </div>
        ) : (
          <>
            <div className="order-fields">
              <div className="order-field">
                <label>Shares</label>
                <input
                  type="number"
                  placeholder="0"
                  value={shares}
                  onChange={e => setShares(e.target.value)}
                  max={orderType === "sell" && holding ? holding.shares : undefined}
                />
                {orderType === "sell" && holding && (
                  <span className="order-field-hint">Max {holding.shares.toLocaleString()} shares available</span>
                )}
              </div>
              <div className="order-field">
                <label>Limit Price</label>
                <input
                  type="number"
                  placeholder={asset.lastTransacted.toFixed(2)}
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                />
              </div>
            </div>

            {total && (
              <div className="order-total">
                Est. total — <strong>${parseFloat(total).toLocaleString()}</strong>
              </div>
            )}

            <button className={`order-submit ${orderType}`}>
              {orderType === "buy" ? "Place Buy Order" : "Place Sell Order"}
            </button>
            <p className="order-disclaimer">
              Orders are non-binding IOIs. A Hiive broker will confirm before execution.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
