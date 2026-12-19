// Stellar testnet helpers: friendbot funding + one multi-payment transaction
// that splits a tip to all collaborators atomically.
const StellarSdk = require('@stellar/stellar-sdk');
const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');

async function fund(publicKey) {
  const r = await fetch(`https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey)}`);
  if (!r.ok) throw new Error('friendbot failed: ' + r.status);
  return r.json();
}
async function balance(publicKey) {
  const acct = await server.loadAccount(publicKey);
  const b = acct.balances.find(x => x.asset_type === 'native');
  return b ? b.balance : '0';
}
// parts: [{address, amount}] — one tx, many payment operations.
async function sendSplit(sourceSecret, parts, memo) {
  const kp = StellarSdk.Keypair.fromSecret(sourceSecret);
  const acct = await server.loadAccount(kp.publicKey());
  const tx = new StellarSdk.TransactionBuilder(acct, {
    fee: StellarSdk.BASE_FEE, networkPassphrase: StellarSdk.Networks.TESTNET,
  });
  for (const p of parts) {
    tx.addOperation(StellarSdk.Operation.payment({
      destination: p.address, asset: StellarSdk.Asset.native(), amount: String(p.amount),
    }));
  }
  if (memo) tx.addMemo(StellarSdk.Memo.text(String(memo).slice(0, 28)));
  const built = tx.setTimeout(60).build();
  built.sign(kp);
  const res = await server.submitTransaction(built);
  return res.hash;
}
module.exports = { fund, balance, sendSplit, Keypair: StellarSdk.Keypair };
