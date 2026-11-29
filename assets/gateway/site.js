(()=>{'use strict';
const page=document.body.className.replace('scene-','');
document.querySelectorAll('nav a[data-page]').forEach(a=>{if(a.dataset.page===page)a.setAttribute('aria-current','page');});
const dialog=document.getElementById('jump-dialog'),open=document.getElementById('open-jump'),search=document.getElementById('jump-search');
const links=[...dialog.querySelectorAll('.command-results a')];
function filter(){let count=0;const q=search.value.trim().toLowerCase();links.forEach(a=>{a.hidden=![a.textContent,a.dataset.keywords||''].join(' ').toLowerCase().includes(q);if(!a.hidden)count++;});dialog.querySelector('.no-results').hidden=count>0;}
function show(){if(dialog.open)return;search.value='';filter();dialog.showModal();search.focus();}
links.forEach(a=>a.addEventListener('click',()=>dialog.close()));
open.hidden=false;open.addEventListener('click',show);document.getElementById('close-jump').addEventListener('click',()=>dialog.close());search.addEventListener('input',filter);
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('keydown',e=>{const visible=links.filter(a=>!a.hidden);if(e.key==='Enter'&&e.target===search&&visible.length){e.preventDefault();visible[0].click();}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const index=visible.indexOf(document.activeElement),delta=e.key==='ArrowDown'?1:-1;visible[index<0?(delta===1?0:visible.length-1):(index+delta+visible.length)%visible.length]?.focus();}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.open?dialog.close():show();}else if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,textarea,select,[contenteditable="true"]')){e.preventDefault();show();}});
const demo=document.getElementById('crossover-demo');if(demo){demo.hidden=false;const A='ACGTTGACCTAGGCTAAC',B='TGCACATGGACTCGATGT',slider=document.getElementById('breakpoint');
function sequence(id,text,split,origin){const el=document.getElementById(id);el.replaceChildren();el.setAttribute('aria-label',id.replaceAll('-',' ')+': '+text+(origin==='mix'?'. Bases 1 through '+split+' from parent A; remaining bases from parent B.':''));[...text].forEach((base,i)=>{const span=document.createElement('span');span.className='base'+(origin==='b'||origin==='mix'&&i>=split?' b':'')+(i===split-1?' break':'');span.textContent=base;span.setAttribute('aria-hidden','true');el.append(span);});}
function render(){const n=Number(slider.value);document.getElementById('breakpoint-value').value=n;slider.setAttribute('aria-valuetext','After base '+n);sequence('parent-a',A,n,'a');sequence('parent-b',B,n,'b');sequence('recombinant',A.slice(0,n)+B.slice(n),n,'mix');}
slider.addEventListener('input',render);document.getElementById('reset-crossover').addEventListener('click',()=>{slider.value='9';render();});render();}
})();
