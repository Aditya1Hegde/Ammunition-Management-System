const express = require("express");
const router = express.Router();
const { useContract } = require("./fabric");

router.get("/network-info", async (req, res) => {
  try {
    // For now, return mock network stats
    const networkData = {
      channel: "mychannel",
      peers: 2,
      blocks: 14,
      transactions: 56,
      activity: [
        { block: 1, tx: 3 },
        { block: 2, tx: 5 },
        { block: 3, tx: 7 },
        { block: 4, tx: 2 },
      ],
    };
    res.json(networkData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

