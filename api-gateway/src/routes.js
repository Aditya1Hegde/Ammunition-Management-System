const express = require('express');
const router = express.Router();
const { useContract } = require('./fabric');

function auth(req, res, next) { return next(); }

router.post('/registerBatch', auth, async (req, res) => {
  try {
    const { org = process.env.DEFAULT_ORG || 'Org1', channel, batchId, payload } = req.body;
    if (!channel || !batchId || !payload) return res.status(400).json({ error: 'channel, batchId, payload required' });
    const { gateway, contract } = await useContract({ org, channel, chaincode: 'ammo' });
    try {
      const result = await contract.submitTransaction('RegisterBatch', batchId, JSON.stringify(payload));
      res.json({ ok: true, result: result.toString() });
    } finally { await gateway.disconnect(); }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/transferCustody', auth, async (req, res) => {
  try {
    const { org = process.env.DEFAULT_ORG || 'Org1', channel, batchId, toOrg } = req.body;
    if (!channel || !batchId || !toOrg) return res.status(400).json({ error: 'channel, batchId, toOrg required' });
    const { gateway, contract } = await useContract({ org, channel, chaincode: 'ammo' });
    try {
      const result = await contract.submitTransaction('TransferCustody', batchId, toOrg);
      res.json({ ok: true, result: result.toString() });
    } finally { await gateway.disconnect(); }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/readBatch/:id', auth, async (req, res) => {
  try {
    const { org = process.env.DEFAULT_ORG || 'Org1', channel } = req.query;
    const id = req.params.id;
    if (!channel) return res.status(400).json({ error: 'channel required' });
    const { gateway, contract } = await useContract({ org, channel, chaincode: 'ammo' });
    try {
      const result = await contract.evaluateTransaction('ReadBatch', id);
      const text = result.toString();
      res.json(text ? JSON.parse(text) : {});
    } finally { await gateway.disconnect(); }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/queryByOwner/:org', auth, async (req, res) => {
  try {
    const { org = process.env.DEFAULT_ORG || 'Org1', channel } = req.query;
    const owner = req.params.org;
    if (!channel) return res.status(400).json({ error: 'channel required' });
    const { gateway, contract } = await useContract({ org, channel, chaincode: 'ammo' });
    try {
      const result = await contract.evaluateTransaction('QueryByOwner', owner);
      const text = result.toString();
      res.json(text ? JSON.parse(text) : []);
    } finally { await gateway.disconnect(); }
  } catch (e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
