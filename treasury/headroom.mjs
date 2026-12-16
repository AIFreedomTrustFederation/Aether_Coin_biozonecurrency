/** AIFT-TREASURY-01: deterministic operator-accounting calculations.
 * No settlement, authorization, data source, custody, issuance or production claims.
 * Caller must provide independently reconciled, mutually exclusive amounts.
 */
function minorUnits(value, name) {
  if (typeof value !== 'string' || !/^(0|[1-9][0-9]{0,39})$/.test(value)) {
    throw new TypeError(`${name} must be a canonical nonnegative integer string (minor units)`);
  }
  return BigInt(value);
}
function stableId(value, name) {
  if (typeof value !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,95}$/.test(value)) {
    throw new TypeError(`${name} must be a bounded stable identifier`);
  }
  return value;
}
function exactRecord(value, keys, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.getOwnPropertyNames(value).length !== keys.length ||
      keys.some(key => !Object.hasOwn(value, key))) throw new TypeError(`${name} has invalid fields`);
}
export function calculateTreasuryHeadroom(snapshot) {
  exactRecord(snapshot, ['entityId', 'currency', 'fundId', 'settledCash', 'essentialObligations', 'outstandingLiabilities', 'protectedReserve'], 'snapshot');
  const entityId = stableId(snapshot.entityId, 'entityId');
  const fundId = stableId(snapshot.fundId, 'fundId');
  if (typeof snapshot.currency !== 'string' || !/^[A-Z]{3}$/.test(snapshot.currency)) throw new TypeError('currency must be a three-letter uppercase currency code');
  const cash = minorUnits(snapshot.settledCash, 'settledCash');
  const essential = minorUnits(snapshot.essentialObligations, 'essentialObligations');
  const liabilities = minorUnits(snapshot.outstandingLiabilities, 'outstandingLiabilities');
  const reserve = minorUnits(snapshot.protectedReserve, 'protectedReserve');
  const headroom = cash - essential - liabilities - reserve;
  return Object.freeze({ entityId, currency: snapshot.currency, fundId, headroom: String(headroom),
    newCommitmentBudget: String(headroom > 0n ? headroom : 0n),
    fundingShortfall: String(headroom < 0n ? -headroom : 0n),
    authorizationGranted: false });
}
export function allocateTreasuryEnvelope(budgetMinorUnits, weightedPools) {
  const budget = minorUnits(budgetMinorUnits, 'budget');
  if (!Array.isArray(weightedPools) || weightedPools.length < 1 || weightedPools.length > 128) throw new RangeError('expected 1 to 128 allocation pools');
  const seen = new Set();
  const rows = weightedPools.map(pool => {
    exactRecord(pool, ['id','weight'], 'pool');
    const id = stableId(pool.id, 'pool id');
    if (seen.has(id)) throw new TypeError('duplicate pool id');
    seen.add(id);
    const weight = minorUnits(pool.weight, 'weight');
    if (weight === 0n) throw new RangeError('weight must be positive');
    return { id, weight };
  });
  const totalWeight = rows.reduce((sum, row) => sum + row.weight, 0n);
  let assigned = 0n;
  for (const row of rows) {
    const numerator = budget * row.weight;
    row.amount = numerator / totalWeight;
    row.remainder = numerator % totalWeight;
    assigned += row.amount;
  }
  const byId = (a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  rows.sort((a,b) => a.remainder > b.remainder ? -1 : a.remainder < b.remainder ? 1 : byId(a,b));
  const remaining = budget - assigned;
  for (let i = 0; BigInt(i) < remaining; i++) rows[i].amount += 1n;
  rows.sort(byId);
  return Object.freeze(rows.map(row => Object.freeze({ id: row.id, amountMinorUnits: String(row.amount) })));
}
