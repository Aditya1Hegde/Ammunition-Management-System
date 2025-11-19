const express = require("express");
const router = express.Router();
const { Gateway, Wallets } = require("fabric-network");
const path = require("path");
const fs = require("fs");

router.get("/networkInfo", async (req, res) => {
  try {
    // Path to connection profile (adjust to your network)
    const ccpPath = path.resolve(
      __dirname,
      "../../../test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json"
    );
    const ccp = JSON.parse(fs.readFileSync(ccpPath, "utf8"));

    // Wallet and identity setup
    const walletPath = path.join(process.cwd(), "wallet");
    const wallet = await Wallets.newFileSystemWallet(walletPath);

    const identity = await wallet.get("appUser");
    if (!identity) {
      return res.status(400).json({ error: "appUser identity not found in wallet" });
    }

    // Connect to gateway
    const gateway = new Gateway();
    await gateway.connect(ccp, {
      wallet,
      identity: "appUser",
      discovery: { enabled: true, asLocalhost: true },
    });

    // Access network and contract
    const network = await gateway.getNetwork("mychannel");
    const contract = network.getContract("basic"); // or your chaincode name

    // Query chaincode (change 'GetAllAssets' to match your function)
    const result = await contract.evaluateTransaction("GetAllAssets");
    const parsed = JSON.parse(result.toString());

    await gateway.disconnect();

    res.json({
      channel: "mychannel",
      peer: "peer0.org1.example.com",
      assets: parsed,
      total: parsed.length,
    });
  } catch (error) {
    console.error("Error fetching network info:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

