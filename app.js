const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const paths={
 home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',
 star:'M12 2 Q13 11 22 12 Q13 13 12 22 Q11 13 2 12 Q11 11 12 2Z M20 2V6M18 4H22',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 users:'M15 21V19Q15 14 9 14T3 19V21M13 7A4 4 0 1 1 5 7A4 4 0 1 1 13 7M16 4Q22 7 16 11M17 14Q22 15 21 21',
 search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
 settings:'M3 7H8M13 7H21M3 17H13M18 17H21M13 7A2.5 2.5 0 1 1 8 7A2.5 2.5 0 1 1 13 7M18 17A2.5 2.5 0 1 1 13 17A2.5 2.5 0 1 1 18 17',
 arrow:'M4 12H20M14 6L20 12 14 18',right:'M9 6L15 12 9 18',close:'M6 6L18 18M6 18L18 6',
 letter:'M2 5H22V19H2ZM2 6L12 14 22 6',
 file:'M5 2H14L19 7V22H5ZM14 2V8H19M9 12H15M9 16H14',
 lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V17',
 history:'M3 4V10H9M3 10A9 9 0 1 1 4 17M12 7V12L15 14',
 calendar:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const pages={home:['home','Главная'],daily:['star','Ежедневное'],archive:['book','Архив'],subjects:['users','Досье']}
$('nav').innerHTML=Object.entries(pages).map(([k,[i,n]])=>`<a href="#${k}">${icon(i)}${n}</a>`).join('')
const tool=(i,n)=>`<button data-act="${i}" aria-label="${n}" title="${n}">${icon(i)}</button>`
$('#actions').innerHTML=tool('search','Поиск')+tool('settings','Настройки')
const storage='oracle.public.v1'
let state={},local=true
try{state=JSON.parse(localStorage.getItem(storage))||{}}catch{local=false}
state.days??={}
state.read??=[]
function save(){try{localStorage.setItem(storage,JSON.stringify(state))}catch{local=false}}
const dateKey=()=>new Date(Date.now()+10800000).toISOString().slice(0,10)
const dateLabel=d=>new Date(d+'T00:00Z').toLocaleDateString('ru',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
let today,msg,sign
function rotate(){
 today=dateKey()
 const index=Math.floor(Date.parse(today)/86400000)-20800
 const pick=(key,offset)=>data[key].find(x=>x.id===state.days[today]?.[key])||data[key][((index+offset)%data[key].length+data[key].length)%data[key].length]
 msg=pick('messages',0);sign=pick('signs',1)
 state.days[today]={...state.days[today],messages:msg.id,signs:sign.id};save()
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const title=s=>s[0]+s.slice(1).toLowerCase()
const link=(k,s)=>`<a class="more" href="#${k}">${s} ${icon('arrow')}</a>`
const button=(act,s,i='arrow')=>`<button class="pill" data-act="${act}">${s} ${icon(i)}</button>`
const label=(i,s)=>`<div class="label">${icon(i)} ${s}</div>`
const stars=Array.from({length:64},(_,i)=>`<span style="left:${(i*37)%99}%;top:${(i*i*31+17*i)%97}%;font-size:${i%6?9:25}px">${i%3?'·':'✦'}</span>`).join('')
const sky=`<div class="sky" aria-hidden="true">${stars}<div class="planet"><i></i><i></i><b>✦</b><em>✧</em><u>✦</u></div><div class="clouds"></div></div>`
function card(s){
 return s.card?`<img class="tarot" src="${s.card}" alt="${s.titleRu}">`:`<div class="tarot" aria-hidden="true"><div>✧<strong>✦</strong>☾</div></div>`
}
function signBlock(s,d=today){
 if(!state.days[d].revealed)return `<button class="panel sign sealed" data-act="reveal" data-day="${d}">${card({})}<div>${label('star','Знак дня')}<h2>Карта дня</h2><span class="pill">Перевернуть карту ${icon('arrow')}</span></div></button>`
 return `<section class="panel sign">${card(s)}<div>${label('star','Знак дня')}<h2>${s.titleRu}</h2><small>${s.title}</small><p>${s.message}</p>${button(s.id,'Открыть знак')}</div></section>`}
function rows(items){
 return items.map(x=>`<button class="row" data-act="${x.id}" ${x.content?'':'disabled'}><span class="tile">${icon(x.content?'file':'lock')}</span><span><small>${x.id}${state.read.includes(x.id)?' · Прочитано':''}</small>${title(x.title)}</span>${x.content?icon('right'):'<small>Закрыто</small>'}</button>`).join('')
}
function home(){return `<div class="heading"><div><h1>Сегодня взор ORACLE упал на...</h1><div class="notice">Каждый день приносит новое откровение в 00:00 по мск.</div></div><span>${icon('calendar')}${dateLabel(today)}</span></div>
<section class="hero">${sky}<div class="copy">${label('letter','Послание дня')}<h2>${msg.text}</h2>${button('history','История посланий','history')}</div></section>
<div class="grid">${signBlock(sign)}<section class="panel recent"><div class="heading"><h2>Из архива</h2>${link('archive','Все записи')}</div>${rows(data.archive.filter(x=>x.content).slice(0,3))}</section></div>`}
let magic=false
function portrait(x,form=magic){
 const src=form?x.magic:x.portrait
 return src?`<img class="avatar" alt="${x.name}" src="${src}">`:`<span class="avatar initial" style="--c:${x.color}">${magic?'✧':x.name[0]}</span>`
}
const subjects=items=>items.map(x=>`<button class="person panel" data-act="${x.id}"><span class="faces" aria-hidden="true">${portrait(x,false)}${portrait(x,true)}</span><span><small>${x.id}</small>${x.name}</span>${icon('right')}</button>`).join('')
function daily(){
 return `<h1>Ежедневное</h1><p>История посещённых дней · Обновление в 00:00 по МСК</p>`+Object.keys(state.days).sort().reverse().map(d=>{
 const day=state.days[d],m=data.messages.find(x=>x.id===day.messages),s=data.signs.find(x=>x.id===day.signs)
 return `<div class="grid"><section class="panel">${label('calendar',dateLabel(d))}<h2>${m?.text||'—'}</h2><small>${day.messages}</small></section>${s?signBlock(s,d):''}</div>`
 }).join('')
}
const input='<label class="input">'+icon('search')+'<input type="search" aria-label="Поиск" placeholder="Поиск по названию, тексту или ID"></label>'
const matches=(x,q)=>[x.title,x.content,x.id,x.name].some(v=>v?.toLowerCase().includes(q))
function results(field,global=false){
 const q=field.value.trim().toLowerCase()
 const items=data.archive.filter(x=>matches(x,q)&&(global||filter==='all'||(filter==='open')===!!x.content))
 field.parentElement.nextElementSibling.innerHTML=(rows(items)+(global?subjects(data.subjects.filter(x=>matches(x,q))):''))||'<p>Ничего не найдено</p>'
}
let filter='all'
function render(){
 let page=location.hash.slice(1)
 if(!Object.hasOwn(pages,page))page='home'
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+page?'page':'false'))
 document.title=pages[page][1]+' · ORACLE'
 document.body.classList.toggle('still',!!state.still)
 main.innerHTML=page==='home'?home():page==='daily'?daily():page==='subjects'?`<div class="heading"><h1>Досье</h1>${button('transform',magic?'Вернуть облик':'Трансформация','star')}</div><div class="people ${magic?'magic':''}">`+subjects(data.subjects)+'</div>':
 '<h1>Архив</h1><section class="panel"><div class="filters">'+['Все','Открытые','Закрытые'].map((n,i)=>`<button data-filter="${['all','open','locked'][i]}">${n}</button>`).join('')+'</div>'+input+'<div></div></section>'
 if(page==='archive'){
 const field=$('main input')
 field.oninput=()=>results(field)
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{
 filter=b.dataset.filter
 document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',el===b))
 results(field)
 })
 $('[data-filter="'+filter+'"]').click()
 }
 if(!local)main.insertAdjacentHTML('beforeend','<p>История доступна только до закрытия страницы.</p>')
}
function modal(name,body){
 $("#inside").classList.toggle("magic",magic)
 $('#inside').innerHTML=tool('close','Закрыть')+'<h2 id="modalName">'+name+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('input,button')?.focus()
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-act]')?.dataset.act
 if(!action)return
 if(action==='close')return dialog.close()
 if(action==='history'){location.hash='daily';return}
 if(action==='settings'){return settings()}
if(action==='search'){
 modal('Поиск по архиву и досье',input+'<div></div>')
 const field=$('dialog input')
 field.oninput=()=>results(field,true);field.focus();results(field,true);return
 }
 const a=data.archive.find(x=>x.id===action)
 if(a?.content){
 if(!state.read.includes(a.id)){state.read.push(a.id);save()}
 document.querySelectorAll('[data-act="'+a.id+'"] small').forEach(el=>el.textContent=a.id+' · Прочитано')
 modal(title(a.title),`<small>${a.id} · ${a.recordStatus}</small><p>${a.content}</p>`);return
 }
 const s=data.signs.find(x=>x.id===action)
 if(s){
 modal(s.titleRu,`${card(s)}<small>${s.id} · ${s.title}</small><p>${s.meaning?title(s.meaning):s.imageDescription}</p>${s.meaning?'<p>'+s.message+'</p>':''}`);return
 }
 const x=data.subjects.find(x=>x.id===action)
 if(x)showPerson(x)
})
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const bg=new Audio(), phrase=new Audio(dataURL("transform"))
bg.loop=true
state.music??=.32
state.effects??=.55
let inside=false, musicOn=false, taps=0
paths.music='M9 17V5L21 2V14M9 17A3 3 0 1 1 3 17A3 3 0 1 1 9 17M21 14A3 3 0 1 1 15 14A3 3 0 1 1 21 14'
$('#actions').insertAdjacentHTML('afterbegin',tool('music','Фоновая музыка'))
const audioPath=name=>'audio/'+name+'.mp3'
function volumes(){
 bg.volume=state.music
 phrase.volume=state.effects
 if(bus)bus.gain.setTargetAtTime(state.effects,ctx.currentTime,.01)
 document.querySelectorAll('audio').forEach(el=>el.volume=el.dataset.kind==='theme'?state.music:state.effects)
}
function play(el){
 el.play().catch(err=>{if(err.name!=='AbortError')console.warn(err)})
}
function dataURL(name){return 'data:audio/mpeg;base64,'+data.effects[name]}
const ctx=window.AudioContext?new AudioContext({latencyHint:'interactive'}):null
const bus=ctx?.createGain()
bus?.connect(ctx.destination)
let fx=null, ticket=0
const buffers={}
for(const name of ['click','tab','flip','enter']){
 const bytes=Uint8Array.from(atob(data.effects[name]),c=>c.charCodeAt(0))
 buffers[name]=ctx?.decodeAudioData(bytes.buffer).catch(()=>null)
}
function fadeOut(el,duration){
 clearInterval(el.ramp)
 const from=el.volume,start=performance.now()
 el.ramp=setInterval(()=>{
  const t=Math.min(1,(performance.now()-start)/duration)
  el.volume=from*(1-t)
  if(t===1){clearInterval(el.ramp);el.pause()}
 },10)
}
function stopPhrase(){
 if(!phrase.paused)fadeOut(phrase,110)
}
async function effect(name){
 if(!state.effects)return
 const id=++ticket
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
 if(name==='transform'||name==='revert'){
  if(phrase.dataset.clip!==name){phrase.src=dataURL(name);phrase.dataset.clip=name}
  clearInterval(phrase.ramp)
  phrase.volume=state.effects;phrase.currentTime=0;play(phrase);return
 }
 const buffer=await buffers[name]
 if(id!==ticket)return
 if(!buffer||ctx.state!=='running'){
  fx?.release()
  const el=new Audio(dataURL(name))
  el.volume=state.effects;play(el)
  fx={name,release:()=>fadeOut(el,65)}
  return
 }
 const source=ctx.createBufferSource(), gain=ctx.createGain()
 source.buffer=buffer
 source.connect(gain).connect(bus)
 fx?.release()
 fx={name,release(){
  const t=ctx.currentTime
  gain.gain.setValueAtTime(1,t)
  gain.gain.linearRampToValueAtTime(0,t+.075)
  source.stop(t+.08)
 }}
 const current=fx
 source.onended=()=>{gain.disconnect();if(fx===current)fx=null}
 source.start()
}
function music(){
 const busy=[phrase,...document.querySelectorAll('audio')].some(el=>!el.paused)
 $('[data-act=music]').setAttribute('aria-pressed',musicOn)
 if(!musicOn||busy)return fadeOut(bg,150)
 clearInterval(bg.ramp)
 const from=bg.paused?0:bg.volume,start=performance.now()
 bg.volume=from
 bg.ramp=setInterval(()=>{
  const t=Math.min(1,(performance.now()-start)/350)
  bg.volume=from*(1-t)+state.music*t
  if(t===1)clearInterval(bg.ramp)
 },15)
 if(!bg.src)bg.src=audioPath('oracle')
 play(bg)
}
phrase.onpause=phrase.onended=phrase.onplay=music
function settings(){
 modal('Настройки',`<label class="setting">Уменьшить движение<input id="still" type="checkbox" ${state.still?'checked':''}></label>
 <label class="setting">Фоновая музыка<input id="bg" type="checkbox" ${musicOn?'checked':''}></label>
 <label>Музыка<input type="range" min="0" max="1" step=".01" id="music" value="${state.music}"></label>
 <label>Эффекты и голос<input type="range" min="0" max="1" step=".01" id="effects" value="${state.effects}"></label>
 <details><summary>Портреты в этом браузере</summary><p>Выберите квадратное изображение для каждого облика. Файлы останутся на этом устройстве.</p><div id="pictures"></div><span role="status" id="picStatus"></span></details><p>Обновление дня в 00:00 по МСК. История сохраняется в этом браузере.</p>${button('restart','К экрану входа')}`)
 pictureSettings()
 $('#still').onchange=e=>{state.still=e.target.checked;save();document.body.classList.toggle('still',state.still)}
 $('#bg').onchange=e=>{musicOn=e.target.checked;music()}
 for(const key of ['music','effects'])$('#'+key).oninput=e=>{state[key]=+e.target.value;save();volumes()}
}
function showPerson(x){
 taps=0
 const player=(type,name,file)=>`<label class="player">${name}<audio controls preload="none" data-kind="${type}" src="${audioPath(file)}"></audio></label>`
 modal(x.name,`${portrait(x)}<small>${x.id}</small><p>Символ · ${x.symbol}</p><small>Желание</small>${x.mask?`<button class="mask" data-act="mask">${esc(x.mask)}</button><div role="status" id="reply"></div>`:`<p>${x.wish}</p>`}${player('voice','Приветствие',x.key)}<button class="banner" aria-label="Увеличить иллюстрацию"><img src="banners/${x.key}-${magic?'magic':'normal'}.webp" alt="${x.name} · ${magic?'Волшебный костюм':'Обычный облик'}"></button>${player('theme' ,'Тематическая песня',x.key+'-theme')}`)
 $('.banner').onclick=()=>{
  const view=document.createElement('dialog')
  view.className='fullArt'
  view.setAttribute('aria-label',x.name)
  view.append($('.banner img').cloneNode())
  view.insertAdjacentHTML('beforeend',tool('dismiss','Закрыть иллюстрацию'))
  view.onclick=()=>view.close()
  view.onclose=()=>view.remove()
  document.body.append(view);view.showModal()
 }
 stopPhrase()
 volumes()
 for(const a of dialog.querySelectorAll('audio')){
  a.onplay=()=>{dialog.querySelectorAll('audio').forEach(o=>{if(o!==a)o.pause()});music()}
  a.onpause=a.onended=music
 }
}
dialog.onclose=()=>{dialog.querySelectorAll('audio').forEach(a=>a.pause());music()}
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing&&!e.repeat&&e.target.matches('main input[type=search]')&&e.target.value.trim()){
 results(e.target);effect('enter')
 }
})
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a')
 if(!el)return
 const a=el.dataset.act
 if(['skip','intro','dismiss'].includes(a))return
 if(a==='restart'){location.reload();return}
 if(a==='music'){musicOn=!musicOn;music();return}
 if(a==='mask'&&++taps>=3){
  $('#reply').textContent=data.subjects.find(x=>x.key==='eva').reply
  $('#reply').scrollIntoView({block:'nearest'})
 }
 if(a==='transform'){
  magic=!magic
  effect(magic?'transform':'revert')
  $('.people').classList.toggle('magic',magic)
  el.innerHTML=(magic?'Вернуть облик':'Трансформация')+icon('star')
  el.setAttribute('aria-pressed',magic)
  return
 }
 if(a==='reveal'){
  state.days[el.dataset.day].revealed=true;save()
  const day=state.days[el.dataset.day]
  const s=data.signs.find(r=>r.id===day.signs)
  el.outerHTML=signBlock(s,el.dataset.day)
  const target=main.querySelector('[data-act="'+s.id+'"]')
  target.closest('.sign').classList.add('flipped');target.focus({preventScroll:true})
  effect('flip');return
 }
 effect(el.matches('nav a,[data-filter]')?'tab':'click')
},true)
function enter(){
 inside=true
 $('#gate').remove()
 document.querySelectorAll('body>[inert]').forEach(x=>x.inert=false)
 rotate();render()
}
function opening(){
 const gate=$('#gate')
 if(!gate||gate.querySelector('video'))return
 const portal=gate.querySelector('.portal')
 portal.inert=true
 const stage=document.createElement('div')
 stage.className='cinema'
 stage.innerHTML=`<video aria-label="Опенинг ORACLE" controls playsinline>
 <source src="opening.mp4" type='video/mp4; codecs="avc1.64001f, mp4a.40.2"'>
 <source src="opening.webm" type="video/webm"></video>
 <div role="status"></div>${button('skip','Пропустить')}</div>`
 gate.append(stage)
 const film=stage.querySelector('video'),skip=stage.querySelector('button')
 film.volume=state.music
 film.muted=!musicOn
 function finish(){
  if(!stage.isConnected)return
  film.pause()
  state.introSeen=true;save()
  stage.remove();enter();music()
  $('nav a[aria-current=page]').focus({preventScroll:true})
 }
 skip.onclick=finish
 stage.onkeydown=e=>{if(e.key==='Escape')finish()}
 film.onended=finish
 film.onerror=finish
 skip.focus()
 film.play().catch(()=>{
  stage.querySelector('[role=status]').textContent='Нажмите ▶ для просмотра или пропустите вступление.'
 })
}
function landing(){
 volumes()
 document.body.classList.toggle('still',!!state.still)
 document.querySelectorAll('header,main,footer').forEach(x=>x.inert=true)
 document.body.insertAdjacentHTML('beforeend',`<section id="gate">
 <div class="sky" aria-hidden="true">${stars}<div class="clouds"></div></div>
 <div class="portal"><div class="seal">${$('.brand svg').outerHTML}</div>
 <h1>ORACLE</h1><div class="divider">✦</div>
 ${button('enter','Переступить порог')}
 <label><input id="soundEntry" type="checkbox"> Включить музыку</label>
 ${button('intro','Смотреть опенинг','history')}</div></section>`)
 $('[data-act=enter]').onclick=()=>{musicOn=$('#soundEntry').checked
 if(!state.introSeen&&!state.still&&!matchMedia('(prefers-reduced-motion: reduce)').matches)opening()
 else {enter();music()}
 }
 $('[data-act=intro]').onclick=()=>{musicOn=$('#soundEntry').checked;opening()}
}
window.onhashchange=()=>{if(inside){dialog.close();render();scrollTo(0,0)}}
function refresh(){if(inside&&today!==dateKey()){dialog.close();rotate();render()}}
document.addEventListener('visibilitychange',refresh)
function midnight(){
 const ms=86400000-(Date.now()+10800000)%86400000
 setTimeout(()=>{refresh();midnight()},ms+10)
}
landing();midnight()

// Optional local overrides for artwork that has not shipped yet.
function pictureDB(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('oracle.art',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('pictures')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })
}
function updateArt(x,slot,file){
 if(x[slot]?.startsWith('blob:'))URL.revokeObjectURL(x[slot])
 x[slot]=URL.createObjectURL(file)
 if(inside&&location.hash==='#subjects')render()
}
pictureDB().then(db=>{
 const store=db.transaction('pictures').objectStore('pictures')
 for(const x of data.subjects)for(const slot of ['portrait','magic']){
  const req=store.get(x.key+slot)
  req.onsuccess=()=>{if(req.result)updateArt(x,slot,req.result)}
 }
 db.close()
}).catch(()=>{})
function pictureSettings(){
 const root=$('#pictures'),status=$('#picStatus')
 for(const x of data.subjects){
  const row=document.createElement('div')
  row.innerHTML='<b>'+x.name+'</b>'
  for(const slot of ['portrait','magic']){
   const pick=document.createElement('button')
   const file=document.createElement('input')
   file.type='file';file.accept='image/png,image/jpeg,image/webp'
   pick.textContent=slot==='magic'?'Костюм':'Портрет'
   pick.onclick=()=>file.click()
   file.onchange=async()=>{
    const blob=file.files[0]
    if(!blob)return
    try{
     if(!file.accept.split(',').includes(blob.type))throw Error()
     const img=await createImageBitmap(blob)
     img.close()
     const db=await pictureDB()
     const tx=db.transaction('pictures','readwrite')
     tx.objectStore('pictures').put(blob,x.key+slot)
     tx.oncomplete=()=>{updateArt(x,slot,blob);status.textContent=x.name+' · '+pick.textContent+' ✓'}
     tx.onabort=()=>status.textContent='Не удалось сохранить изображение'
     db.close()
    }catch{status.textContent='Не удалось открыть изображение или сохранить его в браузере'}
   }
   row.append(pick)
  }
  root.append(row)
 }
}
