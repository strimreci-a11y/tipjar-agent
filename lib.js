// TipJar Agent core logic: split a creator tip among collaborators.
// The "agent" decides the split from the tip message intent.
function splitTip(amountXlm, collaborators, message = '') {
  const amount = Number(amountXlm);
  if (!(amount > 0)) throw new Error('amount must be positive');
  if (!collaborators.length) throw new Error('no collaborators');
  const msg = String(message).toLowerCase();
  // Agent rule: if the fan mentions a collaborator by name, boost them +20 points.
  let weights = collaborators.map(c => ({
    name: c.name, address: c.address,
    weight: c.share + (msg.includes(c.name.toLowerCase()) ? 20 : 0),
  }));
  const totalW = weights.reduce((s, w) => s + w.weight, 0);
  let allocated = 0;
  return weights.map((w, i) => {
    let part = i === weights.length - 1
      ? +(amount - allocated).toFixed(7)
      : +(amount * w.weight / totalW).toFixed(7);
    allocated = +(allocated + part).toFixed(7);
    return { name: w.name, address: w.address, amount: part.toFixed(7) };
  }).filter(p => Number(p.amount) > 0);
}
module.exports = { splitTip };
