const $=s=>document.querySelector(s),workspace=$('#workspace'),content=$('#tool-content');
$('#year').textContent=new Date().getFullYear();
document.querySelectorAll('[data-tool]').forEach(card=>card.addEventListener('click',()=>openTool(card.dataset.tool)));
$('#close-tool').addEventListener('click',()=>{workspace.hidden=true;content.innerHTML='';});
const templates={
'heic-convert':`<div class="dropzone"><strong>Convert HEIC or HEIF photos</strong><p>Convert an HEIC image to a widely supported JPG or PNG. Animated or multi-image HEIC files use the first image.</p><input id="files" type="file" accept="image/heic,image/heif,.heic,.heif"></div><div class="field"><label for="heic-format">Output</label><select id="heic-format"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select></div><div class="action-row"><button class="action-btn" id="run">Convert image</button></div><div class="status" id="status" aria-live="polite"></div>`,

'word-pdf':`<div class="dropzone"><strong>Select a Word DOCX file</strong><p>Converts editable text to PDF. Original styles, pictures, page layout and complex tables may not be preserved. Legacy .doc is not supported.</p><input id="files" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></div><div class="action-row"><button class="action-btn" id="run">Create PDF</button></div><div class="status" id="status" aria-live="polite"></div>`,
'excel-pdf':`<div class="dropzone"><strong>Select an Excel workbook</strong><p>Converts cell values from each worksheet into PDF tables. Charts, images, print settings and formatting may not be preserved.</p><input id="files" type="file" accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"></div><div class="action-row"><button class="action-btn" id="run">Create PDF</button></div><div class="status" id="status" aria-live="polite"></div>`,

'pdf-word':`<div class="dropzone"><strong>Convert PDF text to Word</strong><p>For selectable-text PDFs. Layout, images and formatting may not be preserved. Scanned PDFs are not supported here.</p><input id="files" type="file" accept="application/pdf,.pdf"></div><div class="action-row"><button class="action-btn" id="run">Create Word file</button></div><div class="status" id="status" aria-live="polite"></div>`,
'pdf-excel':`<div class="dropzone"><strong>Extract PDF text to Excel</strong><p>Simple row extraction only. Complex tables, scanned pages and formatting may not convert accurately.</p><input id="files" type="file" accept="application/pdf,.pdf"></div><div class="action-row"><button class="action-btn" id="run">Create Excel file</button></div><div class="status" id="status" aria-live="polite"></div>`,
'image-word':`<div class="dropzone"><strong>Read an image into Word</strong><p>OCR reads printed English text from JPG, PNG, WebP, HEIC or HEIF. The original image and layout are not retained.</p><input id="files" type="file" accept="image/png,image/jpeg,image/webp"></div><div class="action-row"><button class="action-btn" id="run">Recognize &amp; create Word</button></div><div class="status" id="status" aria-live="polite"></div>`,
'image-excel':`<div class="dropzone"><strong>Read an image into Excel</strong><p>OCR reads printed English text from JPG, PNG, WebP, HEIC or HEIF. Table columns are approximate.</p><input id="files" type="file" accept="image/png,image/jpeg,image/webp"></div><div class="action-row"><button class="action-btn" id="run">Recognize &amp; create Excel</button></div><div class="status" id="status" aria-live="polite"></div>`,
'image-pdf':`<div class="dropzone"><strong>Select images to convert into a PDF</strong><p>Choose JPG, PNG, WebP, HEIC or HEIF images. They will be placed in the selected order.</p><input id="files" type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" multiple></div><div class="action-row"><button class="action-btn" id="run">Create PDF</button></div><div class="status" id="status" aria-live="polite"></div>`,
'merge':`<div class="dropzone"><strong>Select two or more PDF files</strong><p>PDFs will be merged in the order selected.</p><input id="files" type="file" accept="application/pdf,.pdf" multiple></div><div class="action-row"><button class="action-btn" id="run">Merge PDFs</button></div><div class="status" id="status" aria-live="polite"></div>`,
'split':`<div class="dropzone"><strong>Select a PDF to extract pages</strong><p>Enter the page numbers or range to keep, for example: 1-3,5.</p><input id="files" type="file" accept="application/pdf,.pdf"></div><div class="field"><label for="pages">Pages to extract</label><input id="pages" type="text" placeholder="1-3,5"></div><div class="action-row"><button class="action-btn" id="run">Extract pages</button></div><div class="status" id="status" aria-live="polite"></div>`,
'resize':`<div class="dropzone"><strong>Select an image to resize</strong><p>Output is saved as a PNG image.</p><input id="files" type="file" accept="image/*,.heic,.heif"></div><div class="field"><label>Width (px) <input id="width" type="number" min="1" step="1" placeholder="e.g. 1200"></label><label>Height (px) <input id="height" type="number" min="1" step="1" placeholder="e.g. 800"></label></div><div class="action-row"><button class="action-btn" id="run">Resize image</button></div><div class="status" id="status" aria-live="polite"></div>`,
'compress':`<div class="dropzone"><strong>Select an image to compress</strong><p>Choose output quality. Lower quality usually means a smaller file. Output is JPEG.</p><input id="files" type="file" accept="image/*,.heic,.heif"></div><div class="field"><label for="quality">Quality (0.1–1.0)</label><input id="quality" type="number" min=".1" max="1" step=".1" value=".7"></div><div class="action-row"><button class="action-btn" id="run">Compress image</button></div><div class="status" id="status" aria-live="polite"></div>`};
const titles={'image-pdf':'Images to PDF',merge:'Merge PDF',split:'Split PDF',resize:'Resize Image',compress:'Compress Image','pdf-word':'PDF to Word','pdf-excel':'PDF to Excel','image-word':'Image to Word','image-excel':'Image to Excel','word-pdf':'Word to PDF','excel-pdf':'Excel to PDF','heic-convert':'HEIC / HEIF Converter'};
function openTool(name){if(!templates[name])return;$('#tool-heading').textContent=titles[name];content.innerHTML=templates[name];workspace.hidden=false;workspace.scrollIntoView({behavior:'smooth',block:'start'});$('#run').addEventListener('click',()=>runTool(name));}
function say(msg,error=false){const el=$('#status');if(el){el.textContent=msg;el.style.color=error?'#bd4545':'#277d60';}}
function download(bytes,filename,type){const url=URL.createObjectURL(new Blob([bytes],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function selected(){return Array.from($('#files').files||[]);}
async function runTool(name){const files=selected();if(!files.length){say('Please select a file first.',true);return;}const btn=$('#run');btn.disabled=true;say('Processing…');try{
if(['image-pdf','merge','split'].includes(name)&&!window.PDFLib)throw new Error('PDF library was not loaded. Connect to the internet and refresh.');
if(name==='heic-convert'){
 if(!isHeic(files[0]))throw new Error('Please choose a HEIC or HEIF file.');
 const format=$('#heic-format').value;
 const blob=await decodeHeic(files[0],format);
 download(await blob.arrayBuffer(),format==='image/png'?'CADPLMHub-converted.png':'CADPLMHub-converted.jpg',format);
 say(`Done! Converted image downloaded (${(blob.size/1024).toFixed(1)} KB).`);
}
else if(name==='word-pdf'||name==='excel-pdf'){
 if(!window.pdfMake)throw new Error('PDF creation library unavailable. Check your internet connection.');
 let definition;
 if(name==='word-pdf'){
   if(!window.mammoth)throw new Error('Word reader unavailable. Check your internet connection and refresh.');
   if(!window.html2pdf)throw new Error('Word-to-PDF renderer unavailable. Check your internet connection and refresh.');
   if(!/\\.docx$/i.test(files[0].name))throw new Error('Choose a .docx Word file. Legacy .doc files are not supported.');
   say('Reading Word document…');
   const result=await mammoth.convertToHtml(
     {arrayBuffer:await files[0].arrayBuffer()},
     {convertImage:mammoth.images.imgElement(image=>image.read('base64').then(data=>({
       src:'data:'+image.contentType+';base64,'+data
     })))}
   );
   if(!result.value.trim())throw new Error('No readable content found in this Word document.');
   const stage=document.createElement('div');
   stage.className='cadplm-word-pdf';
   stage.innerHTML=result.value;
   Object.assign(stage.style,{
     position:'fixed',left:'-10000px',top:'0',width:'720px',padding:'36px',
     background:'#fff',color:'#111',fontFamily:'Arial,sans-serif',fontSize:'12px',
     lineHeight:'1.45',boxSizing:'border-box'
   });
   stage.querySelectorAll('img').forEach(img=>{
     img.style.maxWidth='100%';img.style.height='auto';
   });
   stage.querySelectorAll('table').forEach(table=>{
     table.style.width='100%';table.style.borderCollapse='collapse';
   });
   stage.querySelectorAll('td,th').forEach(cell=>{
     cell.style.border='1px solid #999';cell.style.padding='5px';
   });
   document.body.appendChild(stage);
   try{
     say('Rendering Word pages…');
     const blob=await html2pdf().set({
       margin:[10,10,12,10],
       image:{type:'jpeg',quality:0.96},
       html2canvas:{scale:1.5,useCORS:true,backgroundColor:'#ffffff',logging:false},
       jsPDF:{unit:'mm',format:'a4',orientation:'portrait'},
       pagebreak:{mode:['css','legacy']}
     }).from(stage).outputPdf('blob');
     download(await blob.arrayBuffer(),'CADPLMHub-word-to-pdf.pdf','application/pdf');
     say('Done! Your PDF download has started. Check page breaks and formatting.');
   }finally{stage.remove();}
   return;
 }else{
   if(!window.XLSX)throw new Error('Excel reader unavailable. Check your internet connection.');
   say('Reading Excel workbook…');
   const workbook=XLSX.read(await files[0].arrayBuffer(),{type:'array',cellDates:true});
   const content=[];
   for(const name of workbook.SheetNames){
     const sheet=workbook.Sheets[name];
     const rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,blankrows:false});
     if(content.length)content.push({text:'',pageBreak:'before'});
     content.push({text:name,style:'sheetTitle',margin:[0,0,0,12]});
     if(!rows.length){content.push({text:'(Empty worksheet)'});continue;}
     const cols=Math.max(1,...rows.map(row=>row.length));
     const body=rows.map(row=>Array.from({length:cols},(_,i)=>String(row[i]??'')));
     content.push({
       table:{headerRows:0,body,widths:Array(cols).fill('*'),dontBreakRows:true},
       layout:'lightHorizontalLines',
       fontSize:Math.max(4,Math.min(8,10-cols/4)),
       margin:[0,0,0,8]
     });
   }
   if(!content.length)throw new Error('No sheets found in this Excel file.');
   definition={pageSize:'A3',pageOrientation:'landscape',pageMargins:[28,34,28,34],content,styles:{sheetTitle:{fontSize:16,bold:true}},defaultStyle:{fontSize:8}};
 }
 say('Creating PDF…');
 const blob=await new Promise((resolve,reject)=>{try{pdfMake.createPdf(definition).getBlob(resolve);}catch(e){reject(e);}});
 download(await blob.arrayBuffer(),name==='word-pdf'?'CADPLMHub-word-to-pdf.pdf':'CADPLMHub-excel-to-pdf.pdf','application/pdf');
 say('Done! Your PDF download has started. Review the formatting in the downloaded file.');
}
else if(['pdf-word','pdf-excel','image-word','image-excel'].includes(name)){
 const toWord=name.endsWith('word'),fromPdf=name.startsWith('pdf-');
 if(toWord&&!window.docx)throw new Error('Word export library unavailable. Check your internet connection.');
 if(!toWord&&!window.XLSX)throw new Error('Excel export library unavailable. Check your internet connection.');
 let pages=[];
 if(fromPdf){
   if(!window.pdfjsLib)throw new Error('PDF reader library unavailable. Check your internet connection.');
   pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
   const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await files[0].arrayBuffer())}).promise;
   try{for(let pg=1;pg<=pdf.numPages;pg++){
     say(`Reading PDF page ${pg} of ${pdf.numPages}…`);
     const page=await pdf.getPage(pg),text=await page.getTextContent(),lines=pdfTextLines(text.items);
     pages.push(lines);
   }}finally{await pdf.destroy();}
 } else {
   if(!window.Tesseract)throw new Error('OCR library unavailable. Check your internet connection.');
   say('Loading English OCR model…');
   const worker=await Tesseract.createWorker('eng');
   try{say('Recognizing text in image…');const goodFile=await normalizeImage(files[0]);const result=await worker.recognize(goodFile);pages=[result.data.text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)];}
   finally{await worker.terminate();}
 }
 if(!pages.some(lines=>lines.some(line=>line.trim())))throw new Error(fromPdf?'No selectable text found. Scanned PDFs need OCR.':'No recognizable text found in this image.');
 if(toWord){
   const children=[];
   pages.forEach((lines,index)=>{if(index)children.push(new docx.Paragraph({text:`Page ${index+1}`,pageBreakBefore:true}));lines.forEach(line=>children.push(new docx.Paragraph({text:line})));});
   const document=new docx.Document({sections:[{children}]});
   const blob=await docx.Packer.toBlob(document);
   download(await blob.arrayBuffer(),fromPdf?'CADPLMHub-pdf-to-word.docx':'CADPLMHub-image-to-word.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document');
 }else{
   const workbook=XLSX.utils.book_new();
   pages.forEach((lines,i)=>{
     const rows=lines.map(line=>line.split(/\t| {2,}|\s+\|\s+/).map(x=>x.trim()).filter(Boolean));
     const sheet=XLSX.utils.aoa_to_sheet(rows.length?rows:[['']]);
     sheet['!cols']=[{wch:45},{wch:24},{wch:24},{wch:24}];
     XLSX.utils.book_append_sheet(workbook,sheet,`Page ${i+1}`.slice(0,31));
   });
   const bytes=XLSX.write(workbook,{bookType:'xlsx',type:'array'});
   download(bytes,fromPdf?'CADPLMHub-pdf-to-excel.xlsx':'CADPLMHub-image-to-excel.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
 }
 say('Done! Download started. Please review extracted text and table columns for accuracy.');
}
else if(name==='image-pdf'){const pdf=await PDFLib.PDFDocument.create();for(const original of files){const file=await normalizeImage(original);const bytes=await file.arrayBuffer();let img;if(file.type==='image/jpeg')img=await pdf.embedJpg(bytes);else if(file.type==='image/png')img=await pdf.embedPng(bytes);else img=await pdf.embedPng(await imageToBytes(file,'image/png',1));const dims=img.scale(1),page=pdf.addPage([dims.width,dims.height]);page.drawImage(img,{x:0,y:0,width:dims.width,height:dims.height});}download(await pdf.save(),'CADPLMHub-images.pdf','application/pdf');say('Done! Your PDF download has started.');}
else if(name==='merge'){if(files.length<2)throw new Error('Please select at least two PDF files.');const merged=await PDFLib.PDFDocument.create();for(const f of files){const src=await PDFLib.PDFDocument.load(await f.arrayBuffer());const pages=await merged.copyPages(src,src.getPageIndices());pages.forEach(p=>merged.addPage(p));}download(await merged.save(),'CADPLMHub-merged.pdf','application/pdf');say('Done! Your merged PDF download has started.');}
else if(name==='split'){const src=await PDFLib.PDFDocument.load(await files[0].arrayBuffer()),raw=$('#pages').value.trim();if(!raw)throw new Error('Enter page numbers or a range, such as 1-3,5.');const total=src.getPageCount(),indexes=new Set();raw.split(',').forEach(part=>{const p=part.trim();if(/^\d+-\d+$/.test(p)){let[a,b]=p.split('-').map(Number);if(a>b)[a,b]=[b,a];if(a<1||b>total)throw new Error(`Page numbers must be between 1 and ${total}.`);for(let n=a;n<=b;n++)indexes.add(n-1);}else if(/^\d+$/.test(p)){const n=Number(p);if(n<1||n>total)throw new Error(`Page numbers must be between 1 and ${total}.`);indexes.add(n-1);}else throw new Error('Invalid page format. Use 1-3,5.');});const arr=[...indexes].sort((a,b)=>a-b),out=await PDFLib.PDFDocument.create(),pages=await out.copyPages(src,arr);pages.forEach(p=>out.addPage(p));download(await out.save(),'CADPLMHub-extracted-pages.pdf','application/pdf');say('Done! Your extracted PDF download has started.');}
else if(name==='resize'||name==='compress'){const f=files[0],normalized=await normalizeImage(f),img=await loadImage(normalized),canvas=document.createElement('canvas');let w=img.naturalWidth,h=img.naturalHeight;if(name==='resize'){const rawW=$('#width').value.trim(),rawH=$('#height').value.trim(),nw=Number(rawW),nh=Number(rawH);if(!rawW&&!rawH)throw new Error('Enter a target width or height.');if((rawW&&(!Number.isSafeInteger(nw)||nw<1))||(rawH&&(!Number.isSafeInteger(nh)||nh<1)))throw new Error('Enter positive whole-number dimensions.');if(rawW&&rawH){w=nw;h=nh;}else if(rawW){w=nw;h=Math.max(1,Math.round(img.naturalHeight*nw/img.naturalWidth));}else{h=nh;w=Math.max(1,Math.round(img.naturalWidth*nh/img.naturalHeight));}}canvas.width=w;canvas.height=h;if(canvas.width!==w||canvas.height!==h)throw new Error('These dimensions are too large for this browser.');const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas is not supported.');if(name==='compress'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);}ctx.drawImage(img,0,0,w,h);const rawQ=name==='compress'?Number($('#quality').value):1;if(name==='compress'&&(!Number.isFinite(rawQ)||rawQ<.1||rawQ>1))throw new Error('Quality must be between 0.1 and 1.0.');const mime=name==='resize'?'image/png':'image/jpeg';const blob=await new Promise(resolve=>canvas.toBlob(resolve,mime,rawQ));if(!blob)throw new Error('Could not process this image.');download(await blob.arrayBuffer(),name==='resize'?'CADPLMHub-resized.png':'CADPLMHub-compressed.jpg',mime);say(`Done! Original: ${(f.size/1024).toFixed(1)} KB. New file: ${(blob.size/1024).toFixed(1)} KB.`);}
}catch(e){say(e.message||'Something went wrong. Please try another file.',true);}finally{btn.disabled=false;}}

function pdfTextLines(items){
 const rows=[];
 for(const it of items){if(typeof it.str!=='string'||!it.str.trim())continue;
   const x=it.transform?.[4]??0,y=it.transform?.[5]??0;
   let row=rows.find(r=>Math.abs(r.y-y)<2.5);
   if(!row){row={y,items:[]};rows.push(row);}
   row.items.push({x,text:it.str});
 }
 rows.sort((a,b)=>b.y-a.y);
 return rows.map(row=>row.items.sort((a,b)=>a.x-b.x).map(it=>it.text).join(' ').replace(/\s+/g,' ').trim()).filter(Boolean);
}
function isHeic(file){return /\.(heic|heif)$/i.test(file.name||'')||/^image\/(heic|heif)(?:-sequence)?$/i.test(file.type||'');}
async function decodeHeic(file,format='image/png'){
 if(!window.heic2any)throw new Error('HEIC decoder did not load. Check your internet connection, disable script-blocking extensions for this site, then refresh.');
 try{
  const converted=await heic2any({blob:file,toType:format,quality:.92});
  const blob=Array.isArray(converted)?converted[0]:converted;
  if(!(blob instanceof Blob)||!blob.size)throw new Error('Empty HEIC conversion result.');
  return blob;
 }catch(e){throw new Error('Could not decode this HEIC/HEIF image: '+(e.message||'unsupported file'));}
}
async function normalizeImage(file){return isHeic(file)?await decodeHeic(file,'image/png'):file;}
function loadImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img);};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Could not read this image.'));};img.src=url;});}
async function imageToBytes(file,type,quality){const img=await loadImage(await normalizeImage(file)),c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);const b=await new Promise(r=>c.toBlob(r,type,quality));if(!b)throw new Error('Could not convert this image.');return b.arrayBuffer();}