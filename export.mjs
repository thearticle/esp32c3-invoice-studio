import {totals,money,dateLabel,missingFields,SHORT_BLOCKLIST,INSTALLATION,STORE_NAME,STORE_TAGLINE,coordinateURL} from './core.mjs?v=20261201-5';
const W=1240,H=1754,M=70,LIME='#d7f477';
export function invoiceCanvases(v){
 const result=[];let c,ctx,y,tableRowTop;const T=totals(v);const draft=v.draft||missingFields(v).length>0;
 function page(){c=document.createElement('canvas');c.width=W;c.height=H;ctx=c.getContext('2d');ctx.fillStyle=LIME;ctx.fillRect(0,0,W,H);ctx.fillStyle='#080a05';result.push(c);y=80;if(result.length>1){text('INVOICE / CONTINUED',M,y,26);text(v.number||'[INVOICE NUMBER]',W-M,y,20,'right');y+=60;}}
 function text(t,x,yy,size=19,align='left',bold=true){ctx.font=`${bold?'700':'400'} ${size}px Arial`;ctx.textAlign=align;ctx.fillStyle='#080a05';ctx.fillText(String(t),x,yy);const width=ctx.measureText(String(t)).width;(c.invoiceText??=[]).push({t:String(t),x:align==='right'?x-width:align==='center'?x-width/2:x,y:yy,size});}
 function wrap(t,width,size=19){ctx.font=`700 ${size}px Arial`;const lines=[];for(const para of String(t).split('\n')){let line='';for(const word of para.split(/\s+/)){if(ctx.measureText((line?line+' ':'')+word).width>width&&line){lines.push(line);line='';}if(ctx.measureText(word).width>width){for(const char of word){if(ctx.measureText(line+char).width>width){lines.push(line);line='';}line+=char;}}else line+=(line?' ':'')+word;}lines.push(line);}return lines;}
 function rule(yy){ctx.strokeStyle='#080a05';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(M,yy);ctx.lineTo(W-M,yy);ctx.stroke();}
 function grid(top,bottom,left=M,right=W-M,columns=[720,825,995]){ctx.save();ctx.strokeStyle='rgba(8,10,5,0.17)';ctx.lineWidth=1.2;ctx.strokeRect(left,top,right-left,bottom-top);for(const x of columns){ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();}ctx.restore();}
 function ensure(h){if(y+h>H-90)page();}
 function lines(t,x,width,size=19,gap=27){for(const l of wrap(t,width,size)){ensure(gap);text(l,x,y,size);y+=gap;}}
 function tableHeader(){const top=y;rule(y);y+=27;text('PRODUCT / PACKAGE CONTENTS',M+12,y,17);text('QTY',800,y,17,'right');text('UNIT PRICE',970,y,17,'right');text('AMOUNT',W-M-12,y,17,'right');y+=17;rule(y);grid(top,y);tableRowTop=y;y+=35;}

 page();const sellerLines=wrap(STORE_NAME,W-2*M,70);for(const l of sellerLines){text(l,M,y+48,70);y+=78;}
 y+=5;text(STORE_TAGLINE,M,y,23);y+=28;text(draft?'DRAFT':'INVOICE',M,y,17);y+=88;
 const left=[dateLabel(v.date),v.buyer.name||'[BUYER NAME]',v.buyer.address||'[BUYER ADDRESS]',v.buyer.email].filter(Boolean);const middle=[v.number||'[INVOICE NUMBER]'];let base=y,ly=y,my=y;
 for(const t of left)for(const l of wrap(t,370,18)){text(l,M,ly,18);ly+=25;}
 for(const t of middle)for(const l of wrap(t,365,26)){text(l,485,my,26);my+=35;}
 text('INVOICE',W-M,base+8,43,'right');y=Math.max(ly,my)+35;tableHeader();
 for(let i=0;i<v.items.length;i++){
  const item=v.items[i];const desc=[...wrap(item.description||'[PRODUCT DESCRIPTION]',600,20).map(t=>({t,inset:0})),...item.contents.flatMap((t,k)=>wrap(`${k+1}. ${t}`,570,18).map(t=>({t,inset:18})))];
  if(y+Math.min(desc.length*27+24,120)>H-100){page();tableHeader();}
  text(item.quantity,800,y,20,'right');text(money(item.unitPrice),970,y,19,'right');text(money(T.amounts[i]),W-M-12,y,19,'right');
  for(const line of desc){if(y+28>H-90){grid(tableRowTop,H-90);page();tableHeader();}text(line.t,M+12+line.inset,y,line.inset?18:20);y+=27;}y+=18;grid(tableRowTop,y-18);tableRowTop=y-18;
 }
 ensure(360);y=Math.max(y+75,result.length===1?690:y+75);
 const pairs=[['PRODUCT SUBTOTAL',money(T.subtotal)],['DISCOUNT',money(v.discount)],[`TAX (${v.taxPercent}%)`,money(T.tax)],['SHIPPING',money(v.shipping)]];
 for(const [label,val] of pairs){ensure(32);grid(y-23,y+8,630,W-M,[]);text(label,642,y,18);text(val,W-M-10,y,19,'right');y+=31;}
 ensure(95);y+=8;ctx.beginPath();ctx.moveTo(640,y);ctx.lineTo(W-M,y);ctx.stroke();y+=36;grid(y-27,y+13,630,W-M,[]);text(v.chargesConfirmed?'TOTAL DUE':'PROVISIONAL TOTAL',642,y,20);text(money(T.total),W-M-10,y,23,'right');y+=31;
 if(!v.chargesConfirmed){text('Tax and shipping not yet confirmed',640,y,15);y+=24;}
 const accounts=[...(v.payment.accounts||[])];if(v.payment.provider||v.payment.accountNumber)accounts.unshift({provider:v.payment.provider,accountNumber:v.payment.accountNumber});
 const payment=[v.payment.method||'[PAYMENT METHOD]',...(v.payment.accountName?[v.payment.accountName]:[]),...(accounts.length?accounts.flatMap(a=>[a.provider||'[BANK OR PROVIDER]',a.accountNumber||'[ACCOUNT NUMBER]']):['[BANK OR PROVIDER]','[ACCOUNT NUMBER]']),'Due: '+(v.due||'[PAYMENT TERMS]'),'Reference: '+(v.number||'[INVOICE NUMBER]')].join('\n');
 const notes=v.notes||'Review all details before issuing. Complete placeholders and confirm any applicable charges.';const paymentLines=wrap(payment,480,18);const noteLines=wrap(notes,510,18);
 const rowCount=Math.max(paymentLines.length,noteLines.length);const rowHeights=Array.from({length:rowCount},(_,i)=>accounts.some(a=>a.accountNumber&&a.accountNumber===paymentLines[i])?48:25);
 const needed=rowHeights.reduce((a,b)=>a+b,0)+330;
 if(y+needed>H-90&&needed<1200)page();else y=Math.max(y+40,H-needed-90);
 rule(y);y+=55;text('PAYMENT',M,y,45);text('NOTES',640,y,19);y+=42;
 for(let i=0;i<rowCount;i++){const isAccount=accounts.some(a=>a.accountNumber&&a.accountNumber===paymentLines[i]);const rowHeight=rowHeights[i];if(y+rowHeight>H-90){page();text('PAYMENT / NOTES CONTINUED',M,y,22);y+=45;}const baseline=y+(isAccount?10:0);if(paymentLines[i]!==undefined)text(paymentLines[i],M,baseline,isAccount?30:18);if(noteLines[i]!==undefined)text(noteLines[i],640,y,18);y+=rowHeight;}

 y+=35;
 const footer=[v.seller.address||'[SELLER ADDRESS]','Coordinates: '+(v.seller.coordinates||'[COORDINATES]'),[v.seller.phone,v.seller.email].filter(Boolean).join(' | ')];
 ensure(footer.reduce((sum,t)=>sum+wrap(t,W-2*M,16).length*23,0)+45);rule(y);y+=28;
 for(const t of footer)lines(t,M,W-2*M,16,23);
 result.forEach((canvas,i)=>{const q=canvas.getContext('2d');q.font='700 14px Arial';q.textAlign='right';q.fillText(`${i+1} / ${result.length}`,W-M,H-35);});return result;
}
export function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);}
export const basename=v=>(v.number||'ESP32-C3-invoice-draft').replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,100);
export async function exportPNG(v){const pages=invoiceCanvases(v);const scale=Math.min(1,24000/(pages.length*H));const canvas=document.createElement('canvas');canvas.width=Math.round(W*scale);canvas.height=Math.round(pages.length*H*scale);const ctx=canvas.getContext('2d');pages.forEach((p,i)=>ctx.drawImage(p,0,Math.round(i*H*scale),canvas.width,Math.round(H*scale)));const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('Image export failed. Please try PDF or Print.');downloadBlob(blob,basename(v)+'.png');}
export function exportPDF(v){
 const pages=invoiceCanvases(v);const enc=new TextEncoder();const chunks=[];let offset=0;const offsets=[0];
 const fontId=3+pages.length*3;let annotationId=fontId+1;
 const links=pages.map(page=>(page.invoiceText||[]).flatMap(text=>{const url=[INSTALLATION,SHORT_BLOCKLIST].find(url=>text.t.includes(url))||(v.seller.email&&text.t.includes(v.seller.email)?'mailto:'+encodeURIComponent(v.seller.email):null)||(v.seller.coordinates&&text.t.includes(v.seller.coordinates)?coordinateURL(v.seller.coordinates):null);return url?[{...text,url,id:annotationId++}]:[];}));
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
 obj(fontId,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 for(const link of links.flat()){const left=link.x*595.28/W;const bottom=841.89-(link.y+4)*841.89/H;const top=841.89-(link.y-link.size)*841.89/H;obj(link.id,`<< /Type /Annot /Subtype /Link /Rect [${left.toFixed(3)} ${bottom.toFixed(3)} 561.67 ${top.toFixed(3)}] /Border [0 0 0] /A << /S /URI /URI (${link.url}) >> >>`);}
 const xref=offset;add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);for(let i=1;i<offsets.length;i++)add(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
 downloadBlob(new Blob(chunks,{type:'application/pdf'}),basename(v)+'.pdf');
}
