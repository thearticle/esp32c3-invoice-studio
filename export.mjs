import {totals,money,dateLabel,missingFields,SHORT_BLOCKLIST,INSTALLATION,BUYER_RESOURCES,customInvoiceNotes,STORE_NAME,STORE_TAGLINE,coordinateURL,WHATSAPP,rawAccount,formatAccount} from './core.mjs?v=buyer-resources';
const W=1240,H=1754,M=64,BG='#111c14',TEXT='#e0eddd',MUTED='#a4b59e',ACCENT='#bcff73',LINK='#76e9ff',GRID='#344c32';
export function invoiceCanvases(v){
 const result=[];const onePage=!!v.layout?.onePage,detailScale=v.layout?.scale||1,ops=[];const T=totals(v);const draft=v.draft||missingFields(v).length>0;let c,ctx,y;
 function text(t,x,baseline,size=18,color=TEXT,bold=false,align='left',copyText=null,url=null){
  size*=detailScale;const isLink=url||[INSTALLATION,SHORT_BLOCKLIST,WHATSAPP].some(url=>String(t).includes(url))||(v.seller.email&&String(t).includes(v.seller.email))||(v.seller.coordinates&&coordinateURL(v.seller.coordinates)&&String(t).includes(v.seller.coordinates));if(isLink)color=LINK;
  ctx.font=`${bold?'700':'400'} ${size}px "Courier New",Courier,monospace`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(String(t),x,baseline);
  const width=ctx.measureText(String(t)).width;const left=align==='right'?x-width:align==='center'?x-width/2:x;if(isLink){ctx.strokeStyle=LINK;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(left,baseline+4);ctx.lineTo(left+width,baseline+4);ctx.stroke();}(c.invoiceText??=[]).push({t:copyText??String(t),x:left,y:baseline,size,url});
 }
 function wrap(t,width,size=18){size*=detailScale;ctx.font=`400 ${size}px "Courier New",Courier,monospace`;const out=[];for(const paragraph of String(t).split('\n')){let line='';for(const word of paragraph.split(/\s+/)){if(line&&ctx.measureText(line+' '+word).width>width){out.push(line);line='';}if(ctx.measureText(word).width>width){for(const ch of word){if(ctx.measureText(line+ch).width>width){out.push(line);line='';}line+=ch;}}else line+=(line?' ':'')+word;}out.push(line);}return out;}
 function line(yy,color=GRID,x1=M,x2=W-M){ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x1,yy);ctx.lineTo(x2,yy);ctx.stroke();}
 function box(x,top,width,height,color=GRID,fill=null){if(fill){ctx.fillStyle=fill;ctx.fillRect(x,top,width,height);}ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.strokeRect(x,top,width,height);}
 function page(){c=document.createElement('canvas');c.width=W;c.height=H;ctx=c.getContext('2d');if(onePage){const actual=ctx;ctx=new Proxy(actual,{set(target,key,value){target[key]=value;ops.push({set:key,value});return true;},get(target,key){if(key==='measureText')return target.measureText.bind(target);if(typeof target[key]==='function')return(...args)=>{ops.push({call:key,args});};return target[key];}});}ctx.fillStyle=BG;ctx.fillRect(0,0,W,H);if(!onePage)box(30,30,W-60,H-60);result.push(c);y=65;if(result.length>1){text('// INVOICE CONTINUED',M,y,18,ACCENT,true);text(v.number||'Invoice number required',W-M,y,18,TEXT,true,'right');line(y+20);y+=60;}}
 function ensure(height){if(!onePage&&y+height>H-100)page();}
 function block(value,x,width,size=18,color=TEXT,gap=26){for(const row of wrap(value,width,size)){ensure(gap);text(row,x,y,size,color);y+=gap;}}
 function label(value,x,baseline){text(value,x,baseline,15,MUTED,true);}
 function tableHeader(){ensure(85);const top=y;box(M,top,W-2*M,68);for(const x of [710,785,980]){ctx.strokeStyle=GRID;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,top+68);ctx.stroke();}text('DESCRIPTION',(M+710)/2,top+40,19,TEXT,true,'center');text('QTY',747.5,top+40,19,TEXT,true,'center');text('UNIT PRICE',882.5,top+28,18,TEXT,true,'center');text('(IDR)',882.5,top+52,15,MUTED,false,'center');text('AMOUNT',(980+W-M)/2,top+28,18,TEXT,true,'center');text('(IDR)',(980+W-M)/2,top+52,15,MUTED,false,'center');y+=68;}

 const val=n=>n===null?'Not set':money(n);page();text('// SALES INVOICE',M,68,18,ACCENT,true);text(STORE_NAME,M,128,54,ACCENT,true);text(STORE_TAGLINE,M,164,20,MUTED);text('Issued by '+(v.seller.name||'Seller not specified'),M,198,17,MUTED);box(W-M-124,170,124,33,ACCENT);text(draft?'DRAFT':'ISSUED',W-M-62,193,18,ACCENT,true,'center');line(222,ACCENT);
 label('INVOICE NUMBER',M,255);for(const row of wrap(v.number||'Invoice number required',740,27)){text(row,M,291+(y-65),27,ACCENT,true);y+=34;}
 label('ISSUE DATE',W-340,255);text(dateLabel(v.date),W-340,290,19,TEXT,true);y=Math.max(350,y+265);label('BILL TO',M,y);y+=34;text(v.buyer.name||'Buyer not specified',M,y,25,TEXT,true);y+=29;
 if(v.buyer.address)block(v.buyer.address,M,W-2*M,19,MUTED,25);if(v.buyer.phone)block('TEL '+v.buyer.phone,M,W-2*M,19,MUTED,25);if(v.buyer.email)block(v.buyer.email,M,W-2*M,18,MUTED,25);
 y+=18;text('// ORDER DETAILS',M,y,18,ACCENT,true);y+=20;tableHeader();
 for(let i=0;i<v.items.length;i++){
  const item=v.items[i];const rows=[...wrap(item.description||'Product not specified',610,21).map(t=>({t,size:21,color:ACCENT,bold:true})),...(item.contents.length?[{t:'Package includes',size:15,color:MUTED}]:[]),...item.contents.flatMap(t=>wrap('+ '+t,610,18).map(t=>({t,size:18,color:MUTED})))];
  const height=rows.length*25+30;if(!onePage&&y+Math.min(height,180)>H-100){page();tableHeader();}let top=y;y+=32;
  text(item.quantity,770,y,20,TEXT,true,'right');text(val(item.unitPrice),965,y,19,TEXT,true,'right');text(val(T.amounts[i]),W-M-16,y,19,TEXT,true,'right');
  for(const row of rows){if(!onePage&&y+27>H-100){box(M,top,W-2*M,y-top);page();tableHeader();top=y;y+=32;}text(row.t,M+16,y,row.size,row.color,!!row.bold);y+=25;}
  y+=5;box(M,top,W-2*M,y-top);for(const x of [710,785,980]){ctx.strokeStyle=GRID;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,y);ctx.stroke();}
 }
 y+=26;const breakdown=[['Subtotal',val(T.subtotal)],...(v.discount?[['Discount','-'+money(v.discount)]]:[]),['Shipping',!v.chargesConfirmed&&v.shipping===0?'To confirm':money(v.shipping)]];
 ensure(breakdown.length*34+120);const summaryTop=y;label('AMOUNTS IN INDONESIAN RUPIAH',M,y+18);let noteY=y+48;for(const row of wrap(v.chargesConfirmed?'Shipping amount confirmed.':'Shipping is awaiting confirmation.',480,17)){text(row,M,noteY,17,MUTED);noteY+=24;}
 for(const [name,value] of breakdown){box(650,y,W-M-650,34);text(name,665,y+23,18,MUTED);text(value,W-M-15,y+23,18,TEXT,true,'right');y+=34;}
 y+=12;box(650,y,W-M-650,87,ACCENT,'#1b2c18');label(v.chargesConfirmed?'TOTAL DUE':'ESTIMATED TOTAL',666,y+24);text(T.total===null?'Not calculated':money(T.total),666,y+65,34,ACCENT,true);y+=113;y=Math.max(y,noteY+20,summaryTop+180);if(v.shippingDetails){ensure(35);text(v.shippingDetails.courier+' / '+v.shippingDetails.service+' / '+v.shippingDetails.weight+' g',650,y,15,MUTED);y+=30;}
 const accounts=[...(v.payment.accounts||[])];if(v.payment.provider||v.payment.accountNumber)accounts.unshift({provider:v.payment.provider,accountNumber:v.payment.accountNumber});
 ensure(270);line(y);y+=31;text('// PAYMENT OPTIONS',M,y,18,ACCENT,true);y+=30;label('ACCOUNT HOLDER',M,y);text(v.payment.accountName||'Not specified',M,y+29,23,TEXT,true);text('Transfer to ONE account below.',680,y+29,17,MUTED);y+=51;
 for(let start=0;start<accounts.length;start+=3){ensure(130);const group=accounts.slice(start,start+3),width=(W-2*M-24)/3;for(let j=0;j<group.length;j++){const a=group[j],x=M+j*(width+12);box(x,y,width,102);let bankY=y+25;for(const row of wrap(a.provider||'Bank not specified',width-28,16)){text(row,x+14,bankY,16,MUTED);bankY+=20;}text(a.accountNumber?formatAccount(a.accountNumber):'Not set',x+14,Math.max(bankY+21,y+76),29,ACCENT,true,'left',a.accountNumber?rawAccount(a.accountNumber):null);}y+=116;}
 if(!accounts.length){block('Payment account not specified',M,W-2*M,18,MUTED);}
 ensure(100);label('PAYMENT PROOF',M,y+14);text('Send transfer proof to our WhatsApp:',M,y+44,18,TEXT);text(WHATSAPP,M,y+73,21,ACCENT,true);y+=103;
 const termLines=wrap(v.due||'Payment terms not specified',510,17),noteLines=wrap(customInvoiceNotes(v.notes),510,17);const resourceHeight=Math.max(termLines.length,noteLines.length)*24+60;ensure(resourceHeight+40);line(y);y+=31;text('// PAYMENT & DELIVERY TERMS',M,y,16,ACCENT,true);text('// NOTES & RESOURCES',650,y,16,ACCENT,true);y+=30;
 for(let i=0;i<Math.max(termLines.length,noteLines.length);i++){ensure(26);if(termLines[i]!==undefined)text(termLines[i],M,y,17,MUTED);if(noteLines[i]!==undefined)text(noteLines[i],650,y,17,MUTED);y+=24;}y+=28;
 ensure(132);text('// PANDUAN PEMBELI',M,y,16,ACCENT,true);y+=27;
 for(const {label,url} of BUYER_RESOURCES){
  text(label,M,y,17,TEXT,true);y+=22;
  text(url,M,y,17,LINK,false,'left',null,url);y+=27;
 }
 y+=12;
 const footer=[v.seller.address,...(v.seller.coordinates?['Coordinates: '+v.seller.coordinates]:[]),[v.seller.phone,v.seller.email].filter(Boolean).join(' | ')].filter(Boolean);const footerRows=footer.flatMap(t=>wrap(t,W-2*M,17));ensure(footerRows.length*25+40);y=Math.max(y,H-155-footerRows.length*25);line(y);y+=33;for(const row of footerRows){text(row,M,y,17,MUTED);y+=25;}
 if(onePage){const original=c;const logicalHeight=Math.max(H,y+90);const fit=Math.min(1,(H-64)/logicalHeight);const output=document.createElement('canvas');output.width=W;output.height=H;const paint=output.getContext('2d');paint.fillStyle=BG;paint.fillRect(0,0,W,H);const dx=(W-W*fit)/2,dy=32;paint.save();paint.translate(dx,dy);paint.scale(fit,fit);for(const op of ops){if(op.set)paint[op.set]=op.value;else paint[op.call](...op.args);}paint.restore();paint.strokeStyle=GRID;paint.strokeRect(30,30,W-60,H-60);output.invoiceText=(original.invoiceText||[]).map(t=>({...t,x:dx+t.x*fit,y:dy+t.y*fit,size:t.size*fit}));result.splice(0,result.length,output);}
 result.forEach((canvas,i)=>{const q=canvas.getContext('2d');q.font='400 14px "Courier New",Courier,monospace';q.fillStyle=MUTED;q.textAlign='right';q.fillText(`${i+1} / ${result.length}`,W-M,H-44);});return result;
}
export function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);}
export const basename=v=>(v.number||'ESP32-C3-invoice-draft').replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,100);
export async function exportPNG(v){const pages=invoiceCanvases(v);const scale=Math.min(1,24000/(pages.length*H));const canvas=document.createElement('canvas');canvas.width=Math.round(W*scale);canvas.height=Math.round(pages.length*H*scale);const ctx=canvas.getContext('2d');pages.forEach((p,i)=>ctx.drawImage(p,0,Math.round(i*H*scale),canvas.width,Math.round(H*scale)));const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('Image export failed. Please try PDF or Print.');downloadBlob(blob,basename(v)+'.png');}
export function exportPDF(v,{download=true}={}){
 const pages=invoiceCanvases(v);const enc=new TextEncoder();const chunks=[];let offset=0;const offsets=[0];
 const fontId=3+pages.length*3;let annotationId=fontId+1;
 const links=pages.map(page=>(page.invoiceText||[]).flatMap(text=>{const url=text.url||[INSTALLATION,SHORT_BLOCKLIST,WHATSAPP].find(url=>text.t.includes(url))||(v.seller.email&&text.t.includes(v.seller.email)?'mailto:'+encodeURIComponent(v.seller.email):null)||(v.seller.coordinates&&text.t.includes(v.seller.coordinates)?coordinateURL(v.seller.coordinates):null);return url?[{...text,url,id:annotationId++}]:[];}));
 const add=x=>{const data=typeof x==='string'?enc.encode(x):x;chunks.push(data);offset+=data.length;};
 const obj=(id,body)=>{offsets[id]=offset;add(`${id} 0 obj\n`);add(body);add('\nendobj\n');};
 add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`);
 for(let i=0;i<pages.length;i++){
  const pid=3+i*3;const jpeg=atob(pages[i].toDataURL('image/jpeg',0.97).split(',')[1]);const bytes=Uint8Array.from(jpeg,c=>c.charCodeAt(0));
  obj(pid,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 ${fontId} 0 R >> /XObject << /Im0 ${pid+1} 0 R >> >> /Annots [${links[i].map(link=>`${link.id} 0 R`).join(' ')}] /Contents ${pid+2} 0 R >>`);
  offsets[pid+1]=offset;add(`${pid+1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${W} /Height ${H} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);add(bytes);add('\nendstream\nendobj\n');
  // A matching text layer makes account numbers selectable in the PDF.
  const escapePDF=s=>s.replace(/[^\x20-\x7e]/g,'?').replace(/[\\()]/g,'\\$&');
  const textLayer=(pages[i].invoiceText||[]).map(a=>`BT /F1 ${(a.size*595.28/W).toFixed(3)} Tf 3 Tr 1 0 0 1 ${(a.x*595.28/W).toFixed(3)} ${(841.89-a.y*841.89/H).toFixed(3)} Tm (${escapePDF(a.t)}) Tj ET`).join('\n');
  const content='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n'+textLayer+'\n';obj(pid+2,`<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream`);
 }
 obj(fontId,'<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>');
 for(const link of links.flat()){const left=link.x*595.28/W;const bottom=841.89-(link.y+4)*841.89/H;const top=841.89-(link.y-link.size)*841.89/H;obj(link.id,`<< /Type /Annot /Subtype /Link /Rect [${left.toFixed(3)} ${bottom.toFixed(3)} 561.67 ${top.toFixed(3)}] /Border [0 0 0] /A << /S /URI /URI (${link.url}) >> >>`);}
 const xref=offset;add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(let i=1;i<offsets.length;i++)add(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
 const blob=new Blob(chunks,{type:'application/pdf'});if(download)downloadBlob(blob,basename(v)+'.pdf');return blob;
}
