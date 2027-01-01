const total=questionBank.length
const questions=questionBank.slice()
const $=id=>document.getElementById(id)
const icon=name=>'<i><svg><use href="#'+name+'"/></svg></i>'
for(let j=0;j<56;j++){
 const x=j*4.4, s=(1-x/135)*(.4+.8*Math.abs(Math.sin(j*7.4)))
 $('trees').innerHTML+='<use href="#pine" transform="translate('+(j%2?704-x:x)+' '+(193+x*.32)+') scale('+s+')"/>'
}
let index=0,score=0,locked=false,saved=new Set()
const key='nihongo.saved'
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
function mark(){
 $('save').setAttribute('aria-pressed',saved.has(questions[index].term))
}
$('save').onclick=()=>{
 const word=questions[index].term
 if(saved.has(word)) saved.delete(word)
 else saved.add(word)
 mark()
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{}
}
const setSize=10
let start=0,end=0
function shuffle(items){
 for(let i=items.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  const temp=items[i]
  items[i]=items[j]
  items[j]=temp
 }
 return items
}

function makeChoices(question){
 const meanings=new Set([question.meaning])
 const groups=new Set()
 if(question.group) groups.add(question.group)
 for(const other of shuffle(questionBank.slice())){
  if(other.term===question.term || meanings.has(other.meaning) || groups.has(other.group)) continue
  meanings.add(other.meaning)
  if(other.group) groups.add(other.group)
  if(meanings.size===4) break
 }
 return shuffle([...meanings])
}

let choices=[]
function startRound(){
 shuffle(questions)
 startSet(0)
}
function startSet(offset){
 start=offset
 end=Math.min(start+setSize,total)
 index=start
 score=0
 $('total').textContent=end-start
 $('quiz').hidden=false
 $('result').hidden=true
 render()
 window.scrollTo(0,0)
}
function render(){
 locked=false
 const {term,reading}=questions[index]
 choices=makeChoices(questions[index])
 $('number').textContent=String(index-start+1).padStart(2,'0')
 $('count').textContent=score
 $('track').innerHTML=questions.slice(start,end).map((_,i)=>'<span class="'+(i<index-start?'done':i===index-start?'current':'')+'"></span>').join('')
 const lines=term==='船頭多くして船山に上る'?['船頭多くして','船山に上る']:term.split('、')
 $('term').classList.toggle('long',lines.length>1)
 $('term').style.setProperty('--letters',term.length)
 $('reading').style.setProperty('--kana',reading.length||1)
 $('term').innerText=lines.join('\n')
 $('reading').textContent=reading
 mark()
 $('answers').replaceChildren()
 choices.forEach((meaning,i)=>{
 const button=document.createElement('button')
 button.className='answer'
 button.innerHTML='<b>'+'ABCD'[i]+'</b>'+icon('circle')
 button.firstElementChild.after(meaning)
 button.onclick=()=>answer(i)
 $('answers').append(button)
 })
 $('feedback').hidden=true
 $('skip').hidden=false
}
function answer(choice){
 if(locked)return
 locked=true
 const correct=choices.indexOf(questions[index].meaning)
 const right=choice===correct
 if(right)$('count').textContent=++score
 Array.from($('answers').children).forEach((b,i)=>{
 b.disabled=true
 if(i===correct||i===choice){
 b.classList.add(i===correct?'good':'bad')
 b.lastElementChild.outerHTML=icon(i===correct?'check':'cross')
 }
 })
 $('skip').hidden=true
 $('feedback').hidden=false
 $('feedback').className='feedback '+(right||choice<0?'good':'bad')
 $('feedback').firstElementChild.textContent=right?'正解です！':(choice<0?'':'不正解。')+'正解は '+ 'ABCD'[correct]+' です'
 $('next').innerHTML=(index===end-1?'結果を見る':'次の問題')+icon('arrow')
 $('next').focus({preventScroll:true})
 $('next').scrollIntoView({block:'nearest'})
}
$('skip').onclick=()=>answer(-1)
$('next').onclick=()=>{
 if(++index<end)render()
 else{
  $('quiz').hidden=true
  $('result').hidden=false
  $('summary').textContent='第'+(start/setSize+1)+'セットの結果'
  $('points').textContent=score+' / '+(end-start)
  $('progress').textContent=end===total?'全'+total+'問、おつかれさまでした！':'全'+total+'問のうち'+end+'問が終了しました。'
  $('continue').textContent=end===total?'シャッフルしてもう一度':'次の'+Math.min(setSize,total-end)+'問へ'
 }
 window.scrollTo(0,0)
}
$('continue').onclick=()=>end===total?startRound():startSet(end)
$('retry').onclick=()=>startSet(start)
$('close-dialog').onclick=()=>document.querySelector('dialog').close()
function show(title,html){
 const dialog=document.querySelector('dialog')
 dialog.querySelector('h2').textContent=title
 $('content').innerHTML=html
 dialog.showModal()
}
$('library').onclick=()=>{
 const entries=questionBank.filter(q=>saved.has(q.term))
 show('保存した言葉',entries.length?'':'<p>言葉の右上にあるしおりを押すと、ここで意味を見返せます。</p>')
 for(const {term,reading,meaning} of entries){
  const entry=document.createElement('div')
  entry.className='entry'
  entry.innerHTML='<b></b><small></small><br>'
  entry.querySelector('b').textContent=term
  entry.querySelector('small').textContent=reading
  entry.append(meaning)
  $('content').append(entry)
 }
}
$('help').onclick=()=>show('遊び方','<p>全'+total+'問をランダムな順番で'+setSize+'問ずつ出題します。言葉に合う意味を4つの選択肢から選びます。</p><p>スキップすると正解を確認できます。得点には加算されません。</p><p>覚えておきたい言葉は、右上のしおりで保存できます。</p>')
startRound()
