const $ = s => document.querySelector(s);
const workspace = $('#workspace'), content = $('#tool-content');
$('#year').textContent = new Date().getFullYear();
let activeTool = '';

document.querySelectorAll('[data-tool]').forEach(card => card.addEventListener('click', () => openTool(card.dataset.tool)));
$('#close-tool').addEventListener('click', () => { workspace.hidden = true; activeTool = ''; });

const templates = {
'image-pdf': `<div class="dropzone"><strong>Select images to convert into a PDF</strong><p>Choose JPG, PNG or WebP images. They will be placed in the selected order.</p><input id="files" type="file" accept="image/*" multiple></div><div class="action-row"><button class="action-btn" id="run">Create PDF</button></div><div class="status" id="status" aria-live="polite"></div>`,
'merge': `<div class="dropzone"><strong>Select two or more PDF files</strong><p>PDFs will be merged in the order selected.</p><input id="files" type="file" accept="application/pdf,.pdf" multiple></div><div class="action-row"><button class="action-btn" id="run">Merge PDFs</button></div><div class="status" id="status" aria-live="polite"></div>`,
'split': `<div class="dropzone"><strong>Select a PDF to extract pages</strong><p>Enter the page numbers or range to keep, for example: 1-3,5.</p><input id="files" type="file" accept="application/pdf,.pdf"></div><div class="field"><label for="pages">Pages to extract</label><input id="pages" type="text" placeholder="1-3,5"></div><div class="action-row"><button class="action-btn" id="run">Extract pages</button></div><div class="status" id="status" aria-live="polite"></div>`,
'resize': `<div class="dropzone"><strong>Select an image to resize</strong><p>Output is saved as a PNG image.</p><input id="files" type="file" accept="image/*"></div><div class="field"><label>Width (px) <input id="width" type="number" min="1" placeholder="e.g. 1200"></label><label>Height (px) <input id="height" type="number" min="1" placeholder="e.g. 800"></label></div><div class="action-row"><button class="action-btn" id="run">Resize image</button></div><div class="status" id="status" aria-live="polite"></div>`,
'compress': `<div class="dropzone"><strong>Select an image to compress</strong><p>Choose output quality. Lower quality usually means a smaller file.</p><input id="files" type="file" accept="image/*"></div><div class="field"><label for="quality">Quality (0.1–1.0)</label><input id="quality" type="number" min=".1" max="1" step=".1" value=".7"></div><div class="action-row"><button class="action-btn" id="run">Compress image</button></div><div class="status" id="status" aria-live="polite"></div>`
};
const titles = {'image-pdf':'Images to PDF','merge':'Merge PDF','split':'Split PDF','resize':'Resize Image','compress':'Compress Image'};
function openTool(name) {
  activeTool = name;
  $('#tool-heading').textContent = titles[name];
  content.innerHTML = templates[name];
  workspace.hidden = false;
  workspace.scrollIntoView({behavior:'smooth',block:'start'});
  $('#run').addEventListener('click', () => runTool(name));
}
function say(msg, error=false) { const el=$('#status'); if(el){el.textContent=msg;el.style.color=error?'#bd4545':'#277d60';} }
function download(bytes, filename, type) {
  const blob = new Blob([bytes], {type});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download=filename; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function selected() { return Array.from($('#files').files || []); }
async function runTool(name) {
  const files=selected();
  if(!files.length){say('Please select a file first.',true);return;}
  const btn=$('#run'); btn.disabled=true; say('Processing…');
  try {
    if(name==='image-pdf') {
      const {PDFDocument}=PDFLib, pdf=await PDFDocument.create();
      for(const file of files) {
        const bytes=await file.arrayBuffer();
        let img, dims;
        if(file.type==='image/jpeg') {img=await pdf.embedJpg(bytes);dims=img.scale(1);}
        else if(file.type==='image/png') {img=await pdf.embedPng(bytes);dims=img.scale(1);}
        else {
          const data=await imageToBytes(file,'image/png',1);
          img=await pdf.embedPng(data);dims=img.scale(1);
        }
        const page=pdf.addPage([dims.width,dims.height]);page.drawImage(img,{x:0,y:0,width:dims.width,height:dims.height});
      }
      download(await pdf.save(),'CADPLMHub-images.pdf','application/pdf');say('Done! Your PDF download has started.');
    } else if(name==='merge') {
      if(files.length<2) throw new Error('Please select at least two PDF files.');
      const {PDFDocument}=PDFLib, merged=await PDFDocument.create();
      for(const f of files){const src=await PDFDocument.load(await f.arrayBuffer());const pages=await merged.copyPages(src,src.getPageIndices());pages.forEach(p=>merged.addPage(p));}
      download(await merged.save(),'CADPLMHub-merged.pdf','application/pdf');say('Done! Your merged PDF download has started.');
    } else if(name==='split') {
      const src=await PDFLib.PDFDocument.load(await files[0].arrayBuffer());
      const raw=$('#pages').value.trim(); if(!raw) throw new Error('Enter page numbers or a range, such as 1-3,5.');
      const indexes=new Set();
      raw.split(',').forEach(part=>{const p=part.trim();if(/^\d+-\d+$/.test(p)){let [a,b]=p.split('-').map(Number);if(a>b)[a,b]=[b,a];for(let n=a;n<=b;n++)indexes.add(n-1);}else if(/^\d+$/.test(p))indexes.add(Number(p)-1);else throw new Error('Invalid page format. Use 1-3,5.');});
      const total=src.getPageCount(), arr=[...indexes].sort((a,b)=>a-b);
      if(arr.some(i=>i<0||i>=total)) throw new Error(`Page numbers must be between 1 and ${total}.`);
      const out=await PDFLib.PDFDocument.create();const pages=await out.copyPages(src,arr);pages.forEach(p=>out.addPage(p));
      download(await out.save(),'CADPLMHub-extracted-pages.pdf','application/pdf');say('Done! Your extracted PDF download has started.');
    } else if(name==='resize'||name==='compress') {
      const f=files[0], img=await loadImage(f), canvas=document.createElement('canvas');
      let w=img.naturalWidth,h=img.naturalHeight;
      if(name==='resize'){const nw=Number($('#width').value),nh=Number($('#height').value);if(!nw&&!nh)throw new Error('Enter a target width or height.');if(nw&&nh){w=nw;h=nh;}else if(nw){h=Math.round(img.naturalHeight*nw/img.naturalWidth);w=nw;}else{w=Math.round(img.naturalWidth*nh/img.naturalHeight);h=nh;}}
      canvas.width=w;canvas.height=h;canvas.getContext('2d').drawImage(img,0,0,w,h);
      const quality=name==='compress'?Math.min(1,Math.max(.1,Number($('#quality').value)||.7)):.92;
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
      if(!blob)throw new Error('Could not process this image format.');
      download(await blob.arrayBuffer(),name==='resize'?'CADPLMHub-resized.jpg':'CADPLMHub-compressed.jpg','image/jpeg');
      say(`Done! Original: ${(f.size/1024).toFixed(1)} KB. New file: ${(blob.size/1024).toFixed(1)} KB.`);
    }
  } catch(e) { say(e.message || 'Something went wrong. Please try another file.',true); }
  finally { btn.disabled=false; }
}
function loadImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Could not read this image.'))};img.src=url;});}
async function imageToBytes(file,type,quality){const img=await loadImage(file),c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);const b=await new Promise(r=>c.toBlob(r,type,quality));return b.arrayBuffer();}
