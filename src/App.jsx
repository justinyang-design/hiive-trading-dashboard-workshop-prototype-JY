import { useState } from "react";
import TopBar from "./components/TopBar";
import MarketStrip from "./components/MarketStrip";
import ListingsPanel from "./components/ListingsPanel";
import OrderBook from "./components/OrderBook";
import LiveActivity from "./components/LiveActivity";
import "./styles.css";

export default function App() {
  const [selectedAsset, setSelectedAsset] = useState(null);

  return (
    <div className="app">
      <TopBar />
      <MarketStrip onSelect={setSelectedAsset} selectedId={selectedAsset?.id} />
      <main className="main-content">
        <ListingsPanel onSelect={setSelectedAsset} selectedId={selectedAsset?.id} />
        <div className="right-sidebar">
          <OrderBook asset={selectedAsset} />
          <LiveActivity />
        </div>
      </main>
    </div>
  );
}
