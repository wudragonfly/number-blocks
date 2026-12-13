const fs=require('node:fs')
const assert=require('node:assert')
const score={},sound={},app={},art={},localStorage={}
const window={scrollTo(){}},exampleBox={},exercise={},review={},question={}
eval(fs.readFileSync(__dirname+'/examples.js','utf8')+'\n'+fs.readFileSync(__dirname+'/math.js','utf8')+'\n'+fs.readFileSync(__dirname+'/learn.js','utf8')+'\n'+fs.readFileSync(__dirname+'/game.js','utf8')+`
for(g=0;g<=5;g++){
 home(g)
 assert.equal(topics[g].length,missions(g).length)
 for(const topic of topics[g]){
 for(let n=1;n<=(topic==='share'?4:5);n++)for(let step=0;step<3;step++){
 const [svg,title,words,label]=illustrate(topic,n,step,g)
 assert(svg && title && words[step] && label)
 assert(!/NaN|undefined/.test(svg+title+words[step]),topic)
 }
 }
 missions(g).forEach(({lessons},j)=>{
 practice(j)
 for(let r=0;r<5;r++){
 const expected=r%lessons.length
 assert.equal(skill,expected)
 const parts=lessons[expected].split('|')
 assert.equal(parts.length,3)
 assert(app.innerHTML.includes(parts[0]) && app.innerHTML.includes(parts[2]))
 assert.equal(exampleBox.hidden,r>=lessons.length)
 const current=q
 showModel(false);showModel(true);showModel(false)
 assert.equal(q,current)
 assert.equal(step,r)
 advance()
 }
 })
 console.log(g, missions(g).length)
 for(let t=0;t<500;t++)missions(g).forEach(({tasks},j)=>{
 assert(crew[g*8+j])
 for(const task of tasks){
 const options=choices(task)
 assert(options.length>=2 && options.includes(String(task[1])) && new Set(options).size===options.length,JSON.stringify(task))
 }
 })
}
`)
