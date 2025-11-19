const express = require("express");
const router = express.Router();

router.get("/network-info", async (req, res) => {
  try {
    // TODO: replace mock data with actual Fabric SDK call
    const mockData = {
      channel: "mychannel",
      peers: 2,
      blocks: 12,
      transactions: 45,
      activity: [
        { block: 1, tx: 3 },
        { block: 2, tx: 6 },
        { block: 3, tx: 2 },
        { block: 4, tx: 8 },
        { block: 5, tx: 10 },
      ],
    };
    res.json(mockData);
  } catch (err) {
    console.error("Error fetching network info:", err);
    res.status(500).json({ error: "Failed to fetch network info" });
  }
});

module.exports = router;
