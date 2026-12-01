export function shippingSignature(invoice){let hash=2166136261;const text=JSON.stringify(invoice.items.map(i=>[i.description,i.quantity,i.contents]));for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);return (hash>>>0).toString(16);}
export function validateShippingDetails(v){
 if(v==null)return null;if(typeof v!=='object'||Array.isArray(v))throw Error('Invalid shipping quote.');
 const string=(x,max=600)=>{if(typeof x!=='string'||x.length>max)throw Error('Invalid shipping quote text.');return x;};
 const place=x=>{if(!x||!Number.isSafeInteger(x.id)||x.id<1)throw Error('Invalid shipping location.');return {id:x.id,label:string(x.label)};};
 if(!Number.isSafeInteger(v.weight)||v.weight<1||v.weight>1000000||!Number.isSafeInteger(v.cost)||v.cost<0||v.cost>1e9)throw Error('Invalid shipping price or weight.');
 if(!Number.isFinite(Date.parse(v.quotedAt)))throw Error('Invalid shipping quote date.');
 return {origin:place(v.origin),destination:place(v.destination),weight:v.weight,courier:string(v.courier,100),service:string(v.service,100),etd:string(v.etd,100),cost:v.cost,quotedAt:v.quotedAt,sellerAddress:string(v.sellerAddress),buyerAddress:string(v.buyerAddress),itemSignature:string(v.itemSignature,100)};
}
export function shippingQuoteIsCurrent(invoice,quote){return !!quote&&quote.sellerAddress===invoice.seller.address&&quote.buyerAddress===invoice.buyer.address&&quote.itemSignature===shippingSignature(invoice);}
