🔥 Blockchain-Enabled Ammunition Management System

📌 Abstract
This project develops a **permissioned blockchain-based ammunition lifecycle management system** using **Hyperledger Fabric**, **Node.js API**, and a **React operational dashboard**.  
The system provides **end-to-end traceability**, **tamper-proof audit logs**, **custody automation**, and **real-time tracking** of ammunition batches—from **manufacturing to disposal**.  

It solves the problems of manual registers, loss of visibility, inter-agency coordination issues, and audit complexity by implementing a **secure, distributed ledger** with **smart contracts** that enforce rules consistently across factories, depots, logistics, and field units.

---

📌 System Architecture

**1. Application Layers**
React Dashboard → Node.js API Gateway → Hyperledger Fabric Network

**2. Components**
- **React Dashboard**
  - Displays bases, inventory levels, batch metadata, custody status
  - Provides quick actions (register, certify, transfer)
  - Uses REST API for live data

- **Node.js API Gateway**
  - Acts as middleware between UI and Fabric
  - Listens on **port 4000**
  - Uses Fabric SDK to query/invoke chaincode
  - Exposes `/api/networkSummary`, `/api/listBatches`, etc.

- **Hyperledger Fabric Network**
  - 2 organizations (Org1, Org2) + Orderer
  - Peers + CouchDB world state
  - Chaincode for:
    - RegisterBatch
    - TransferBatch
    - UpdateTelemetry
    - QueryBatch

**3. Data Flow**
1. User performs action on Dashboard  
2. API receives request on port 4000  
3. API → Fabric Gateway → Chaincode  
4. Ledger updates world state + immutable log  
5. Dashboard reflects updated records  

---

📌 Fabric Details

### **Network Components**
- **Orderer (Raft consensus)**
- **Org1MSP + Org2MSP**
- **Fabric CA for certificate generation**
- **Peers with CouchDB**
- **Channel: `mychannel`**
- **Chaincode Language:** Go

### **World State**
- Stored in **CouchDB**  
- Holds current batch information (owner, status, metadata)

### **Ledger**
- Immutable append-only record of every action  
- Ensures traceability and compliance

---

📌 How to Start Blockchain

Run in `fabric-samples/test-network`:

```bash
./network.sh down
./network.sh up createChannel -c mychannel
```
Deploy chaincode:
`./network.sh deployCC -ccn ammo -ccp ../ammunition-management/chaincode-go -ccl go`

This will:
-Start peers, orderers, CAs
-Create mychannel
-Deploy ammunition smart contracts

📌 How to Start Backend (API Gateway)
`cd ammunition-management/api-gateway/src
 node index.js`
API will run at:
http://localhost:4000/api

📌How to Start Dashboard (React UI)
`cd ammunition-management/dashboard
npm start`
Dashboard opens at:
http://localhost:3000

📌Screenshots of the results:
1. Dashboard: <img width="717" height="478" alt="Dashboard" src="https://github.com/user-attachments/assets/2405b43a-addb-4b39-b1e9-d824efaf0e74" />
2. Backend: <img width="1306" height="140" alt="WorkingApi" src="https://github.com/user-attachments/assets/1bc62b21-2672-458c-885c-c1991c7f8e4b" />

📌 Future Work
- Integrate real IoT sensors (temperature, shock, GPS)
- Add role-based access (Factory/Depot/Field/Auditor)
- Offline-first military mesh networking
- AI-based predictive maintenance
- Automated reporting & audit dashboards
- Mapbox/Leaflet real geolocation visualization
- Real chaincode queries instead of mock data


















