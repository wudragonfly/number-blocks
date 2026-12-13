const grades=['Kinder',1,2,3,4,5],colors=['#75eede','#ffc65c','#ff95bf','#ac9aff','#89ceff','#bef582']
let data={},g,i,step,q,won,audio,deck,skill,seen
try{data=JSON.parse(localStorage.blockGalaxy||'{}')}catch{}
g=data.grade||0
function save(){
 data.grade=g
 try{localStorage.blockGalaxy=JSON.stringify(data)}catch{}
 score.textContent='⭐ '+Object.keys(data).filter(key=>key.includes('-')).reduce((s,key)=>s+data[key],0)
}
function mute(){data.quiet=!data.quiet;save();sound.textContent=data.quiet?'🔇':'🔊'}
function ping(freq){
 if(data.quiet||!window.AudioContext)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),v=audio.createGain()
 o.frequency.value=freq
 v.gain.setValueAtTime(.12,audio.currentTime)
 v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.35)
 o.connect(v).connect(audio.destination);o.start();o.stop(audio.currentTime+.36)
}
const key=j=>g+'-'+j
function home(grade=g){
 if(typeof stopLesson==="function")stopLesson()
 g=grade;save()
 const list=missions(g),next=list.findIndex((_,j)=>!data[key(j)])
 app.innerHTML=`<div class=hero>${art.innerHTML}<small>MATH ADVENTURE • K–5</small><h1>Block Galaxy</h1><button class=gold onclick="start(${next<0?0:next})">▶ &nbsp; ${next<0?'Play again':next?'Keep going':'Start learning'}</button></div>
 <nav>${grades.map((v,j)=>`<button class="${j===g?'active':''}" onclick="home(${j})">${j?'Grade '+v:v}</button>`).join('')}</nav>
 <div class=row><h2>${g?'Grade '+g:'Kindergarten'} missions</h2><small>${list.filter((_,j)=>data[key(j)]).length} / ${list.length} complete</small></div>
 <div class=grid>${list.map(({icon,name},j)=>`<button class=card onclick="start(${j})"><span class=stars>${'★'.repeat(data[key(j)]||0)+'☆'.repeat(3-(data[key(j)]||0))}</span><span class=icon style="--c:${colors[j%6]}">${icon}</span>${name}<br><small>▶ Learn &amp; practice</small></button>`).join('')}</div>`
}
function shuffle(a){
 for(let j=a.length-1;j>0;j--){let r=rand(j+1)-1;[a[j],a[r]]=[a[r],a[j]]}
 return a
}
function choices([prompt,answer,hint,options]){
 if(options)return shuffle([...new Set(options.map(String))])
 const values=new Set([String(answer)])
 const scale=Number.isInteger(answer)?1:0.01
 for(const diff of shuffle([-2,-1,1,2,3,10,-10])){
 const value=+(answer+scale*diff).toFixed(2)
 if(value>=0)values.add(String(value))
 if(values.size===(g?4:3))break
 }
 return shuffle([...values])
}
const back='<button onclick="home()">‹ Missions</button>'
function practice(j){
 stopLesson()
 i=j;step=0;won=3;deck=[];seen=new Set();ping(550);round();window.scrollTo(0,0)
}
function round(){
 const {name,tasks,lessons}=missions(g)[i]
 if(!deck.length)deck=tasks.map((_,j)=>j).reverse()
 skill=deck.pop()
 q=tasks[skill]
 const [title,model,why]=lessons[skill].split('|')
 const fresh=!seen.has(skill)
 seen.add(skill)
 app.innerHTML=back+` <button id=review onclick="showModel(true)">▶ Example</button>
 <article class="panel worked" id=exampleBox>
 <small>${name} · WORKED EXAMPLE</small>
 <h2>${title}</h2>
 <div class=model>${model.split(/( → | = )/).map((part,index)=>`<span style="animation-delay:${index*.26}s">${part}</span>`).join('')}</div>
 <p id=reason>${why}</p>
 <button onclick="read(reason.textContent)">🔊 Listen</button>
 <button class=gold onclick="showModel(false)">Your turn →</button>
 </article>
 <div class=panel id=exercise><small>${title} · ${step+1} of 5</small><progress value="${step}" max=5></progress><h2 id=question></h2><div class="grid answers">${choices(q).map(v=>`<button onclick="answer(this)">${v}</button>`).join('')}</div><p id=tip aria-live=polite></p><button onclick="tip.textContent=q[2]">💡 Hint</button> <button onclick="read()">🔊 Listen</button> <button hidden class=gold id=forward onclick="advance()">Next →</button></div>`
 question.textContent=q[0]
 showModel(fresh)
}
function showModel(open){
 stopLesson()
 exampleBox.hidden=!open
 review.hidden=open
 exercise.hidden=open
 window.scrollTo(0,0)
}
function read(text=q[0]){
 if(!window.speechSynthesis)return
 speechSynthesis.cancel()
 const msg=new SpeechSynthesisUtterance(text.replaceAll('×',' times ').replaceAll('÷',' divided by ').replaceAll('−',' minus '))
 msg.lang='en-US';speechSynthesis.speak(msg)
}
function answer(btn){
 if(btn.textContent!==String(q[1])){
 if(!document.querySelector('.answers :disabled'))won=Math.max(1,won-1)
 btn.disabled=true;tip.textContent='Try again! '+q[2];ping(210);return
 }
 btn.className='yes';document.querySelectorAll('.answers button').forEach(b=>b.disabled=true)
 tip.textContent=pick(['Nice work! 🌟','Stellar! 🚀','You got it! 🎉'])
 forward.hidden=false;forward.focus();ping(620+step*90)
}
const crew=Array.from('🐸🐳🦊🐼🦄🐙🐲🐯🐝🐢🐧🐥🦋🐬🐨🐰🐵🦁🐱🐶🐹🦉🦕🦖🐠🐣🦭🐦🦜🐞🦔🦦🐿🦩🐡🦥🦝🦎🐌🐮🐷🐴🐋🦀🐟🐐🐊🦇')
function advance(){
 stopLesson()
 if(++step<5)return round()
 data[key(i)]=Math.max(won,data[key(i)]||0);save()
 app.innerHTML=back+`<div class=panel><h1>${'⭐'.repeat(won)}</h1><h2>Mission complete!</h2><h1 class=float>${crew[g*8+i]}</h1><p>Crew member collected!</p><button class=gold onclick="start(${(i+1)%missions(g).length})">Next mission →</button> <button onclick="practice(${i})">Replay</button></div>`
}
function album(){
 stopLesson()
 app.innerHTML=back+'<h2 style="margin-top:30px">Your space crew</h2><p>Finish a mission to collect a friend.</p>'+grades.map((v,j)=>`<p>${j?'Grade '+j:v}</p>${missions(j).map((m,t)=>`<button title="${m.name}" onclick="g=${j};start(${t})">${data[j+'-'+t]?crew[j*8+t]:'🔒'}</button>`).join('')}`).join('')
}
sound.textContent=data.quiet?'🔇':'🔊'
home()
