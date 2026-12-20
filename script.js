const $ = (selector) => document.querySelector(selector);
const menuButton = $('.menu-toggle'), navLinks = $('.nav-links');
menuButton.addEventListener('click', () => { const opened=navLinks.classList.toggle('open'); menuButton.setAttribute('aria-expanded',String(opened)); });
navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{navLinks.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}));
const quotes=["A shared commitment. A stronger global network.","Quality is everyone's responsibility, every day.","Together, we deliver products our customers can trust."];let quoteIndex=0;
function changeQuote(step){quoteIndex=(quoteIndex+step+quotes.length)%quotes.length;$('#quoteNote').textContent=quotes[quoteIndex];}
$('#prevQuote').addEventListener('click',()=>changeQuote(-1));$('#nextQuote').addEventListener('click',()=>changeQuote(1));

const seed={
 team:[['Thilina Pathirathna','Global Quality Director','GLOBAL QUALITY'],['Reynalyn Onofre','QA & QC Manager','TRAX APPAREL · CAMBODIA'],['Roshan Peiris','QC & QA Manager','PT TRAX SUMBIRI · INDONESIA'],['Rebecca Bracamonte','QC & QA Manager','TRAX APPAREL · THAILAND'],['Ana Lisa Labajo','QC & QA Manager','THAILAND · CHAIYAPHUM'],['Liezi Domasing','QC & QA Manager · Puma','ALLIANCE ONE · VIETNAM']].map(([name,role,company],i)=>({id:'tm'+i,name,role,company})),
 process:[['2.1 Visual Inspection','upstream','AQL 1.0 level I','Inspect materials visually.\nIdentify and classify defects.\nRecord the inspection results.'],['Fabric Relaxation','cutting','Before the cutting process','Confirm the lot identity.\nFollow the required relaxation time.\nDocument the results.'],['Heat Transfer Verification','heat','Temperature, pressure & time','Verify machine parameters.\nInspect the transfer result.\nRecord results and follow-up actions.'],['Sewing Quality Check','sewing','Critical operation points','Check workmanship.\nIdentify critical defects.\nReport findings to the line leader.'],['Inline Garment Inspection','inline','In-process production','Use the inspection standard.\nRecord defects and containment actions.\nVerify corrective actions.'],['2.3 Garment Inspection','qms','AQL 1.0 level I','Determine samples according to AQL.\nCheck workmanship and measurements.\nDocument the audit results.']].map(([title,category,area,steps],i)=>({id:'pr'+i,title,category,area,steps})),
 documents:[{id:'dc1',title:'SOP Handling Garment',category:'QMS · SOP',description:'Guidelines for the work area and garment handling.',url:''}],
 news:[],achievements:[{id:'ac1',metric:'97%',title:'Right First Time',caption:'QUALITY TARGET'},{id:'ac2',metric:'Zero',title:'Consumer Complaints',caption:'BUSINESS OBJECTIVE'},{id:'ac3',metric:'100%',title:'Quality Ownership',caption:'OUR CULTURE'}]
};
const storageKey='traxQualityHubContentV2';let data;
try{data=JSON.parse(localStorage.getItem(storageKey))||structuredClone(seed)}catch{data=structuredClone(seed)}
let activeType='team';
function persist(){localStorage.setItem(storageKey,JSON.stringify(data));renderAll();renderAdmin();}
function initials(name=''){return name.trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'Q';}
function safe(value=''){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderAll(){
 $('#teamGrid').innerHTML=data.team.map(x=>`<article class="team-card"><div class="team-avatar">${safe(initials(x.name))}</div><h3>${safe(x.name)}</h3><p>${safe(x.role)}</p><span>${safe(x.company)}</span></article>`).join('')||'<p class="empty-state">No team members have been added yet.</p>';
 $('#processGrid').innerHTML=data.process.map(x=>`<article class="process-card" data-category="${safe(x.category)}"><span class="tag">${safe(x.category.toUpperCase())}</span><h3>${safe(x.title)}</h3><p><b>Inspection area:</b> ${safe(x.area)}</p><details><summary>View inspection steps</summary><ol>${x.steps.split('\n').map(v=>`<li>${safe(v)}</li>`).join('')}</ol></details></article>`).join('');
 $('#documentList').innerHTML=data.documents.map(x=>`<article class="document-card"><div class="doc-icon">FILE</div><div class="doc-info"><span class="tag">${safe(x.category)}</span><h3>${safe(x.title)}</h3><p>${safe(x.description)}</p><small>${safe(x.fileName||'QUALITY CONTROLLED DOCUMENT')}</small></div>${x.url?`<a class="btn btn-blue" href="${safe(x.url)}" target="_blank" rel="noopener">Download ↗</a>`:'<span class="tag">LINK NOT SET</span>'}</article>`).join('')||'<p class="empty-state">No documents have been published yet.</p>';
 $('#newsGrid').innerHTML=data.news.map(x=>`<article class="news-card"><span class="news-date">${safe(x.date||'QUALITY UPDATE')}</span><h3>${safe(x.title)}</h3><p>${safe(x.description)}</p></article>`).join('')||'<p class="empty-state">No news has been published yet.</p>';
 $('#achievementGrid').innerHTML=data.achievements.map(x=>`<article><b>${safe(x.metric)}</b><span>${safe(x.title)}</span><small>${safe(x.caption)}</small></article>`).join('')||'<p class="empty-state">No achievements have been added yet.</p>';
 updateProcesses();
}
const filterButtons=[...document.querySelectorAll('.filter')],searchInput=$('#processSearch'),processCount=$('#processCount'),emptyState=$('#emptyState');let activeFilter='all';
function updateProcesses(){const term=searchInput.value.trim().toLowerCase();let count=0;document.querySelectorAll('.process-card').forEach(card=>{const show=(activeFilter==='all'||card.dataset.category===activeFilter)&&card.textContent.toLowerCase().includes(term);card.hidden=!show;if(show)count++;});processCount.textContent=`${count} process ${count===1?'criterion':'criteria'}`;emptyState.hidden=count!==0;}
filterButtons.forEach(b=>b.addEventListener('click',()=>{filterButtons.forEach(x=>x.classList.remove('active'));b.classList.add('active');activeFilter=b.dataset.filter;updateProcesses();}));searchInput.addEventListener('input',updateProcesses);

// User sign-in and document contribution (front-end prototype)
const userModal=$('#userModal');let signedInUser='';
function openUser(){userModal.classList.add('open');userModal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function closeUser(){userModal.classList.remove('open');userModal.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function renderUserUploads(){const mine=data.documents.filter(x=>x.submittedBy===signedInUser);$('#userUploads').innerHTML=mine.length?mine.map(x=>`<div class="admin-item"><div><strong>${safe(x.title)}</strong><small>${safe(x.category)} · ${safe(x.fileName||'Document')}</small></div><button type="button" class="delete" data-user-delete="${safe(x.id)}">Delete</button></div>`).join(''):'<div class="admin-empty">You have not added any documents yet.</div>';}
$('#adminOpen').addEventListener('click',openUser);$('#userClose').addEventListener('click',closeUser);document.querySelector('[data-close-user]').addEventListener('click',closeUser);document.addEventListener('keydown',e=>{if(e.key==='Escape')closeUser();});
$('#mobileAdminOpen').addEventListener('click',()=>{navLinks.classList.remove('open');menuButton.setAttribute('aria-expanded','false');openUser();});
$('#signInForm').addEventListener('submit',e=>{e.preventDefault();signedInUser=$('#userEmail').value.trim();$('#signedInAs').textContent=signedInUser;$('#signInForm').hidden=true;$('#uploadArea').hidden=false;renderUserUploads();});
$('#signOut').addEventListener('click',()=>{signedInUser='';$('#signInForm').reset();$('#signInForm').hidden=false;$('#uploadArea').hidden=true;});
$('#uploadForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const file=$('#docFile').files[0];
  if(!file)return;
  if(file.size>100*1024*1024){alert('Maximum file size is 100 MB.');return;}
  if(!(/\.(pdf|doc|docx)$/i).test(file.name)){alert('File format must be PDF, DOC, or DOCX.');return;}

  const submitButton=$('#uploadForm button[type="submit"]');
  submitButton.disabled=true;
  submitButton.textContent='Uploading...';

  if(location.protocol==='http:'||location.protocol==='https:'){
    const formData=new FormData();
    formData.append('file',file);
    formData.append('title',$('#docTitle').value.trim());
    formData.append('category',$('#docCategory').value.trim());
    formData.append('description',$('#docDescription').value.trim());
    formData.append('submittedBy',signedInUser);
    const progress=$('#uploadProgress'),progressBar=$('#uploadProgressBar'),progressText=$('#uploadProgressText');
    progress.hidden=false;
    progressBar.style.width='0%';
    progressText.textContent='0%';

    const result=await new Promise(resolve=>{
      const xhr=new XMLHttpRequest();
      xhr.open('POST','documents.php',true);
      xhr.timeout=600000;
      xhr.upload.addEventListener('progress',event=>{
        if(!event.lengthComputable)return;
        const percent=Math.min(100,Math.round((event.loaded/event.total)*100));
        progressBar.style.width=`${percent}%`;
        progressText.textContent=`${percent}% (${(event.loaded/1024/1024).toFixed(1)} MB)`;
        submitButton.textContent=`Uploading ${percent}%`;
      });
      xhr.addEventListener('load',()=>resolve({status:xhr.status,text:xhr.responseText}));
      xhr.addEventListener('error',()=>resolve({status:0,text:'',error:'Connection to the server was lost.'}));
      xhr.addEventListener('timeout',()=>resolve({status:0,text:'',error:'Upload timed out.'}));
      xhr.send(formData);
    });

    try{
      if(result.status!==200||!result.text)throw new Error(result.error||'The document could not be uploaded.');
      const parsed=JSON.parse(result.text);
      if(!parsed.ok)throw new Error(parsed.error||'The document could not be uploaded.');
      progressBar.style.width='100%';
      progressText.textContent='100%';
      await loadServerDocuments();
      $('#uploadForm').reset();
      alert('The document was added successfully.');
    }catch(error){
      alert(error.message||'The document could not be uploaded.');
    }finally{
      submitButton.disabled=false;
      submitButton.textContent='Publish document ↗';
      setTimeout(()=>{progress.hidden=true;progressBar.style.width='0%';progressText.textContent='0%';},1000);
    }
    return;
  }

  if(file.size>2*1024*1024){alert('When opened directly, the maximum file size is 2 MB.');submitButton.disabled=false;submitButton.textContent='Publish document ↗';return;}
  const reader=new FileReader();
  reader.onerror=()=>{alert('The file could not be read.');submitButton.disabled=false;submitButton.textContent='Publish document ↗';};
  reader.onload=()=>{
    data.documents.unshift({id:`userdoc_${Date.now()}`,title:$('#docTitle').value.trim(),category:$('#docCategory').value.trim(),description:$('#docDescription').value.trim(),url:reader.result,fileName:file.name,submittedBy:signedInUser,uploadedAt:new Date().toISOString()});
    try{
      localStorage.setItem(storageKey,JSON.stringify(data));
      persistUserContent();
      $('#uploadForm').reset();
      alert('The document was added in this browser.');
    }catch(error){
      alert('Browser storage is full. Delete older documents or open the site at http://localhost/trax_quality_hub/');
      data.documents.shift();
    }finally{
      submitButton.disabled=false;
      submitButton.textContent='Publish document ↗';
    }
  };
  reader.readAsDataURL(file);
});
function persistUserContent(){try{localStorage.setItem(storageKey,JSON.stringify(data));}catch(error){alert('Browser storage is full.');}renderAll();renderUserUploads();}
async function loadServerDocuments(){
  if(location.protocol!=='http:'&&location.protocol!=='https:')return;
  try{
    const response=await fetch('documents.php');
    if(!response.ok)return;
    const serverDocuments=await response.json();
    const localDocuments=data.documents.filter(x=>!String(x.url||'').startsWith('uploads/'));
    data.documents=[...serverDocuments,...localDocuments];
    renderAll();
  }catch(error){
    console.warn('Server documents could not be loaded.',error);
  }
}
$('#userUploads').addEventListener('click',async e=>{
  const b=e.target.closest('[data-user-delete]');
  if(!b)return;
  const item=data.documents.find(x=>x.id===b.dataset.userDelete);
  if(!item||item.submittedBy!==signedInUser||!confirm(`Delete document "${item.title}"?`))return;
  if(location.protocol==='http:'||location.protocol==='https:'){
    if(String(item.url||'').startsWith('uploads/')){
      try{
        const response=await fetch(`documents.php?id=${encodeURIComponent(item.id)}`,{method:'DELETE'});
        if(!response.ok)throw new Error('The document could not be deleted.');
      }catch(error){alert(error.message);return;}
    }
  }
  data.documents=data.documents.filter(x=>x.id!==item.id);
  persistUserContent();
  await loadServerDocuments();
});
renderAll();
loadServerDocuments();
