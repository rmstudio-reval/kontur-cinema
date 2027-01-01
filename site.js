(()=>{
'use strict';

const $=s=>document.querySelector(s), photo=$('.photo'),rough=$('.rough'),range=$('input');
rough.prepend(photo.querySelector('img').cloneNode(false));rough.firstChild.alt='';
const ctx=$('canvas').getContext('2d');let seed=1234;function rand(){return (seed=seed*16807%2147483647)/2147483647}
for(let i=0;i<6200;i++){ctx.beginPath();ctx.strokeStyle='rgba(235,249,255,'+rand()*.36+')';ctx.lineWidth=rand()*1.25;let a=rand()*6.28;ctx.arc(rand()*1500-50,rand()*700-50,30+rand()*200,a,a+.04+rand()*.41);ctx.stroke()}
function paintRange(){photo.style.setProperty('--x',range.value+'%')}
let contact=null
range.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary)contact={id:e.pointerId,x:e.clientX,y:e.clientY,value:range.value,horizontal:false}
})
range.addEventListener('pointermove',e=>{
 if(contact?.id!==e.pointerId||contact.horizontal)return
 const dx=Math.abs(e.clientX-contact.x),dy=Math.abs(e.clientY-contact.y)
 if(dx>6&&dx>dy){contact.horizontal=true;paintRange()}
})
range.addEventListener('input',()=>{if(!contact||contact.horizontal)paintRange()})
function endRange(e){
 if(contact?.id!==e.pointerId)return
 if(e.type==='pointercancel'||(!contact.horizontal&&Math.abs(e.clientY-contact.y)>8))range.value=contact.value
 contact=null
 paintRange()
}
range.addEventListener('pointercancel',endRange)
range.addEventListener('pointerup',endRange)

// При смене шага второй тап в том же месте может попасть на другую кнопку.
let lastTransition=null
document.addEventListener('click',e=>{
 if(!e.detail)return
 const x=e.clientX,y=e.clientY,time=e.timeStamp
 if(lastTransition && time-lastTransition.time<320 &&
    Math.hypot(x-lastTransition.x,y-lastTransition.y)<22){
  e.preventDefault()
  e.stopImmediatePropagation()
  return
 }
 const navigation=e.target.closest('#start,a[href="#choice"],.pick,[data-channel],#previous,#resume,#dismiss,#close')
 lastTransition=navigation?{time,x,y}:null
},true)

const groups=[...document.querySelectorAll('.options')],dialog=$('dialog');
function refresh(){
const [zone,problem]=groups.map(g=>g.querySelector('[aria-pressed=true]').textContent);
$('#selection').textContent=zone+' · '+problem;$('#selection').hidden=!selectionMade;
const deep=problem==='Глубокая царапина',local=zone==='Одна деталь';
$('.plan').classList.toggle('local',local);
$('#rec').textContent=deep?'Сначала осмотр повреждения':local?'Локальная полировка':'Полировка всего кузова';
$('#advice').textContent=deep?'Проверим глубину царапины. Если задета краска, полировки может быть недостаточно.':problem==='Сетка рисок'?'На пробном участке покажем, какие следы можно убрать.':'Попробуем мягкую полировку и сравним блеск под лампой.';
}
for(const g of groups)for(const b of g.children)b.onclick=()=>{selectionMade=true;for(const t of g.children)t.setAttribute('aria-pressed',String(t===b));refresh();if(!paused) $(".box").animate([{transform:"translateY(5px)",opacity:.8},{transform:"none",opacity:1}],{duration:225})};
const motion=$('#motion'),pref=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;
const intro=$('.intro'),hero=$('.hero'),track=$('#top'),meter=$('.meter'),work=$('.detail img'),signature=$('.signature');
const chapters=[...document.querySelectorAll('section:not(.hero) h2,article')];
let paused,raf=0;
const clamp=x=>Math.min(1,Math.max(0,x));
function paint(){
 raf=0;if(paused)return;
 const h=innerHeight,t=clamp(scrollY/Math.max(1,hero.offsetHeight));
 meter.style.transform='scaleX('+clamp(scrollY/Math.max(1,root.scrollHeight-h))+')';
 if(scrollY>track.offsetHeight)syncPad();if(scrollY<=track.offsetHeight){
 transition()
 }
 for(const el of chapters){
 const y=el.getBoundingClientRect().top;
 if(el.tagName==='ARTICLE')el.style.setProperty('--fill',clamp((h*.94-y)/(h*.44)));
 else el.style.translate='0 '+Math.round(34*(1-clamp((h-y)/(h*.32))))+'px'
 }
 const pos=clamp((h-work.parentElement.getBoundingClientRect().top)/(h+work.parentElement.offsetHeight));
 work.style.transform='scale(1.13) translateY('+(pos*10-5)+'%)';
 signature.style.transform='translateX('+(12*clamp(signature.parentElement.getBoundingClientRect().top/h))+'%)';
}
function queue(){if(!paused&&!raf)raf=requestAnimationFrame(paint)}
const finder=$('#finder'),movie=$('video'),stage=$('.cinema'),pad=$('.pad');
let inView=false;
function syncPad(){
 const active=inView&&!paused&&!document.hidden&&!dialog.open&&!finder.open&&track.getBoundingClientRect().bottom>0;
 if(active&&pad.paused&&!pad.ended)pad.play().catch(()=>{});
 if(!active)pad.pause();
}
document.addEventListener('visibilitychange',syncPad);
function transition(){
 const span=Math.max(1,track.offsetHeight-hero.offsetHeight);
 const u=clamp((scrollY-Math.max(0,hero.offsetHeight-innerHeight))/span);
 const t=clamp((u-.23)/.59),mix=t*t*(3-2*t);
 hero.style.setProperty('--mix',mix);
 hero.style.setProperty('--push',1+.19*u*u);
 hero.style.setProperty('--progress',u*100+'%');
 inView=mix>.01;
 if(!inView&&pad.currentTime>0)pad.currentTime=0;
 syncPad();
}
function drive(){
 if(paused||document.hidden||finder.open||dialog.open||track.getBoundingClientRect().bottom<=0||!movie.paused)return
 movie.muted=true
 movie.play().catch(e=>{
  if(paused||document.hidden||e.name==='AbortError'||!movie.paused)return
  stage.classList.add('failed')
  motion.setAttribute('aria-pressed','false')
  motion.setAttribute('aria-label','Включить видео')
 })
}
function rolling(){
 stage.classList.remove('failed')
 stage.classList.add('lit')
 motion.setAttribute('aria-pressed','true')
 motion.setAttribute('aria-label','Приостановить анимацию')
}
movie.onplaying=rolling
movie.onerror=()=>stage.classList.add('failed')
if(!movie.paused&&movie.readyState>=2)rolling()
function toggle(off){
 const before=track.offsetHeight,old=scrollY
 paused=off;root.classList.toggle('still',paused)
 motion.setAttribute('aria-pressed',String(!paused))
 motion.setAttribute('aria-label',off?'Включить анимацию':'Приостановить анимацию')
 if(paused){
  stage.classList.remove('lit');inView=false;pad.pause();movie.pause();hero.style.setProperty('--mix',0)
  for(const el of [intro,meter,work,signature,...chapters])el.removeAttribute('style')
  document.getAnimations().forEach(a=>a.cancel())
 }else drive()
 if(before!==track.offsetHeight){
  if(old>=before)scrollTo({top:old+track.offsetHeight-before,behavior:'instant'})
  else if(old>0)scrollTo({top:0,behavior:'instant'})
 }
 paint()
}
toggle(pref.matches);pref.onchange=e=>toggle(e.matches)
motion.onclick=()=>toggle(!paused&&!stage.classList.contains('failed'))
addEventListener('pageshow',drive)
addEventListener('pointerdown',()=>{if(stage.classList.contains('failed'))drive()},{passive:true})
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);addEventListener('load',queue);

const areas=['all','part'],defects=['dull','marks','deep'];
let selectionMade=false,opener=null
function selected(){return groups.map(g=>[...g.children].indexOf(g.querySelector('[aria-pressed=true]')))}
function topic(){
 const [a,d]=selected()
 return (selectionMade||opener?.closest('#planChat'))?{zone:areas[a],defect:defects[d]}:{zone:'unknown',defect:'unknown'}
}
function promptText(){
 const {zone,defect}=topic()
 const symptom={dull:'Лак стал тусклым.',marks:'На лаке видна сетка мелких царапин.',deep:'Есть глубокая царапина.'}
 return 'Здравствуйте! '+(zone==='unknown'?'Хочу обсудить полировку кузова.':
  (zone==='part'?'Интересует полировка одной детали. ':'Интересует весь кузов. ')+symptom[defect])+' Когда можно подъехать на осмотр?'
}
function shortcuts(container){
 container.append($('#channelTemplate').content.cloneNode(true))
 for(const b of container.querySelectorAll('button')){
  b.onclick=()=>openChat(b.dataset.channel,b)
 }
}
for(const box of document.querySelectorAll('.channels'))shortcuts(box)
const draft=$('#draft'),copy=$('#copy'),state=$('#state'),resume=$('#resume')
let fromPicker=false,pickerOrigin=null,session=0
function focusPickerOrigin(){
 const target=pickerOrigin?.offsetWidth?pickerOrigin:$('#start')
 target.focus({preventScroll:true})
}
function openChat(channel,trigger){
 if(dialog.open)return
 ++session
 fromPicker=finder.open
 opener=trigger
 const text=promptText()
 if(fromPicker)finder.close()
 resume.hidden=!fromPicker
 const emblem=$('#emblem')
 emblem.replaceChildren(trigger.querySelector('svg').cloneNode(true))
 emblem.dataset.channel=channel
 $('#network').textContent=channel+' · Демо'
 draft.value=text
 draft.removeAttribute('aria-invalid')
 state.textContent=''
 copy.disabled=false
 dialog.showModal();dialog.scrollTop=0
 $('#heading').focus({preventScroll:true})
}
function closeChat(back=false){
 if(!dialog.open)return
 ++session
 dialog.close()
 draft.value='';state.textContent=''
 if(fromPicker){
  if(back){finder.showModal();choosePage(2);return}
  focusPickerOrigin()
 }else opener?.focus({preventScroll:true})
}
$('#close').onclick=()=>closeChat()
resume.onclick=()=>closeChat(true)
dialog.addEventListener('cancel',e=>{e.preventDefault();closeChat()})
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)closeChat()}}
draft.oninput=()=>{state.textContent='';draft.removeAttribute('aria-invalid')}
copy.onclick=async()=>{
 if(!dialog.open||copy.disabled)return
 const value=draft.value.trim(),active=session
 if(!value){state.textContent='Введите текст сообщения.';draft.setAttribute('aria-invalid','true');draft.focus();return}
 copy.disabled=true
 try{
  await navigator.clipboard.writeText(value)
  if(session===active&&draft.value.trim()===value)state.textContent='Текст скопирован. Отправки не было.'
 }catch{
  if(session===active){draft.focus();draft.select();state.textContent='Текст выделен. Выберите «Скопировать» на устройстве.'}
 }finally{if(session===active)copy.disabled=false}
}
refresh()
const menu=$('#menu'),links=$('#links');
function navOpen(on){menu.setAttribute('aria-expanded',String(on));menu.textContent=on?'×':'☰';links.classList.toggle('open',on)}
menu.onclick=()=>navOpen(!links.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){navOpen(false);menu.focus()}});
document.addEventListener('click',e=>{if(!menu.contains(e.target))navOpen(false)});

// Keep the secondary film local and play it only when the process is visible.
const insert=$('.shot video');
const sectionObserver=new IntersectionObserver(events=>{
 for(const {target,isIntersecting} of events)target.classList.toggle('onScreen',isIntersecting);
 playback();
},{threshold:.18});
for(const el of document.querySelectorAll('.steps article,.photo,#contact,.box,#faq'))sectionObserver.observe(el);
function playback(){
 const visible=!document.hidden&&!dialog.open&&!finder.open&&!paused;
 if(visible&&insert.closest('article').classList.contains('onScreen')){
  if(insert.paused&&!insert.ended)insert.play().catch(()=>{});
 }else insert.pause();
 if(!visible||track.getBoundingClientRect().bottom<=0){movie.pause();pad.pause()}else{drive();syncPad()}
}
insert.addEventListener('playing',()=>insert.classList.add('ready'));
insert.addEventListener('error',()=>insert.classList.remove('ready'));
new MutationObserver(playback).observe(root,{attributes:true,attributeFilter:['class']});
new MutationObserver(playback).observe(dialog,{attributes:true,attributeFilter:['open']});
document.addEventListener('visibilitychange',playback);
addEventListener('pageshow',e=>{if(e.persisted){playback();queue()}});
new MutationObserver(playback).observe(finder,{attributes:true,attributeFilter:['open']});
for(const summary of document.querySelectorAll('summary')){
 summary.parentElement.setAttribute('name','visit');
}

// Keep both entry points on the same pair of answers.
const pickBox=$('#picks'), heading=$('#finderTitle'), prev=$('#previous')
let step=0,zonePick=0
function pickEl(tag,txt,parent=pickBox){
 const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e
}
function diagram(local){
 const pic=$('.plan').cloneNode(true)
 pic.classList.toggle('local',local)
 for(const shape of pic.querySelectorAll('[id]')){shape.classList.add(shape.id);shape.removeAttribute('id')}
 return pic
}
function choosePage(n){
 step=n
 pickBox.replaceChildren()
 prev.hidden=n===0
 $('#part').textContent=n===2?'Ваш подбор':'Вопрос '+(n+1)+' из 2'
 finder.dataset.step=n
 heading.textContent=['Где заметен дефект?','Что видно на свету?',''][n]
 if(n<2){
  const hints=n===0?['Несколько участков или вся машина','Например, дверь или капот']:['Блеск стал слабее, отражение мутное','Мелкие круговые следы от моек','Одна или несколько выраженных линий']
  ;[...groups[n].children].forEach((opt,i)=>{
    const b=pickEl('button','')
    b.type='button';b.className='pick'
    if(!n)b.append(diagram(i===1))
    else{const swatch=pickEl('i','',b);swatch.className='swatch finish'+i;swatch.setAttribute('aria-hidden','true')}
    const caption=pickEl('span',opt.textContent,b)
    pickEl('small',hints[i],caption)
    b.onclick=()=>{
     if(n===0){zonePick=i;choosePage(1)}
     else{
      groups[0].children[zonePick].click()
      groups[1].children[i].click()
      choosePage(2)
     }
    }
  })
 }else{
  heading.textContent=$('#rec').textContent
  pickBox.append(diagram(zonePick===1))
  pickEl('p',$('#selection').textContent).className='answer'
  pickEl('p',$('#advice').textContent)
  const box=pickEl('div','')
  box.className='channels'
  shortcuts(box)
  pickEl('p','Учебные чаты · Без отправки').className='note'
 }
 finder.scrollTop=0
 heading.focus({preventScroll:true})
 if(!paused)pickBox.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'})
}
function startPicker(e){
 e.preventDefault()
 navOpen(false)

 if(!finder.open){pickerOrigin=e.currentTarget.closest('nav')&&getComputedStyle(menu).display!=='none'?menu:e.currentTarget;finder.showModal();choosePage(0)}
}
$('#start').onclick=startPicker
for(const link of document.querySelectorAll('a[href="#choice"]'))link.onclick=startPicker
$('#dismiss').onclick=()=>finder.close()
finder.addEventListener('close',()=>{if(!dialog.open&&!finder.open)focusPickerOrigin()})

prev.onclick=()=>choosePage(step-1)
finder.onclick=e=>{if(e.target===finder){const r=finder.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)finder.close()}}

})();
