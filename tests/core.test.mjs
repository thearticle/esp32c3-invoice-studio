import assert from 'node:assert/strict';
import {initialInvoice,validateInvoice,totals,parseAI,missingFields,generateInvoiceNumber,upgradeDraft,PAYMENT_ACCOUNTS,DEFAULT_NOTES,PAYMENT_TERMS,SHORT_BLOCKLIST,INSTALLATION,coordinateURL,money,rawAccount,formatAccount} from '../core.mjs';
const sample=validateInvoice(initialInvoice());assert.equal(totals(sample).total,100000);assert.equal(sample.seller.phone,'081385831450');assert.equal(sample.items[0].contents.length,6);
const sale=structuredClone(sample);sale.items[0].quantity=2;sale.discount=10000;sale.taxPercent=11;sale.shipping=20000;assert.deepEqual(totals(sale),{amounts:[200000],subtotal:200000,discount:10000,tax:20900,total:230900});
const rounded=structuredClone(sample);rounded.items[0].unitPrice=101;rounded.taxPercent=2.5;assert.equal(totals(rounded).tax,3);
const unknown=structuredClone(sample);unknown.items[0].unitPrice=null;assert.equal(totals(validateInvoice(unknown)).total,null);
for(const [path,value] of [['quantity',-1],['quantity',1.5],['unitPrice','100000'],['unitPrice',Infinity]]){const v=structuredClone(sample);v.items[0][path]=value;assert.throws(()=>validateInvoice(v));}
for(const date of ['2026-02-30','2026-13-01','not a date']){assert.throws(()=>validateInvoice({...sample,date}));}
assert.throws(()=>validateInvoice({...sample,discount:100001}));assert.throws(()=>validateInvoice({...sample,taxPercent:10.123}));
assert.throws(()=>parseAI('<p>invalid</p>'));assert.equal(parseAI(JSON.stringify({reply:'Question',invoice:null})).invoice,null);assert.equal(parseAI('```json\n'+JSON.stringify({reply:'Updated',invoice:{...sample,draft:false}})+'\n```').invoice.draft,true);
assert.ok(missingFields(sample).includes('confirmation of shipping'));assert.ok(!missingFields(sample).includes('buyer name'));
console.log('PASS: initial details, totals, tax rounding, missing prices, numeric/date validation, model output parsing, draft enforcement.');


assert.equal(sample.seller.name,'Fauzan');assert.equal(sample.seller.address,'Gempol Asri X, 40215, Bandung');
assert.equal(sample.items[0].description,'ESP32-C3 ADBLOCK');assert.deepEqual(sample.payment.accounts,PAYMENT_ACCOUNTS);
assert.equal(sample.payment.accounts[1].accountNumber,'007465668467');
assert.match(sample.number,/^INV-20261130-[A-F0-9]{10}$/);
assert.equal(new Set(Array.from({length:1000},()=>generateInvoiceNumber('2026-12-01'))).size,1000);
const legacy=structuredClone(sample);legacy.seller={name:'',address:'',email:'',phone:'0813 8583 1450'};legacy.number='';delete legacy.payment.accounts;legacy.payment.method='';
const upgraded=validateInvoice(upgradeDraft(validateInvoice(legacy)));assert.equal(upgraded.seller.name,'Fauzan');assert.equal(upgraded.payment.accounts[1].accountNumber,'007465668467');assert.ok(upgraded.number);assert.equal(upgradeDraft(upgraded).number,upgraded.number);
const issued={...legacy,draft:false};assert.deepEqual(upgradeDraft(issued),issued);
const custom=structuredClone(sample);custom.seller.name='Custom seller';custom.seller.address='Custom address';assert.equal(upgradeDraft(custom).seller.name,'Custom seller');assert.equal(upgradeDraft(custom).seller.address,'Custom address');
assert.throws(()=>validateInvoice({...sample,payment:{...sample.payment,accounts:[{provider:'Blue',accountNumber:7465668467}]}}));
console.log('PASS: seller defaults, all payment accounts, leading zeros, unique numbers, legacy draft upgrades, stable saved numbers, preservation of issued and custom invoices.');

assert.equal(sample.payment.accountName,'Fauzan Afianto');assert.equal(sample.due,PAYMENT_TERMS);assert.equal(sample.notes,DEFAULT_NOTES);assert.ok(sample.notes.includes(SHORT_BLOCKLIST));assert.ok(sample.notes.includes(INSTALLATION));
const oldDraft=structuredClone(sample);oldDraft.payment.accountName='';oldDraft.due='';oldDraft.notes='';const migratedTerms=upgradeDraft(oldDraft);assert.equal(migratedTerms.payment.accountName,'Fauzan Afianto');assert.equal(migratedTerms.due,PAYMENT_TERMS);assert.equal(migratedTerms.notes,DEFAULT_NOTES);assert.equal(migratedTerms.number,oldDraft.number);
console.log('PASS: account holder, shipment payment terms, short resource links and draft migration.');

assert.equal(sample.buyer.name,'Fauzan Afianto');assert.equal(sample.buyer.address,'Gempol Asri X, 40215, Bandung');assert.deepEqual(sample.items[0].contents.slice(-3),['Packing Cardboard','Bubble Wrap','Plastic Packing']);
const earlier=structuredClone(sample);earlier.detailsVersion=0;earlier.buyer.name='';earlier.buyer.address='';earlier.items[0].contents=earlier.items[0].contents.slice(0,3);const refreshed=upgradeDraft(earlier);assert.equal(refreshed.buyer.name,'Fauzan Afianto');assert.equal(refreshed.items[0].contents.length,6);assert.equal(upgradeDraft(refreshed).items[0].contents.length,6);assert.equal(refreshed.number,earlier.number);
const fresh=initialInvoice('2026-12-01',false);assert.equal(fresh.buyer.name,'');assert.equal(upgradeDraft(fresh).buyer.name,'');
console.log('PASS: packing contents, buyer migration, no duplicate contents, stable invoice number, blank buyer for new sales.');

const otherBuyer=structuredClone(earlier);otherBuyer.buyer.name='Another buyer';otherBuyer.buyer.address='';assert.equal(upgradeDraft(otherBuyer).buyer.address,'');

assert.equal(sample.seller.email,'fauzan@afianto.dev');const emailUpgrade=structuredClone(sample);emailUpgrade.seller.email='';assert.equal(upgradeDraft(emailUpgrade).seller.email,'fauzan@afianto.dev');

assert.equal(sample.seller.coordinates,'');assert.ok(coordinateURL('-6.9, 107.6').startsWith('https://www.google.com/maps/'));assert.equal(coordinateURL('91, 107'),null);assert.equal(coordinateURL('javascript:alert(1)'),null);assert.equal(coordinateURL('https://evil.example/maps'),null);

assert.equal(validateInvoice({...sample,taxPercent:11}).taxPercent,0);
const phone=structuredClone(sample);phone.buyer.phone='081234567890';assert.equal(validateInvoice(phone).buyer.phone,'081234567890');
const oldPhone=structuredClone(sample);delete oldPhone.buyer.phone;assert.equal(validateInvoice(oldPhone).buyer.phone,'');
console.log('PASS: no tax on working drafts, buyer phone strings and legacy import compatibility.');

assert.equal(parseAI(JSON.stringify({reply:'Updated',invoice:{...sample,draft:false,taxPercent:11}})).invoice.taxPercent,0);

assert.equal(money(100000),'Rp 100.000');assert.equal(money(0),'Rp 0');assert.equal(formatAccount('007465668467'),'0074 6566 8467');assert.equal(formatAccount('90011236271'),'9001 1236 271');assert.equal(rawAccount('0074 6566 8467'),'007465668467');
console.log('PASS: rupiah spacing, four-digit account grouping and unformatted copy values.');
