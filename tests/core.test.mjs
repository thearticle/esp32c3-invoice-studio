import assert from 'node:assert/strict';
import {initialInvoice,validateInvoice,totals,parseAI,missingFields} from '../core.mjs';
const sample=validateInvoice(initialInvoice());assert.equal(totals(sample).total,100000);assert.equal(sample.seller.phone,'0813 8583 1450');assert.equal(sample.items[0].contents.length,3);
const sale=structuredClone(sample);sale.items[0].quantity=2;sale.discount=10000;sale.taxPercent=11;sale.shipping=20000;assert.deepEqual(totals(sale),{amounts:[200000],subtotal:200000,discount:10000,tax:20900,total:230900});
const rounded=structuredClone(sample);rounded.items[0].unitPrice=101;rounded.taxPercent=2.5;assert.equal(totals(rounded).tax,3);
const unknown=structuredClone(sample);unknown.items[0].unitPrice=null;assert.equal(totals(validateInvoice(unknown)).total,null);
for(const [path,value] of [['quantity',-1],['quantity',1.5],['unitPrice','100000'],['unitPrice',Infinity]]){const v=structuredClone(sample);v.items[0][path]=value;assert.throws(()=>validateInvoice(v));}
for(const date of ['2026-02-30','2026-13-01','not a date']){assert.throws(()=>validateInvoice({...sample,date}));}
assert.throws(()=>validateInvoice({...sample,discount:100001}));assert.throws(()=>validateInvoice({...sample,taxPercent:10.123}));
assert.throws(()=>parseAI('<p>invalid</p>'));assert.equal(parseAI(JSON.stringify({reply:'Question',invoice:null})).invoice,null);assert.equal(parseAI('```json\n'+JSON.stringify({reply:'Updated',invoice:{...sample,draft:false}})+'\n```').invoice.draft,true);
assert.ok(missingFields(sample).includes('confirmation of tax and shipping'));assert.ok(missingFields(sample).includes('buyer name'));
console.log('PASS: initial details, totals, tax rounding, missing prices, numeric/date validation, model output parsing, draft enforcement.');

