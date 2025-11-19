const fs = require('fs');
const path = require('path');
const { Wallets, Gateway } = require('fabric-network');

async function getCcp(org) {
  const map = { Org1: 'connection-org1.json', Org2: 'connection-org2.json' };
  const file = map[org];
  if (!file) throw new Error('Unknown org ' + org);
  const ccpPath = path.join(__dirname, '..', 'config', file);
  return JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
}

async function getAdminIdentity(org) {
  const walletsPath = path.join(__dirname, '..', 'wallets');
  const wallet = await Wallets.newFileSystemWallet(walletsPath);
  const idLabel = `${org}Admin`;
  let id = await wallet.get(idLabel);
  if (!id) {
    const base = `/home/ditya_egde/fabric-samples/test-network/organizations/peerOrganizations/${org.toLowerCase()}.example.com/users/Admin@${org.toLowerCase()}.example.com/msp`;
    const cert = fs.readFileSync(path.join(base, 'signcerts', fs.readdirSync(path.join(base, 'signcerts'))[0]));
    const keyStorePath = path.join(base, 'keystore');
    const keyFile = fs.readdirSync(keyStorePath)[0];
    const key = fs.readFileSync(path.join(keyStorePath, keyFile));
    id = { credentials: { certificate: cert.toString(), privateKey: key.toString() }, mspId: `${org}MSP`, type: 'X.509' };
    await wallet.put(idLabel, id);
  }
  return { wallet, idLabel };
}

async function useContract({ org, channel, chaincode }) {
  const ccp = await getCcp(org);
  const { wallet, idLabel } = await getAdminIdentity(org);
  const gateway = new Gateway();
  await gateway.connect(ccp, { wallet, identity: idLabel, discovery: { enabled: true, asLocalhost: true } });
  const network = await gateway.getNetwork(channel);
  const contract = network.getContract(chaincode);
  return { gateway, contract };
}

module.exports = { useContract };
