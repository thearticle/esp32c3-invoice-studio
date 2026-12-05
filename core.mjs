import {validateShippingDetails,shippingQuoteIsCurrent} from './shipping-core.mjs?v=20261201-9';
export const WHATSAPP='https://wa.me/6281385831450';
export const BLOCKLIST='https://thearticle.github.io/c3-adblock-blocklist/domains/';
export const SHORT_BLOCKLIST='https://thearticle.github.io/adblock/';
export const INSTALLATION='https://thearticle.github.io/adblock/setup/';
export const PAYMENT_TERMS='Product will be shipped after payment is received.';
export const DEFAULT_NOTES=`Blocklist Page: ${SHORT_BLOCKLIST}\nInstalasi: ${INSTALLATION}`;
export const BUYER_RESOURCES=[
 {label:'Instalasi tahap 1',url:'https://thearticle.github.io/c3-adblock-blocklist/'},
 {label:'Lihat daftar domain yang diblokir',url:BLOCKLIST}
];
export const customInvoiceNotes=notes=>notes===DEFAULT_NOTES?'':notes;
export const STORE_NAME="Thearticle's Store";
export const STORE_TAGLINE='Just a regular tukang ngoprek store';
export const BUYER={name:'Fauzan Afianto',address:'Gempol Asri X, 40215, Bandung',email:'',phone:''};
export const PACKING=['Packing Cardboard','Bubble Wrap','Plastic Packing'];
export const SELLER={name:'Fauzan',address:'Gempol Asri X, 40215, Bandung',email:'fauzan@afianto.dev',phone:'081385831450',coordinates:''};
export const PAYMENT_ACCOUNTS=[{provider:'Jenius (SMBC Bank)',accountNumber:'90011236271'},{provider:'Blue (bca digital)',accountNumber:'007465668467'},{provider:'Jago',accountNumber:'109665415680'}];
export function generateInvoiceNumber(date){const suffix=Array.from(crypto.getRandomValues(new Uint8Array(5)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();return `INV-${date.replaceAll('-','')}-${suffix}`;}
export const initialInvoice=(date='2026-11-30',includeBuyer=true)=>({detailsVersion:1,layout:{onePage:false,scale:1},shippingDetails:null,seller:{...SELLER},buyer:includeBuyer?{...BUYER}:{name:'',address:'',email:'',phone:''},number:generateInvoiceNumber(date),date,due:PAYMENT_TERMS,currency:'IDR',draft:true,items:[{description:'ESP32-C3 ADBLOCK',contents:['ESP32c3 AdBlock Engine','Type C Cable','Heatsink & Thermal Pad',...PACKING],quantity:1,unitPrice:100000}],discount:0,taxPercent:0,shipping:0,chargesConfirmed:false,payment:{method:'Bank transfer',provider:'',accountName:'Fauzan Afianto',accountNumber:'',accounts:structuredClone(PAYMENT_ACCOUNTS)},notes:DEFAULT_NOTES,blocklist:BLOCKLIST});
// Upgrade earlier drafts without rewriting issued invoices or custom seller data.
export function upgradeDraft(v){const next=structuredClone(v);if(!next.draft)return next;next.taxPercent=0;
 for(const key of ['name','address','phone'])if(!next.seller[key]||(key==='phone'&&next.seller[key]==='0813 8583 1450'))next.seller[key]=SELLER[key];
 if(!next.seller.email&&next.seller.name===SELLER.name)next.seller.email=SELLER.email;
 if(!next.number)next.number=generateInvoiceNumber(next.date);
 if(!next.payment.method)next.payment.method='Bank transfer';
 if(!next.payment.accountName)next.payment.accountName='Fauzan Afianto';
 if(!next.due)next.due=PAYMENT_TERMS;
 if(!next.notes)next.notes=DEFAULT_NOTES;
 if(!next.payment.accounts?.length&&!next.payment.provider&&!next.payment.accountNumber)next.payment.accounts=structuredClone(PAYMENT_ACCOUNTS);
 for(const item of next.items)if(item.description==='ESP32-C3 AdBlock package')item.description='ESP32-C3 ADBLOCK';
 if(!next.detailsVersion){if((!next.buyer.name&&!next.buyer.address)||next.buyer.name===BUYER.name)for(const key of ['name','address'])if(!next.buyer[key])next.buyer[key]=BUYER[key];for(const item of next.items)if(item.description==='ESP32-C3 ADBLOCK')for(const content of PACKING)if(!item.contents.includes(content))item.contents.push(content);next.detailsVersion=1;}
 return next;
}
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function str(v,name,max=1000){if(typeof v!=='string'||v.length>max)throw Error(`Invalid ${name}. Please use shorter plain text.`);return v.trim();}
function num(v,name,max=1e11,nullable=false){if(nullable&&v===null)return null;if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>max||!Number.isInteger(v))throw Error(`Invalid ${name}. Use a non-negative whole number.`);return v;}
export function validateInvoice(v){
 if(!isObj(v)||!isObj(v.seller)||!isObj(v.buyer)||!isObj(v.payment))throw Error('The invoice details are incomplete. Please try again.');
 const o={detailsVersion:v.detailsVersion===1?1:0,seller:{},buyer:{},payment:{}};
 for(const k of ['name','address','email','phone'])o.seller[k]=str(v.seller[k],`seller ${k}`,k==='address'?600:200);
 o.seller.coordinates=str(v.seller.coordinates??'','coordinates or map pin',500);
 for(const k of ['name','address','email'])o.buyer[k]=str(v.buyer[k],`buyer ${k}`,k==='address'?600:200);
 o.buyer.phone=str(v.buyer.phone??'','buyer phone',200);
 for(const k of ['method','provider','accountName','accountNumber'])o.payment[k]=str(v.payment[k],`payment ${k}`,200);
 const accounts=v.payment.accounts??[];if(!Array.isArray(accounts)||accounts.length>10)throw Error('Use up to 10 payment accounts.');
 o.payment.accounts=accounts.map(a=>{if(!isObj(a))throw Error('Invalid payment account.');return {provider:str(a.provider,'bank name',100),accountNumber:str(a.accountNumber,'bank account number',100)};});
 o.number=str(v.number,'invoice number',100);o.date=str(v.date,'date',10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(o.date)||!Number.isFinite(Date.parse(o.date+'T12:00:00Z'))||new Date(o.date+'T12:00:00Z').toISOString().slice(0,10)!==o.date)throw Error('Choose a valid invoice date.');
 o.due=str(v.due,'payment terms',300);if(v.currency!=='IDR')throw Error('This workspace currently calculates in IDR.');o.currency='IDR';
 if(typeof v.draft!=='boolean'||typeof v.chargesConfirmed!=='boolean')throw Error('Invalid invoice status.');o.draft=v.draft;o.chargesConfirmed=v.chargesConfirmed;
 if(!Array.isArray(v.items)||v.items.length<1||v.items.length>30)throw Error('An invoice needs between 1 and 30 items.');
 o.items=v.items.map((a,i)=>{if(!isObj(a)||!Array.isArray(a.contents)||a.contents.length>20)throw Error('Invalid package contents.');const quantity=num(a.quantity,'quantity',1000000);if(quantity<1)throw Error('Quantity must be at least 1.');return {description:str(a.description,'product description',300),contents:a.contents.map(x=>str(x,'package content',200)),quantity,unitPrice:num(a.unitPrice,'unit price',1e11,true)};});
 o.discount=num(v.discount,'discount');o.shipping=num(v.shipping,'shipping');
 if(typeof v.taxPercent!=='number'||!Number.isFinite(v.taxPercent)||v.taxPercent<0||v.taxPercent>100||Math.abs(v.taxPercent*100-Math.round(v.taxPercent*100))>1e-6)throw Error('Tax must be between 0 and 100 with at most two decimal places.');
 o.taxPercent=v.draft?0:v.taxPercent;o.notes=str(v.notes,'notes',2000);o.blocklist=BLOCKLIST;
 o.shippingDetails=validateShippingDetails(v.shippingDetails);if(o.shippingDetails){const current=shippingQuoteIsCurrent(o,o.shippingDetails);if(!current||o.shipping!==o.shippingDetails.cost){o.shippingDetails=null;if(!current)o.chargesConfirmed=false;}}
 const layout=v.layout??{onePage:false,scale:1};if(typeof layout.onePage!=='boolean'||typeof layout.scale!=='number'||!Number.isFinite(layout.scale)||layout.scale<0.7||layout.scale>1.2)throw Error('Invalid page layout settings.');o.layout={onePage:layout.onePage,scale:layout.scale};totals(o);return o;
}
export function totals(v){
 const amounts=v.items.map(x=>x.unitPrice===null?null:x.quantity*x.unitPrice);
 if(amounts.some(x=>x!==null&&(!Number.isSafeInteger(x)||x>1e14)))throw Error('An item amount is too large.');
 if(amounts.includes(null))return {amounts,subtotal:null,discount:v.discount,tax:null,total:null};
 const subtotal=amounts.reduce((a,b)=>a+b,0);if(!Number.isSafeInteger(subtotal)||subtotal>1e14)throw Error('The invoice total is too large.');
 if(v.discount>subtotal)throw Error('The discount cannot exceed the product subtotal.');
 const taxable=subtotal-v.discount;const tax=Math.round(taxable*Math.round(v.taxPercent*100)/10000);const total=taxable+tax+v.shipping;
 if(!Number.isSafeInteger(total)||total>1e14)throw Error('The invoice total is too large.');
 return {amounts,subtotal,discount:v.discount,tax,total};
}
export const money=n=>n===null?'[PRICE REQUIRED]':'Rp '+new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(n);
export function dateLabel(x){return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(x+'T12:00:00Z'));}
export function missingFields(v){const list=[];if(!v.seller.name)list.push('seller name');if(!v.buyer.name)list.push('buyer name');if(!v.number)list.push('invoice number');if(v.items.some(x=>!x.description))list.push('product description');if(v.items.some(x=>x.unitPrice===null))list.push('unit price');if(!v.payment.method)list.push('payment method');if(!v.due)list.push('payment terms');if(!v.chargesConfirmed)list.push('confirmation of shipping');return list;}
export function parseAI(text){const trimmed=text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');let value;try{value=JSON.parse(trimmed);}catch{throw Error('The assistant returned an unreadable update. Your invoice is unchanged. Please try again.');}if(!isObj(value)||typeof value.reply!=='string'||value.reply.length>6000)throw Error('The assistant returned an invalid response. Your invoice is unchanged.');if(value.invoice===null)return {reply:value.reply,invoice:null};const invoice=validateInvoice(value.invoice);invoice.draft=true;invoice.taxPercent=0;return {reply:value.reply,invoice};}

export function coordinateURL(value){
 const text=value.trim();if(!text)return null;
 const match=text.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
 if(match){if(Math.abs(Number(match[1]))>90||Math.abs(Number(match[2]))>180)return null;return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(text);}
 try{const url=new URL(text);if(url.protocol==='https:'&&['maps.app.goo.gl','www.google.com','maps.google.com','www.google.co.id','goo.gl'].includes(url.hostname))return url.href;}catch{}
 return null;
}

export const rawAccount=value=>String(value??'').replace(/\s+/g,'');
export const formatAccount=value=>rawAccount(value).match(/.{1,4}/g)?.join(' ')||'';
