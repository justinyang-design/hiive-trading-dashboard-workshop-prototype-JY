import { useState } from "react";
import { TrendingUp, TrendingDown, ArrowUpDown, Filter, ChevronRight } from "lucide-react";
import { companies, funds, portfolio } from "../data/mockData";
import Sparkline from "./Sparkline";

function initials(name) {
  return name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

// ── Your Holdings ──────────────────────────────────────────
function HoldingsSection({ onSelect, selectedId }) {
  const { holdings } = portfolio;

  return (
    <div className="holdings-section">
      <div className="section-header">
        <span className="section-title">Your Holdings</span>
        <span className="section-count">{holdings.length} positions</span>
      </div>
      <div className="holdings-table-wrap">
        <table className="holdings-table">
          <thead>
            <tr>
              <th>Asset</th>
              <th>Shares</th>
              <th>Avg Cost</th>
              <th>Current</th>
              <th>Value</th>
              <th>Unrealized P&amp;L</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((h) => {
              const pnl    = (h.currentPrice - h.avgCost) * h.shares;
              const pnlPct = ((h.currentPrice - h.avgCost) / h.avgCost) * 100;
              const isPos  = pnl >= 0;
              const asset  = [...companies, ...funds].find(a => a.id === h.companyId);

              return (
                <tr
                  key={h.companyId}
                  className={`holding-row ${h.companyId === selectedId ? "selected" : ""}`}
                  onClick={() => asset && onSelect(asset)}
                >
                  <td>
                    <div className="td-company-cell">
                      <div className="monogram monogram-sm">{initials(h.company)}</div>
                      <div className="row-name-wrap">
                        <span className="row-name">{h.company}</span>
                        <span className="row-sector">{h.ticker}</span>
                      </div>
                    </div>
                  </td>
                  <td className="td-right">{h.shares.toLocaleString()}</td>
                  <td className="td-right td-muted">${h.avgCost.toFixed(2)}</td>
                  <td className="td-right">${h.currentPrice.toFixed(2)}</td>
                  <td className="td-right td-strong">${h.value.toLocaleString()}</td>
                  <td className="td-right">
                    <div className={`td-change ${isPos ? "positive" : "negative"}`}>
                      {isPos ? <TrendingUp size={10}/> : <TrendingDown size={10}/>}
                      {isPos ? "+" : ""}${Math.abs(pnl).toLocaleString(undefined, {maximumFractionDigits:0})}
                      <span className="pnl-pct">({isPos ? "+" : ""}{pnlPct.toFixed(1)}%)</span>
                    </div>
                  </td>
                  <td>
                    <button className="sell-btn" onClick={e => { e.stopPropagation(); asset && onSelect(asset); }}>
                      Sell <ChevronRight size={11}/>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Company Table ──────────────────────────────────────────
function CompanyTable({ rows, onSelect, selectedId }) {
  const [sortField, setSortField] = useState("volume");
  const [sortDir,   setSortDir]   = useState("desc");

  const sorted = [...rows].sort((a, b) => {
    const mult = sortDir === "desc" ? -1 : 1;
    return (a[sortField] - b[sortField]) * mult;
  });

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortField(field); setSortDir("desc"); }
  };

  return (
    <div className="company-table-wrap">
      <table className="company-table">
        <thead>
          <tr>
            <th>Company</th>
            <th className="th-sortable th-right" onClick={() => toggleSort("askPrice")}>Ask <ArrowUpDown size={9}/></th>
            <th className="th-sortable th-right" onClick={() => toggleSort("bidPrice")}>Bid <ArrowUpDown size={9}/></th>
            <th className="th-sortable th-right" onClick={() => toggleSort("lastTransacted")}>Last <ArrowUpDown size={9}/></th>
            <th className="th-right">Spread</th>
            <th className="th-sortable th-right" onClick={() => toggleSort("changePercent")}>24h <ArrowUpDown size={9}/></th>
            <th className="th-right">Trend</th>
            <th className="th-sortable th-right" onClick={() => toggleSort("volume")}>Volume <ArrowUpDown size={9}/></th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((item) => {
            const isPos = item.changePercent >= 0;
            const owned = portfolio.holdings.some(h => h.companyId === item.id);
            return (
              <tr
                key={item.id}
                className={`company-row ${item.id === selectedId ? "selected" : ""}`}
                onClick={() => onSelect(item)}
              >
                <td>
                  <div className="td-company-cell">
                    <div className="monogram">{initials(item.name)}</div>
                    <div className="row-name-wrap">
                      <span className="row-name">{item.name}</span>
                      <span className="row-sector">{item.sector}</span>
                    </div>
                    {owned   && <span className="owned-tag">Held</span>}
                    {item.trending && <span className="hot-tag">Hot</span>}
                  </div>
                </td>
                <td className="td-right td-ask">${item.askPrice.toFixed(2)}</td>
                <td className="td-right td-bid">${item.bidPrice.toFixed(2)}</td>
                <td className="td-right td-last">${item.lastTransacted.toFixed(2)}</td>
                <td className="td-right td-spread">${item.spread.toFixed(2)}</td>
                <td className="td-right">
                  <div className={`td-change ${isPos ? "positive" : "negative"}`}>
                    {isPos ? <TrendingUp size={10}/> : <TrendingDown size={10}/>}
                    {isPos ? "+" : ""}{item.changePercent.toFixed(2)}%
                  </div>
                </td>
                <td className="td-right"><Sparkline data={item.sparkline} positive={isPos}/></td>
                <td className="td-right td-volume">{item.volume.toLocaleString()}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ── Fund Card ──────────────────────────────────────────────
function FundCard({ fund, onSelect, isSelected }) {
  const isPos  = fund.changePercent >= 0;
  const owned  = portfolio.holdings.some(h => h.companyId === fund.id);
  return (
    <div
      className={`fund-card ${isSelected ? "selected" : ""}`}
      onClick={() => onSelect(fund)}
    >
      <div className="fund-card-header">
        <div className="fund-monogram">{fund.ticker.slice(0, 2)}</div>
        <div className="fund-name-wrap">
          <div className="fund-name">{fund.name}</div>
          <div className="fund-ticker-row">
            <span className="fund-ticker">{fund.ticker}</span>
            {owned && <span className="owned-tag">Held</span>}
          </div>
        </div>
        <div className={`fund-change-badge ${isPos ? "positive" : "negative"}`}>
          {isPos ? <TrendingUp size={10}/> : <TrendingDown size={10}/>}
          {isPos ? "+" : ""}{fund.changePercent.toFixed(2)}%
        </div>
      </div>

      <div className="fund-prices">
        <div className="fund-price-item">
          <span className="fund-price-label">Ask</span>
          <span className="fund-price-value ask">${fund.askPrice.toFixed(2)}</span>
        </div>
        <div className="fund-price-item">
          <span className="fund-price-label">Bid</span>
          <span className="fund-price-value bid">${fund.bidPrice.toFixed(2)}</span>
        </div>
        <div className="fund-price-item">
          <span className="fund-price-label">Last</span>
          <span className="fund-price-value last">${fund.lastTransacted.toFixed(2)}</span>
        </div>
      </div>

      <div className="fund-sparkline">
        <Sparkline data={fund.sparkline} positive={isPos} width={220} height={36}/>
      </div>

      <div className="fund-meta">
        <div className="fund-meta-item">
          <span className="fund-meta-label">AUM</span>
          <span className="fund-meta-value">{fund.marketCap}</span>
        </div>
        <div className="fund-meta-divider"/>
        <div className="fund-meta-item">
          <span className="fund-meta-label">Min. Investment</span>
          <span className="fund-meta-value">${fund.minInvestment.toLocaleString()}</span>
        </div>
      </div>

      <div className="fund-holdings">
        {fund.holdings.map((h, i) => (
          <span key={i} className="fund-holding-tag">{h}</span>
        ))}
      </div>
    </div>
  );
}

// ── Main Panel ─────────────────────────────────────────────
export default function ListingsPanel({ onSelect, selectedId }) {
  const [tab, setTab] = useState("all");

  const showCompanies = tab === "all" || tab === "equity";
  const showFunds     = tab === "all" || tab === "fund";

  return (
    <div className="listings-panel">
      <div className="controls-row">
        <div className="tab-group">
          <button className={`tab-btn ${tab === "all"    ? "active" : ""}`} onClick={() => setTab("all")}>All</button>
          <button className={`tab-btn ${tab === "equity" ? "active" : ""}`} onClick={() => setTab("equity")}>Single Assets</button>
          <button className={`tab-btn ${tab === "fund"   ? "active" : ""}`} onClick={() => setTab("fund")}>Funds</button>
        </div>
        <button className="icon-btn-sm"><Filter size={13}/></button>
      </div>

      <div className="listings-scroll">
        {/* Holdings always shown unless filtered to a specific tab */}
        {tab === "all" && (
          <HoldingsSection onSelect={onSelect} selectedId={selectedId}/>
        )}

        {showCompanies && (
          <div>
            <div className="section-header">
              <span className="section-title">
                {tab === "all" ? "Browse — Single Assets" : "Single Assets"}
              </span>
              <span className="section-count">{companies.length} listings</span>
            </div>
            <CompanyTable rows={companies} onSelect={onSelect} selectedId={selectedId}/>
          </div>
        )}

        {showFunds && (
          <div>
            <div className="section-header">
              <span className="section-title">
                {tab === "all" ? "Browse — Available Funds" : "Available Funds"}
              </span>
              <span className="section-count">{funds.length} funds</span>
            </div>
            <div className="fund-cards-grid">
              {funds.map(f => (
                <FundCard key={f.id} fund={f} onSelect={onSelect} isSelected={f.id === selectedId}/>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
