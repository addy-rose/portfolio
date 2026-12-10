'use strict';
const $=(s,r=document)=>r.querySelector(s);const $$=(s,r=document)=>[...r.querySelectorAll(s)];
let toastTimer;
function toast(message){const el=$('#toast');el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500);}
window.portfolioToast=toast;
$$('[data-year]').forEach(el=>el.textContent=new Date().getFullYear());
let returnFocus;
function openDialog(dialog){returnFocus=document.activeElement;dialog.showModal();document.body.style.overflow='hidden';}
function closeDialog(dialog){dialog.close();}
$$('dialog').forEach(dialog=>{dialog.addEventListener('close',()=>{document.body.style.overflow='';if(dialog.id==='play-dialog')window.modalLasso?.destroy();returnFocus?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(dialog);}});});
$$('[data-close]').forEach(button=>button.addEventListener('click',()=>closeDialog(button.closest('dialog'))));
document.addEventListener('click',e=>{const note=e.target.closest('[data-demo-toast]');if(note)toast(note.dataset.demoToast);});
$$('[data-deck]').forEach(deck=>{const items=JSON.parse($('.deck-data',deck).textContent);let index=0;const img=$('[data-deck-image]',deck);function render(){img.src=items[index][0];img.alt=items[index][1];if(deck.dataset.deck==='reddit'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{opacity:.25,transform:'translateX(8px)'},{opacity:1,transform:'translateX(0)'}],{duration:260,easing:'ease-out'});$('[data-deck-caption]',deck).textContent=items[index][1];$('[data-deck-count]',deck).textContent=`${String(index+1).padStart(2,'0')} / ${String(items.length).padStart(2,'0')}`;}function step(n){index=(index+n+items.length)%items.length;render();}$('[data-deck-prev]',deck).addEventListener('click',()=>step(-1));$('[data-deck-next]',deck).addEventListener('click',()=>step(1));deck.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});});
const stages=[{src:'assets/wireframes/01-lasso-guided.svg',title:'Mid-fi',copy:'The initial structure uses numbered guidance and a single primary action to support photo capture.',tags:['Numbered guidance','One clear action']},{src:'assets/earlier/02-photo-guidance.svg',title:'Earlier design',copy:'The earlier design introduces photo examples, supporting guidance, and the full contribution flow.',tags:['Photo example','More complete flow']},{src:'assets/lasso/02-prepare-for-your-photo.svg',title:'Current design',copy:'The current design refines the hierarchy, progress feedback, photo input, and recovery states.',tags:['Consistent progress','Flexible input','Recovery states']}];
$$('[data-stage]').forEach(button=>button.addEventListener('click',()=>{const box=button.closest('[data-evolution]');const i=Number(button.dataset.stage),s=stages[i];$$('[data-stage]',box).forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});const img=$('[data-evo-image]',box);img.src=s.src;img.alt=s.title;const link=$('.evo-image',box);$('[data-evo-number]',box).textContent=String(i+1).padStart(2,'0');$('[data-evo-title]',box).textContent=s.title;$('[data-evo-copy]',box).textContent=s.copy;}));
let sampleVote=0;$$('[data-sample-vote]').forEach(button=>button.addEventListener('click',()=>{const n=Number(button.dataset.sampleVote);sampleVote=sampleVote===n?0:n;$('[data-vote-count]').textContent=24+sampleVote;$$('[data-sample-vote]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.sampleVote)===sampleVote)));const pop=$('.vote-pop');pop.textContent=sampleVote>0?'+1':sampleVote<0?'−1':'0';pop.classList.remove('pop');void pop.offsetWidth;pop.classList.add('pop');}));

// Group the Reddit design materials in one accessible collection.
document.querySelectorAll('[data-collection-tab]').forEach(button=>{function selectTab(){const root=button.closest('.design-collection');root.querySelectorAll('[data-collection-tab]').forEach(tab=>{const selected=tab===button;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});root.querySelectorAll('[data-collection-panel]').forEach(panel=>panel.hidden=panel.dataset.collectionPanel!==button.dataset.collectionTab);}button.addEventListener('click',selectTab);button.addEventListener('keydown',event=>{const tabs=[...button.parentElement.querySelectorAll('[data-collection-tab]')];let index=tabs.indexOf(button);if(event.key==='ArrowRight')index=(index+1)%tabs.length;else if(event.key==='ArrowLeft')index=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')index=0;else if(event.key==='End')index=tabs.length-1;else return;event.preventDefault();tabs[index].click();tabs[index].focus();});});

// Visual process studies: source images, compositions, and palette details.
document.querySelectorAll('[data-poster-index]').forEach(button=>button.addEventListener('click',()=>{const root=button.closest('[data-poster-study]');const items=JSON.parse(root.querySelector('[data-poster-data]').textContent);const item=items[Number(button.dataset.posterIndex)];root.querySelectorAll('[data-poster-index]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const source=root.querySelector('[data-poster-source]');source.src=item.source;source.alt='Selected source imagery for '+item.title;const result=root.querySelector('[data-poster-result]');result.src=item.src;result.alt=item.title+' poster concept';root.querySelector('[data-poster-caption]').textContent=item.title;const sourceButton=root.querySelector('[data-source-zoom]');sourceButton.dataset.zoom=item.source;sourceButton.dataset.caption='Selected source imagery: '+item.title;sourceButton.setAttribute('aria-label','Enlarge source imagery: '+item.title);const resultButton=root.querySelector('[data-poster-zoom]');resultButton.dataset.zoom=item.src;resultButton.dataset.caption=item.title+' poster concept';resultButton.setAttribute('aria-label','Enlarge poster: '+item.title);}));
document.querySelectorAll('[data-palette]').forEach(button=>button.addEventListener('click',async()=>{const value=button.dataset.palette;try{await navigator.clipboard.writeText(value);portfolioToast(value+' copied');}catch{portfolioToast('Color: '+value);}}));

// A quiet pointer treatment for fine pointers; native cursors remain on touch and reduced-motion devices.
(()=>{
 const cursor=document.getElementById('portfolio-cursor');
 const enabled=matchMedia('(hover: hover) and (pointer: fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!cursor||!enabled)return;
 document.documentElement.classList.add('has-custom-cursor');
 let frame=0,x=0,y=0;
 document.addEventListener('pointermove',event=>{
  x=event.clientX;y=event.clientY;cursor.classList.add('is-visible');
  if(!frame)frame=requestAnimationFrame(()=>{cursor.style.left=x+'px';cursor.style.top=y+'px';frame=0;});
  const target=event.target;
  const input=target.closest('input,textarea,[contenteditable="true"]');
  const active=target.closest('a,button,[role="button"],[role="radio"],[role="tab"]');
  const image=target.closest('img,svg,figure');
  cursor.classList.toggle('is-active',!!active);cursor.classList.toggle('is-image',!active&&!!image);cursor.classList.toggle('is-text',!!input);
 },{passive:true});
 document.addEventListener('pointerleave',()=>cursor.classList.remove('is-visible'));
 document.addEventListener('keydown',event=>{if(event.key==='Tab')cursor.classList.remove('is-visible');});
 window.addEventListener('blur',()=>cursor.classList.remove('is-visible'));
})();

// Lasso's visual overview is controlled by the visitor rather than an autoplay sequence.
(()=>{
 const image=document.querySelector('[data-journey-screen]');if(!image)return;
 const steps=[
  {src:'assets/lasso/02-prepare-for-your-photo.svg',caption:'Frame one container in even light.',label:'Photo preparation',alt:'Photo preparation with numbered guidance'},
  {src:'assets/lasso/08-choose-material.svg',caption:'Choose a material, with room for “Unknown / other.”',label:'Material selection',alt:'Material choices with an Unknown / other option'},
  {src:'assets/lasso/13-submitted-pet-plastic.svg',caption:'Review the contribution and get a clear confirmation.',label:'Submission feedback',alt:'Photo submitted confirmation with the selected material'}
 ];
 document.querySelectorAll('[data-journey]').forEach(button=>button.addEventListener('click',()=>{
  const i=Number(button.dataset.journey),step=steps[i];
  document.querySelectorAll('[data-journey]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  image.src=step.src;image.alt=step.alt;image.classList.remove('journey-enter');void image.offsetWidth;image.classList.add('journey-enter');
  document.querySelector('[data-journey-caption]').textContent=step.caption;
  document.querySelector('[data-journey-label]').textContent=step.label;
  document.querySelector('[data-journey-number]').textContent=String(i+1).padStart(2,'0');
 }));
})();
