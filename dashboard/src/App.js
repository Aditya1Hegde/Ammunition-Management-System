import React, { useEffect, useState } from "react";
import "./App.css";

export default function AmmunitionDashboard() {
  const [bases, setBases] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedBase, setSelectedBase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const mockBases = [
    {
      id: "base-1",
      name: "Depot Alpha",
      region: "North Sector",
      frags: 1240,
      rounds: 8532,
      lastUpdated: "2025-11-05T10:12:00Z",
    },
    {
      id: "base-2",
      name: "Factory Bravo",
      region: "West Sector",
      frags: 4200,
      rounds: 12000,
      lastUpdated: "2025-11-05T09:55:00Z",
    },
    {
      id: "base-3",
      name: "Forward Depot Charlie",
      region: "East Sector",
      frags: 610,
      rounds: 4300,
      lastUpdated: "2025-11-05T08:40:00Z",
    },
  ];

  const mockBatches = [
    {
      id: "BATCH_R1762190191",
      baseId: "base-1",
      manufacturer: "FactoryA",
      caliber: "155mm",
      quantity: 1000,
      manufactureDate: "2025-11-03",
      status: "InDepot",
      currentOwner: "Org2MSP",
    },
    {
      id: "BATCH_R1762190192",
      baseId: "base-1",
      manufacturer: "FactoryA",
      caliber: "120mm",
      quantity: 500,
      manufactureDate: "2025-10-20",
      status: "Certified",
      currentOwner: "Org1MSP",
    },
    {
      id: "BATCH_R1762190193",
      baseId: "base-2",
      manufacturer: "FactoryB",
      caliber: "90mm",
      quantity: 300,
      manufactureDate: "2025-09-12",
      status: "Transferred",
      currentOwner: "Org2MSP",
    },
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setBases(mockBases);
      setBatches(mockBatches);
      setLoading(false);
    }, 800);
  }, []);

  const totals = bases.reduce(
    (acc, b) => {
      acc.frags += b.frags || 0;
      acc.rounds += b.rounds || 0;
      return acc;
    },
    { frags: 0, rounds: 0 }
  );

  const batchesForSelected = batches.filter(
    (x) => x.baseId === (selectedBase && selectedBase.id)
  );

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Ammunition Operations Dashboard</h1>
          <p>Real-time view of inventories, batches and custody across bases</p>
        </div>
        <div className="header-stats">
          <div>
            <span>Total Frags</span>
            <strong>{totals.frags.toLocaleString()}</strong>
          </div>
          <div>
            <span>Total Rounds</span>
            <strong>{totals.rounds.toLocaleString()}</strong>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="bases-section">
          <div className="section-box">
            <div className="section-header">
              <h2>Bases</h2>
              <small>
                Updated:{" "}
                {selectedBase
                  ? new Date(selectedBase.lastUpdated).toLocaleString()
                  : "-"}
              </small>
            </div>

            {loading && <p className="loading">Loading...</p>}

            <div className="bases-list">
              {bases.map((b) => (
                <button
                  key={b.id}
                  className={`base-button ${
                    selectedBase && selectedBase.id === b.id ? "selected" : ""
                  }`}
                  onClick={() => setSelectedBase(b)}
                >
                  <div>
                    <strong>{b.name}</strong>
                    <p>{b.region}</p>
                  </div>
                  <div>
                    <span>Frags: {b.frags}</span>
                    <span>Rounds: {b.rounds}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="map-placeholder">
              <p>🗺️ Map Placeholder</p>
              <small>Integrate Leaflet or Mapbox for geolocation</small>
            </div>
          </div>
        </section>

        <section className="middle-section">
          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Bases</span>
              <strong>{bases.length}</strong>
            </div>
            <div className="stat-card">
              <span>Total Batches</span>
              <strong>{batches.length}</strong>
            </div>
            <div className="stat-card alert">
              <span>Active Alerts</span>
              <strong>2</strong>
            </div>
          </div>

          <div className="section-box">
            <div className="section-header">
              <h3>
                Selected Base — {selectedBase ? selectedBase.name : "—"}
              </h3>
              <span className="badge green">Operational</span>
            </div>

            <div className="base-details">
              <div>
                <small>Frags</small>
                <h2>{selectedBase ? selectedBase.frags : "-"}</h2>
              </div>
              <div>
                <small>Rounds</small>
                <h2>{selectedBase ? selectedBase.rounds : "-"}</h2>
              </div>
            </div>

            <div className="chart-placeholder">📈 Activity Graph</div>
          </div>

          <div className="section-box">
            <h3>
              Batches at {selectedBase ? selectedBase.name : "—"}
            </h3>
            {batchesForSelected.length === 0 && (
              <p className="empty">No batches recorded</p>
            )}
            {batchesForSelected.map((batch) => (
              <div className="batch-card" key={batch.id}>
                <div>
                  <strong>
                    {batch.id} <span>• {batch.caliber}</span>
                  </strong>
                  <p>
                    {batch.manufacturer} — {batch.quantity} pcs
                  </p>
                  <small>Owner: {batch.currentOwner}</small>
                </div>
                <div>
                  <span className={`badge ${batch.status.toLowerCase()}`}>
                    {batch.status}
                  </span>
                  <button
                    onClick={() => alert(JSON.stringify(batch, null, 2))}
                  >
                    Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="side-section">
          <div className="section-box">
            <h3>Quick Actions</h3>
            <button className="blue-btn">Register New Batch</button>
            <button className="green-btn">Certify Quality</button>
            <button className="yellow-btn">Transfer Custody</button>
          </div>

          <div className="section-box">
            <h3>Activity Log</h3>
            <p>2025-11-05 10:12 — Batch R1762190191 received</p>
            <p>2025-11-05 09:55 — Batch R1762190193 transferred</p>
            <p>2025-11-05 08:55 — Quality check passed</p>
          </div>

          <div className="section-box alert-box">
            <h3>Alerts & Compliance</h3>
            <p>2 items require manual inspection (temperature excursion)</p>
          </div>
        </section>
      </main>
    </div>
  );
}

