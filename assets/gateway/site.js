(()=>{'use strict';
const page=document.body.className.replace('scene-','');
if(location.hash==='#figure-credits')document.querySelector('#figure-credits')?.setAttribute('open','');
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
})();

// Keep the research index aligned with the section crossing the reading line.
(() => {
  const index = document.querySelector('.contents');
  if (!index) return;
  const links = [...index.querySelectorAll('a[href^="#"]')];
  const topics = links.map(link => document.querySelector(link.hash));
  function highlight() {
    const bottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
    const active = bottom ? topics.length - 1 :
      topics.findLastIndex(topic => topic.getBoundingClientRect().top < innerHeight * 0.28);
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll',highlight,{passive:true});
  window.addEventListener('resize',highlight);
  highlight();
})();
