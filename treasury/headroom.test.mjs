import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateTreasuryHeadroom, allocateTreasuryEnvelope } from './headroom.mjs';

const example = { entityId: 'test-entity', currency: 'USD', fundId: 'unrestricted',
  settledCash: '10000000', essentialObligations: '4000000',
  outstandingLiabilities: '2500000', protectedReserve: '1500000' };

test('headroom is funded cash less distinct obligations, liabilities and reserves', () => {
  const result = calculateTreasuryHeadroom(example);
  assert.deepEqual(result, { entityId: 'test-entity', currency: 'USD', fundId: 'unrestricted',
    headroom: '2000000', newCommitmentBudget: '2000000', fundingShortfall: '0', authorizationGranted: false });
  assert.equal(calculateTreasuryHeadroom({...example, settledCash:'8000000'}).newCommitmentBudget, '0');
  const deficit = calculateTreasuryHeadroom({...example, settledCash:'6000000'});
  assert.equal(deficit.headroom, '-2000000');
  assert.equal(deficit.fundingShortfall, '2000000');
  assert.equal(deficit.newCommitmentBudget, '0');
});
test('exact large integers are not rounded or converted across currencies', () => {
  assert.equal(calculateTreasuryHeadroom({...example, settledCash:'900719925474099300000000', essentialObligations:'1', outstandingLiabilities:'0', protectedReserve:'0'}).headroom, '900719925474099299999999');
  assert.equal(calculateTreasuryHeadroom({...example, currency:'EUR'}).currency, 'EUR');
});
test('reject negative, fractional, floating point, oversized or ambiguous inputs', () => {
  for (const settledCash of [-1, '1.5', '01', '1e3', 'NaN', '-1', '', '1'.repeat(41), 1000]) assert.throws(() => calculateTreasuryHeadroom({...example,settledCash}));
  assert.throws(() => calculateTreasuryHeadroom({...example,currency:'usd'}));
  assert.throws(() => calculateTreasuryHeadroom({...example,futureRevenue:'1000000'}));
  assert.throws(() => calculateTreasuryHeadroom({...example,entityId:''}));
});
test('Fibonacci weights allocate exactly the finite approved envelope', () => {
  const weights = ['1','2','3','5','8','13'].map((weight,i)=>({id:String(i),weight}));
  assert.deepEqual(allocateTreasuryEnvelope('2000000',weights).map(x=>x.amountMinorUnits), ['62500','125000','187500','312500','500000','812500']);
  assert.deepEqual(allocateTreasuryEnvelope('0',weights).map(x=>x.amountMinorUnits), Array(6).fill('0'));
});
test('stable largest remainder tie-break and conservation for varying input order and budgets', () => {
  const pools = [{id:'b',weight:'1'},{id:'a',weight:'1'},{id:'c',weight:'1'}];
  assert.deepEqual(allocateTreasuryEnvelope('2',pools),[{id:'a',amountMinorUnits:'1'},{id:'b',amountMinorUnits:'1'},{id:'c',amountMinorUnits:'0'}]);
  for (let i=0;i<300;i++) {
    const weighted = [{id:'c',weight:'13'},{id:'a',weight:'1'},{id:'b',weight:'8'}];
    const result = allocateTreasuryEnvelope(String(i),weighted);
    assert.equal(result.reduce((a,row)=>a+BigInt(row.amountMinorUnits),0n),BigInt(i));
    assert.deepEqual(result,allocateTreasuryEnvelope(String(i),[...weighted].reverse()));
  }
});
test('reject invalid or duplicate allocation pools and negative or excessive budgets', () => {
  for (const pools of [[],[{id:'a',weight:'0'}],[{id:'a',weight:'1'},{id:'a',weight:'2'}],[{id:'a',weight:'1.5'}],[{id:'a',weight:2}],[{id:'a',weight:'1',extra:true}],Array.from({length:129},(_,i)=>({id:String(i),weight:'1'}))]) assert.throws(()=>allocateTreasuryEnvelope('10',pools));
  assert.throws(()=>allocateTreasuryEnvelope('-1',[{id:'a',weight:'1'}]));
  assert.equal(allocateTreasuryEnvelope('9999999999999999999999999999999999999999',[{id:'a',weight:'1'}])[0].amountMinorUnits,'9999999999999999999999999999999999999999');
});
