// Each row follows the mission order in math.js.
const topics=[
 'count more add teen polygon bars tens',
 'add place clock bars share swap',
 'place trade array coins ruler area skip',
 'array round fraction area mass scaled plot missing',
 'place factors fractionSum decimal feet angle plot equivalent',
 'order longDivision decimalSum product volume point plot half'
].map(row=>row.split(' '))
let timer,stage,amount,topic
function stopLesson(){
 clearTimeout(timer)
 window.speechSynthesis?.cancel()
}
function start(j){
 i=j; topic=topics[g][i]; amount=topic==='share'?1:3
 app.innerHTML=back+`<button style="float:right" class=gold onclick="practice(i)">Examples →</button>
 <article class=lesson><small>${g?'GRADE '+g:'KINDERGARTEN'} · ANIMATED LESSON</small>
 <h2>${missions(g)[i].name}</h2>
 <div class=skills>${missions(g)[i].lessons.map(line=>line.split('|')[0]).join(' • ')}</div>
 <div id=scene></div><p id=caption aria-live=polite></p>
 <div class=row><button id=prev onclick="show(stage-1)">‹ Back</button>
 <button id=play onclick="toggleLesson()"></button>
 <button id=nextStep class=gold onclick="stage===2?practice(i):show(stage+1)"></button>
 <button onclick="narrate()" aria-label="Read aloud">🔊</button></div>
 <label class=row><span id=variable></span><input type=range min=1 max="${topic==='share'?4:5}" value="${amount}" oninput="amount=+this.value;show(2)"><output id=valueLabel></output></label>
 <small>Move the slider to experiment. Replay to see each step.</small></article>`
 window.scrollTo(0,0);show(0,true)
}
function narrate(){
 if(timer)toggleLesson()
 if(window.speechSynthesis){
 speechSynthesis.cancel()
 const voice=new SpeechSynthesisUtterance(caption.textContent)
 voice.lang='en-US';voice.rate=.86;speechSynthesis.speak(voice)
 }
}
function toggleLesson(){
 if(timer){clearTimeout(timer);timer=null;play.textContent='▶ Play'}
 else show(stage===2?0:stage,true)
}
function show(step,auto=false){
 stopLesson();stage=step
 const [drawing,title,words,label]=illustrate(topic,amount,stage,g)
 scene.innerHTML=`<svg viewBox="0 0 600 300" role="img" aria-label="${title}">
 <defs><linearGradient id="shine" x2="0" y2="1"><stop stop-color="white" stop-opacity=".36"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient></defs>
 ${repeat(55,h=>`<circle cx="${h*137%600}" cy="${h*h*73%300}" r="${h%3*.6+.5}" fill="#ffffff55"/>`)}
 ${drawing}${labelAt(300,276,title,'#ffdf73',31)}</svg>`
 caption.textContent=words[step];variable.textContent=label;valueLabel.textContent=topic==='polygon'?amount+2:topic==='angle'?amount*15+'°':amount
 prev.disabled=!stage;nextStep.textContent=stage===2?'Examples →':'Next ›'
 timer=auto&&stage<2?setTimeout(()=>show(stage+1,true),5200):null
 play.textContent=timer?'Ⅱ Pause':stage===2?'↻ Replay':'▶ Play'
}
const mint='#55ead5',pink='#ff82af',gold='#ffcc54'
const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
const labelAt=(x,y,t,c='white',size=24)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}">${t}</text>`
const pathLine=(d,c=mint,w=5)=>`<path class="trace" pathLength="1" d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
function tile(x,y,w,c,j=0,face=false){
 return `<g transform="translate(${x} ${y}) scale(${w/40})"><g class="arrive" style="animation-delay:${j*.105}s">
 <rect width="38" height="40" rx="8" fill="${c}"/><rect width="38" height="40" rx="8" opacity=".23"/>
 <rect width="38" height="35" rx="8" fill="${c}"/><rect x="3" y="2" width="32" height="17" rx="6" fill="url(#shine)"/>
 ${face?'<g fill="#212049"><circle cx="11" cy="15" r="3"/><circle cx="27" cy="15" r="3"/><path d="M13 22Q19 31 25 22Z"/></g>':''}</g></g>`
}
function illustrate(t,n,s,grade){
 let art='',titles,words,label='Blocks'
 const row=(count,y,c,x=300-count*23)=>repeat(count,j=>tile(x+j*46,y,44,c,j,true))
 const grid=(r,b,x,y,w,c)=>repeat(r*b,j=>tile(x+j%b*w,y+Math.floor(j/b)*w,w,typeof c==='function'?c(j):c,Math.floor(j/b)))
 function lesson(l,a,b,c,...lines){label=l;titles=[a,b,c];words=lines}
 if(t==='scaled'){
 art=repeat(s?n:1,j=>{
 const x=300+90*(j-((s?n:1)-1)/2)
 return labelAt(x,99,'★',gold,62)+(s?grid(1,4,x-40,125,20,mint)+labelAt(x,194,4*(j+1)):'')
 })
 lesson('Stars','★ = 4 votes',n+' stars',n+' × 4 = '+4*n+' votes',
 'Read the key first. Each star stands for four votes.',
 'Four blocks appear under each star. Count by fours.',
 'Multiply the number of stars by the votes each star represents.')
 }else if(t==='decimalSum'){
 const filled=20+n
 art=grid(10,10,200,18,21,j=>j<20?mint:s&&j<filled?pink:'#494274')
 lesson('Pink hundredths','0.20','0.20 + 0.0'+n,'0.20 + 0.0'+n+' = 0.'+filled,
 'The grid is one whole. Two green rows cover twenty hundredths.',
 'Add the pink hundredths. Each small square is worth 0.01.',
 'Add the counts of green and pink squares. Keep the unit in hundredths.')
 }else if(t==='longDivision'){
 art=repeat(s===0?1:2,r=>grid(1,r===0?10:n,70,42+r*95,44,r===0?mint:pink)+
 labelAt(290,116+r*95,(r===0?10:n)+' groups of 12'))
 lesson('Extra groups',(120+12*n)+' ÷ 12',120+12*n+' − 120 = '+12*n,'10 + '+n+' = '+(10+n),
 'Each block stands for twelve. Take out ten groups of twelve first.',
 'Count the pink groups that fit in the remainder.',
 'Add both group counts. Check by multiplying your answer by twelve.')
 }else if(t==='fractionSum'){
 art=grid(1,8,112,94,47,j=>j<2?mint:s&&j<2+n?pink:'#494274')
 lesson('Pink eighths','2/8','2/8 + '+n+'/8','2/8 + '+n+'/8 = '+(2+n)+'/8',
 'The bar is split into eight equal parts. Two are green.',
 'Count the pink eighths that join the green ones.',
 'The pieces are still eighths. Only the count on top changes.')
 }else if(['count','more','add','swap','bars','trade'].includes(t)){
 const a=t==='trade'?9:t==='more'?2:4,total=a+n
 if(t==='count'){
 const count=s===0?1:s===1?n:n
 art=row(count,110,gold)+repeat(count,j=>labelAt(300-count*23+j*46+22,193,j+1))
 lesson('Stars','1','Count along',String(n),'Start with one golden buddy.','Say one number for each buddy, from left to right.',`The last number tells how many. There ${n===1?'is 1 buddy':'are '+n+' buddies'}!`)
 }else if(t==='trade'){
 art=grid(1,9,100,70,40,mint)+(s?tile(460,70,40,pink,0):'')+(s?grid(1,n-1,100,150,40,pink):'')
 if(s===2)art+=pathLine('M95 63H505V116H95Z',gold)+labelAt(300,47,'1 ten')
 lesson('New ones','9 ones','9 + '+n,'10 + '+(n-1)+' = '+total,'Nine ones are waiting for a tenth.',`Add ${n}. Fill the empty spot in the top row first.`,`Bundle ten ones into one ten. There are ${n-1} loose ones left.`)
 }else{
 const swap=t==='swap'&&s===2,align=t==='bars'||t==='more'
 art=row(swap?n:a,65,swap?pink:mint,align?174:undefined)+(s?row(swap?a:n,150,swap?mint:pink,align?174:undefined):'')
 if(align)art+=labelAt(107,96,'Pip')+(s?labelAt(107,182,'Zig'):'')
 if(t==='more')lesson('Zig’s blocks','Pip has 2','Match pairs',n===2?'Equal!':(n>2?'Zig':'Pip')+' has more','Line up two blocks.','Pair each pink block with the green one above it.',n===2?'Every block has a partner. The groups are equal.':'The row with leftover blocks has more.')
 else lesson('Pink blocks',String(a),a+' + '+n,(swap?n+' + '+a:a+' + '+n)+' = '+total,`Start with ${a} green blocks.`,`Now add ${n} pink. Count on from ${a}.`,swap?'Switch the rows. The total stays the same!':`Count both rows together. There are ${total} blocks in all.`)
 }
 }else if(['teen','tens','place','skip','feet','coins','mass'].includes(t)){
 const unit=({skip:5,feet:12,coins:10,mass:2,place:10**grade})[t]||10
 const groups=t==='teen'?1:n,extra=t==='teen'?n:t==='place'?2:t==='coins'?5:0
 const name=({feet:'inches',mass:'kg',coins:'cents'})[t]||'units'
 const visible=s?groups:1
 art=repeat(visible,j=>{
 const x=300-(visible-1)*51+102*j
 return grid(unit<=12?2:1,unit<=12?unit/2:1,x-(unit<=12?unit/2*8:22),80,unit<=12?16:44,mint)+labelAt(x,155,s===1?(j+1)*unit:unit)
 })
 if(extra&&s===2)art+=row(extra,184,pink)
 lesson(t==='teen'?'Extra ones':({feet:'Feet',coins:'Dimes',mass:'Bags'})[t]||'Groups','1 group = '+unit,groups+' × '+unit,(groups*unit)+(extra?' + '+extra+' = '+(groups*unit+extra):' '+name),`Each ${({feet:'foot',coins:'dime',mass:'bag'})[t]||'green group'} is worth ${unit} ${name}.`,`Count by ${unit}s, once for each group.`,extra?`Add ${extra} more ${name}${t==='coins'?' from a nickel':''}. The total is ${groups*unit+extra}.`:`There are ${groups} equal groups. Multiplying gives ${groups*unit} ${name}.`)
 }
 else if(['array','area','factors','missing','divide','order','volume'].includes(t)){
 const v=t==='volume',extra=t==='order'?2:0
 const rows=s||t==='divide'?n:1
 if(v){
 for(let h=0;h<(s?n:1);h++)for(let r=0;r<2;r++)for(let b=0;b<3;b++){
 const x=280+38*(b-r),y=147+16*(b+r)-29*h
 art+=`<g transform="translate(${x} ${y})"><g class="arrive" style="animation-delay:${h*.28}s" fill="${[mint,pink,gold][h%3]}" stroke="#1e214c" stroke-width="2"><path d="M0 0l38 -16 38 16v29L38 45 0 29Z"/><path d="M0 0L38 16V45L0 29Z" fill="#0003"/><path d="M38 16L76 0V29L38 45Z" fill="#0005"/></g></g>`
 }
 lesson('Layers','3 × 2 = 6',n+' layers','6 × '+n+' = '+6*n,'Three cubes across and two deep make a layer of six cubes.','Stack identical layers. Remember the hidden cubes at the back!',`Multiply the base area by the height. The volume is ${6*n} cubic units.`)
 }else{
 art=grid(rows,4,220,125-rows*20,40,j=>!s||Math.floor(j/4)%2===0?mint:gold)
 if(extra)art+=grid(1,2,68,105,40,pink)+labelAt(184,134,'+')
 const result=n*4
 const expression=extra?'2 + '+n+' × 4':t==='divide'?result+' ÷ 4':t==='missing'?'? × 4 = '+result:n+' × 4'
 lesson('Rows',t==='divide'?result+' blocks':extra?expression:'4 across',expression,t==='missing'?n+' × 4 = '+result:expression+' = '+(t==='divide'?n:result+extra),
 extra?'Keep the pink pair separate. Multiply before adding.':t==='divide'?'We want equal groups of four.':'Count four squares in one row.',
 'Each row is one group of four. Count the rows.',
 ({area:`Cover the rectangle without gaps. Its area is ${result} square units.`,divide:`There are ${n} groups of four. Division counts the groups.`,missing:`The missing factor is the number of rows, ${n}.`,factors:`Both 4 and ${n} divide ${result} evenly. That makes them factors.`,order:`Now add the pink pair to ${result}.`})[t]||`Add 4 once per row. Multiplying gives the same total, ${result}.`)
 }
 }else if(['fraction','share','equivalent','decimal','product','half'].includes(t)){
 const den=t==='share'?4:t==='product'?5:t==='decimal'?10:6
 const parts=n
 const pieces=s?den:1
 const split=s===2&&['decimal','equivalent','fraction'].includes(t)
 const factor=t==='decimal'?10:2
 if(t==='half'){
 art=repeat(s?n:1,j=>repeat(2,h=>tile(300-(s?n:1)*50+j*100+h*40,104,40,s===2&&j===n-1&&h? '#544973':mint,j)))
 lesson('Pies','1 = 2 halves',n+' × 2',2*n+' − 1 = '+(2*n-1),'Each pair of blocks stands for a whole pie cut in half.','Count two halves for every pie.','Give one half away. Count the bright halves that remain.')
 }else{
 const w=480/pieces
 art=repeat(pieces,j=>`<rect class="arrive" style="animation-delay:${j*.09}s" x="${60+w*j}" y="75" width="${w-2}" height="108" rx="5" fill="${s&&j<parts?mint:'#625999'}"/>`+(s?labelAt(60+w*(j+.5),65,j+1):''))
 if(split)art+=repeat(factor-1,j=>pathLine('M60 '+(75+108*(j+1)/factor)+'h480','#171536',2))
 if(t==='product'&&s===2)art+=`<rect class="arrive" x="60" y="75" width="${w*parts}" height="54" fill="${gold}"/>`+pathLine('M60 129H540','#171536',3)
 const f=parts+'/'+den
 lesson('Colored parts','1 whole',f,split?f+' = '+parts*factor+'/'+(den*factor)+(t==='decimal'?' = 0.'+n:''):t==='product'?'½ × '+f+' = '+n+'/10':n===1?'One quarter':n+' quarters',
 'Start with one whole chocolate bar.',`Cut it into ${den} equal pieces. Color ${parts} of them.`,
 split?`Slice each piece into ${factor}. The colored amount stays the same, even though there are more pieces.`:t==='product'?'Take only the golden top half of the colored region. Each small piece is one tenth.':'Each of the four equal pieces is one quarter. Four quarters make a whole.')
 }
 }else if(['polygon','angle','clock'].includes(t)){
 const point=(a,r=93)=>[300+r*Math.sin(a*Math.PI/180),127-r*Math.cos(a*Math.PI/180)]
 if(t==='polygon'){
 const sides=n+2
 art=pathLine('M'+repeat(sides,j=>point(j*360/sides).join(',')+' ')+'Z',mint,7)
 if(s)art+=repeat(sides,j=>tile(...point(j*360/sides).map(v=>v-11),22,gold,j))
 lesson('Sides','Trace the edges','Find the corners',sides+' sides · '+['','','','triangle','quadrilateral','pentagon','hexagon','heptagon'][sides],'Follow the green path all the way around.','A corner is where two straight sides meet.',`This shape has ${sides} corners and ${sides} sides. Count them again!`)
 }else if(t==='clock'){
 art='<circle cx="300" cy="127" r="109" fill="#353064" stroke="#9789ff" stroke-width="5"/>'+repeat(12,j=>{const [x,y]=point(30*(j+1),87);return labelAt(x,y+7,j+1,'white',18)})+pathLine('M300 127L'+point(30*n+(s?15:0),49),pink,10)+pathLine('M300 127L'+point(s?180:0,74),mint,6)
 lesson('Hour',n+':00','30 minutes later',n+':30','The short pink hand points to the hour. The long hand starts at 12.','Count by fives to 6. The long hand travels halfway around.','Thirty minutes is half an hour. The short hand is halfway to the next hour.')
 }else{
 art=pathLine('M170 54V207H460','#8b81ce')+(s?pathLine('M170 207L'+[170+155*Math.cos(n*Math.PI/12),207-155*Math.sin(n*Math.PI/12)],gold):'')
 lesson('Angle','90°',15*n+'°','90° − '+15*n+'° = '+(90-15*n)+'°','A square corner measures 90 degrees.','The gold ray splits the corner. Measure from the bottom edge.','Subtract the smaller angle from 90 to find the angle left at the top.')
 }
 }else if(t==='point'){
 art=repeat(6,j=>pathLine('M160 '+(218-36*j)+'h300M'+(160+60*j)+' 218v-180','#7568b2',2)+labelAt(160+j*60,242,j,'white',18)+(j?labelAt(138,225-j*36,j,'white',18):''))
 if(s)art+=pathLine('M160 218h'+60*n+(s===2?'v-108':''),gold)
 art+=tile(143+(s?60*n:0),201-(s===2?108:0),34,pink,0,true)
 lesson('Move right','(0, 0)','('+n+', 0)','('+n+', 3)','Start where the two axes meet.',`The first number tells you to go right ${n} spaces.`,'The second number tells you to go up three spaces.')
 }else if(t==='plot'){
 art=pathLine('M100 210H500')+repeat(3,j=>labelAt(180+120*j,238,['¼','½','¾'][j]))+grid(2,1,166,150,30,gold)+(s?grid(n,1,286,210-n*30,30,pink):'')
 lesson('Half feet','2 short ribbons',n+' half-foot ribbons',(2+n*2)+' quarter feet','Each dot represents a ribbon. Two ribbons measure a quarter foot each.','Read the stack over one half. Each of these ribbons is two quarters long.',`Add 2 quarters and ${n} pairs of quarters for the total length.`)
 }else if(t==='ruler'||t==='round'){
 const round=t==='round',base=round?30:0,pos=round?n+2:n
 art=pathLine('M60 140H540')+repeat(11,j=>pathLine('M'+(60+j*48)+' 130v20',mint,3)+labelAt(60+j*48,183,j+base,'white',20))
 if(s)art+=tile(40+48*pos,74,40,gold,0,true)
 if(s===2)art+=pathLine('M'+(60+48*pos)+' 120H'+(round&&pos>=5?540:60),pink,7)
 lesson('Steps',round?'30 to 40':'Start at zero',String(base+pos),round?'Round to '+(pos>=5?40:30):n+' cm',round?'Find the two tens on either side.':'Line up one end with the zero mark.',round?'Find the number between the two tens.':'The other end is above the marked number.',round?'Choose the nearer ten. At the halfway point, round up.':'Count spaces between marks, not the marks themselves.')
 }
 return [art,titles[s],words,label]
}
