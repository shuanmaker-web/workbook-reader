/* Workbook 隨身讀 — app.js
   Data model (data.js → window.EXAM): books[{id,title,english,sub,plan[]}], units[{id,book,...}], sections[{id,unit,title,english,range,pages,overview,items[]}]
   items: group | entries | bank | passage | q   (q.type: choice | multi | bank | fill | trans)
   Translation (trans) questions: students answer on paper; the app only offers a "看參考答案" button,
   controlled by a teacher switch (state.transOn, remembered in localStorage). */
const CACHE='workbook-reader-v36'; // keep in sync with sw.js
const STORE='workbook-reader-v1';
const exam=window.EXAM,dict=window.DICTIONARY||{};
/* multi-word phrases from material/phrases.txt (dictionary keys with a space/hyphen and phrase:1). Longest first.
   No lookbehind (older iPad Safari can't parse it): a leading group captures the preceding non-letter. */
const PHRASE_RE=(()=>{const ks=Object.keys(dict).filter(k=>dict[k]&&dict[k].phrase).sort((a,b)=>b.length-a.length);if(!ks.length)return null;const pat=k=>k.split(/( |-)/).map(x=>x===' '?'\\s+':x==='-'?'-':x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/'/g,"['’]")).join('');return new RegExp("(^|[^A-Za-z'’-])("+ks.map(pat).join('|')+")(?![A-Za-z'’-])","gi")})();
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const readStore=(k,def)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}};
const writeStore=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{toast('儲存空間不足，這次閱讀仍可繼續。')}};
let state={section:'',book:'',bookSection:{},picks:{},drafts:{},revealed:{},positions:{},font:18,dark:false,words:{},transOn:true,groupTab:{},...readStore(STORE,{})};
if(!state.groupTab)state.groupTab={};
let mode='home',section,book,showAll=false,wordFilter='all',search='',tipTimer,toastTimer,scrollTimer,installPrompt;
let activeQKey=null,dockCollapsed=false,showOverview=false;
function persist(){writeStore(STORE,state)}
function toast(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2400)}

/* ---------- indexes & helpers ---------- */
const questions=s=>s.items.filter(i=>i.t==='q');
const qkey=(s,q)=>`${s.id}-${q.n}`;
const qIndex={},entryIndex={};
exam.sections.forEach(s=>{questions(s).forEach(q=>{qIndex[qkey(s,q)]={s,q}});s.items.forEach(it=>{if(it.t==='entries')it.list.forEach(e=>{entryIndex[e.w.toLowerCase()]=e})})});
const isTrans=q=>q.type==='trans'||q.type==='write';
const isWrite=q=>q.type==='write';
const hasTrans=s=>questions(s).some(isTrans);
const canSee=q=>!isTrans(q)||state.transOn;
const isRevealed=(s,q)=>canSee(q)&&(showAll||!!state.revealed[qkey(s,q)]);
const qLabel=q=>/^(類題|試題演練) \d+|^(字彙|文法|翻譯|綜合測驗|文意選填|篇章結構|閱讀測驗|混合題) \d+(\(\d\))?$/.test(q.src)?q.src:/^\d+[a-e]?$/.test(q.src)?`第 ${q.src} 題`:`第 ${q.n} 題 · ${q.src}`;
const altList=a=>a.split('|').map(x=>x.trim()).filter(Boolean);
const normFill=s=>s.toLowerCase().replace(/\s+/g,' ').replace(/[.。]+$/,'').trim();
const numSet=s=>(String(s).match(/\d+/g)||[]).map(Number).sort((a,b)=>a-b).join(',');
function fillCorrect(q,val){if(!String(val||'').trim())return false;if(/^[\d\s,，、]+$/.test(q.ans))return numSet(val)===numSet(q.ans);return altList(q.ans).some(a=>normFill(a)===normFill(val))}
function answerText(q){if(q.type==='choice'||q.type==='bank')return q.opts[q.ans.charCodeAt(0)-65];if(q.type==='multi')return q.ans.split('').map(l=>q.opts[l.charCodeAt(0)-65]).join(' / ');return altList(q.ans)[0]}
function lookup(word){const k=word.toLowerCase().replaceAll('’',"'");let d=dict[k];if(!d&&k.endsWith("'s"))d=dict[k.slice(0,-2)];return d??{meaning:'專有名稱或外語詞，請參照原文語境。',phonetic:''}}
function wordTok(t){return String(t).replace(/([A-Za-z]+(?:['’][A-Za-z]+)?)|([^A-Za-z]+)/g,(m,w,o)=>w?`<span class="word" data-word="${esc(w)}">${esc(w)}</span>`:esc(o))} function wordify(t){t=String(t);if(!PHRASE_RE)return wordTok(t);let out='',i=0;for(const m of t.matchAll(PHRASE_RE)){const st=m.index+m[1].length;out+=wordTok(t.slice(i,st));out+=`<span class="word phrase" data-word="${esc(m[2].replace(/\s+/g,' '))}">${esc(m[2])}</span>`;i=st+m[2].length}return out+wordTok(t.slice(i))}
function text(t,s=null,fill=false){return String(t).split(/(\[\[\d+\]\])/).map(ch=>{const m=ch.match(/^\[\[(\d+)\]\]$/);if(!m)return wordify(ch);const q=s&&questions(s).find(x=>x.n===+m[1]);if(!q)return esc(ch);if(fill&&isRevealed(s,q))return `<span class="gap-answer">${wordify(answerText(q))}</span>`;return `<a class="blank" href="#q-${s.id}-${q.n}" data-gap="${q.n}" aria-label="前往第 ${q.show} 題">${q.show}</a>`}).join('')}
function blankContext(s,q){for(const it of s.items){if(it.t!=='passage')continue;for(const p of it.paras){if(!p.includes(`[[${q.n}]]`))continue;const sent=p.split(/(?<=[.!?。])\s+/).find(x=>x.includes(`[[${q.n}]]`))||p;return sent.replace(/\[\[(\d+)\]\]/g,(m,n)=>+n===q.n?'______':'___')}}return ''}
const unitOf=id=>exam.units.find(u=>u.id===id);
const books=exam.books&&exam.books.length?exam.books:[{id:'dmg',title:'大滿貫',english:'Grand Slam',sub:'',plan:[]}];
const bookById=id=>books.find(b=>b.id===id);
const bookOf=s=>bookById((unitOf(s.unit)||{}).book)||books[0];
const bookUnits=b=>exam.units.filter(u=>(u.book||books[0].id)===b.id);
const bookSections=b=>exam.sections.filter(s=>bookOf(s)===b);
const lastSection=b=>{const secs=bookSections(b);return secs.find(s=>s.id===state.bookSection[b.id])||secs[0]};
const isLesson=()=>mode==='read'||mode==='analysis';
/* reading-page layouts:
   passage mode (綜合測驗、篇章結構、閱讀測驗…): passages in the page, questions answered only in the bottom 作答區
   solo mode (試題演練、Level 3–5…, no passage): one question at a time in the page, styled like the 作答區, no bottom dock
   list mode (翻譯、寫作): unchanged question list */
const hasPassage=s=>s.items.some(i=>i.t==='passage');
const isPassageMode=s=>hasPassage(s)&&questions(s).length>0;
const isSolo=s=>!hasPassage(s)&&questions(s).length>0&&!questions(s).some(isTrans);
/* vocab split (Book 3 課文): passage in the main area, the lesson's vocabulary in a right column; **word** marks a vocabulary word */
const isVocabSplit=s=>hasPassage(s)&&!questions(s).length&&s.items.some(i=>i.t==='entries');
function kwText(t){return String(t).split(/(\*\*[^*]+\*\*)/).map(ch=>{const m=ch.match(/^\*\*([^*]+)\*\*$/);return m?`<mark class="kw" data-kw="${esc(m[1].toLowerCase())}">${wordify(m[1])}</mark>`:wordify(ch)}).join('')}
function renderKwPassage(it){return `<div class="reading-card"><div class="article-label">THE PASSAGE / 課文</div><div class="passage kw-passage">${it.paras.filter(p=>p.startsWith('# ')).map(p=>`<h3 class="kw-title">${kwText(p.slice(2))}</h3>`).join('')}${it.paras.filter(p=>!p.startsWith('# ')).map((p,i)=>`<p><span class="pnum">${i+1}</span>${kwText(p)}</p>`).join('')}</div></div>`}
function kwJump(key,to){document.querySelectorAll('#main mark.kw.on,#main .vlink.on').forEach(x=>x.classList.remove('on'));let marks=[...document.querySelectorAll(`#main mark.kw[data-kw="${CSS.escape(key)}"]`)];if(!marks.length)marks=[...document.querySelectorAll('#main mark.kw')].filter(m=>(' '+m.dataset.kw+' ').includes(' '+key+' ')); /* word only marked inside a phrase, e.g. circumstances → under the circumstances */
 const link=document.querySelector(`#main .vlink[data-kwgo="${CSS.escape(key)}"]`);marks.forEach(m=>m.classList.add('on'));if(link)link.classList.add('on');
 if(to==='passage'&&marks[0]){const stick=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick'))||0;window.scrollTo({top:marks[0].getBoundingClientRect().top+scrollY-stick-innerHeight*0.25,behavior:'smooth'});marks.forEach(flashEl)}
 if(to==='panel'&&link){const pn=$('#vPanel');if(pn&&getComputedStyle(pn).position==='sticky')pn.scrollTo({top:link.offsetTop-pn.offsetTop-40,behavior:'smooth'});flashEl(link)}}
function renderVocabPanel(items){const list=items.filter(i=>i.t==='entries').flatMap(i=>i.list);return `<div class="qpanel-label">VOCABULARY / 單字（${list.length}）</div>`+list.map(e=>`<div class="vlink" data-kwgo="${esc(e.w.toLowerCase())}">${renderEntry(e)}</div>`).join('')}
exam.sections.forEach(s=>{let p=-1,g='';s.items.forEach((it,i)=>{if(it.t==='passage')p=i;if(it.t==='group')g=it.title;if(it.t==='q'){it.pidx=p;it.group=g}})});
let lockScrollUntil=0;
/* unit switcher: a book's units are grouped by kind ('unit' | 'trans'); the sidebar shows one unit at a time */
const KINDS=[['unit','Units'],['trans','Translation'],['write','Writing']];
const kindOf=u=>u&&(u.kind==='trans'||u.kind==='write')?u.kind:'unit';
const unitSections=u=>exam.sections.filter(s=>s.unit===u.id);
const liveUnits=(b,k)=>bookUnits(b).filter(u=>(!k||kindOf(u)===k)&&unitSections(u).length);
const unitEntry=u=>{const secs=unitSections(u);return secs.find(s=>s.id===(state.unitSection||{})[u.id])||secs[0]};
const lessonHref=s=>`#${mode==='analysis'?'analysis':'read'}/${s.id}`;
const chipLabel=u=>{const m=u.title.match(/^Unit\s+(.+)$/);return m?m[1]:u.title};

/* ---------- section chrome ---------- */
function chapterSelect(){const opts=bookUnits(book).map(u=>{const secs=exam.sections.filter(s=>s.unit===u.id);if(!secs.length)return '';return `<optgroup label="${esc(u.title)}">${secs.map(s=>`<option value="${s.id}" ${s.id===section.id?'selected':''}>${esc(s.title)}　${esc(s.range)}</option>`).join('')}</optgroup>`}).join('');return `<select class="mobile-chapters" id="chapterSelect" aria-label="選擇單元">${opts}</select>`}
function hero(analysis=false,tabs='',tools=''){const u=unitOf(section.unit);return `<section class="hero lesson" id="lessonHero"><div class="lesson-head"><div class="lesson-title"><div class="eyebrow">${esc(book.title)} · ${esc((u||{}).title||'WORKBOOK').toUpperCase()} · ${esc(section.title)}${analysis?' · 解析備課':''}</div><h1>${esc(section.english)}</h1></div>${tools}</div>${tabs}</section>${unitSwitch('mobile-switch')}${chapterSelect()}`}
function navrow(){const secs=bookSections(book),i=secs.indexOf(section),prev=secs[i-1],next=secs[i+1];return `<div class="navrow">${prev?`<a href="#${mode}/${prev.id}">← ${esc(prev.title)}</a>`:`<a href="#book/${book.id}">← ${esc(book.title)} 目錄</a>`}${next?`<a href="#${mode}/${next.id}">${esc(next.title)} →</a>`:'<a href="#home">回到首頁，換一本書 →</a>'}</div>`}
function transSwitch(){return hasTrans(section)?`<div class="trans-switch"><span class="hint">老師可在這裡決定要不要顯示翻譯參考答案與範文。</span><label class="switch"><input type="checkbox" id="transToggle" ${state.transOn?'checked':''}>顯示參考答案</label></div>`:''}

/* ---------- items ---------- */
function renderEntry(e){const key=e.w.toLowerCase(),starred=!!state.words[key]?.star;return `<article class="entry"><div class="entry-head"><h3>${wordify(e.w)}${e.ph?`<span class="ph">[${esc(e.ph)}]</span>`:''}</h3><button class="starbtn" data-entry-star="${esc(key)}" aria-pressed="${starred}" aria-label="${starred?'取消收藏':'收藏'} ${esc(e.w)}">${starred?'★':'☆'}</button></div>`
 +e.s.map(x=>`<p class="sense">${wordify(x)}</p>`).join('')
 +(e.p.length?`<ul class="phrases">${e.p.map(p=>`<li><b>${wordify(p[0])}</b>　${esc(p[1])}</li>`).join('')}</ul>`:'')
 +e.n.map(n=>`<p class="note"><span class="note-tag">${esc(n[0])}</span>${wordify(n[1])}</p>`).join('')
 +e.e.map(x=>`<p class="ex">${wordify(x[0])}${x[1]?`<br><span class="zh">${esc(x[1])}</span>`:''}</p>`).join('')
 +e.b.map(b=>`<p class="boxed"><span class="src">${esc(b[0])}</span>${wordify(b[1])}<br><span class="zh">${esc(b[2])}</span></p>`).join('')+`</article>`}
function renderBank(b){const words=b.opts.every(o=>o.length<=24);return `<details class="reading-card bank-card" open><summary>${words?'單字庫':'句庫'}（${b.opts.length} 個選項）</summary><div class="bank-list">${b.opts.map((o,i)=>`<div><b>${String.fromCharCode(65+i)}</b><span>${wordify(o)}</span></div>`).join('')}</div></details>`}
function altsHtml(q){const alts=q.an.filter(a=>a.l==='替換'),extra=q.an.filter(a=>a.l!=='替換');
 return (alts.length?`<div class="alts-title">可替換的說法</div><ul class="alts">${alts.map(a=>{const i=a.t.indexOf(':');return i<0?`<li>${wordify(a.t)}</li>`:`<li><b>${wordify(a.t.slice(0,i))}</b> → ${wordify(a.t.slice(i+1).trim())}</li>`}).join('')}</ul>`:'')
  +extra.map(a=>`<p class="tn">${a.l?`<span class="exp-tag">${esc(a.l)}</span>`:''}${a.d?'<span class="tag-derived">推導</span>':''}${wordify(a.t)}</p>`).join('')}
/* shared body/tag markup for a question, used by both the inline qcard and the fixed bottom dock */
function questionBody(q,compact=false){const s=section,key=qkey(s,q),revealed=isRevealed(s,q),pick=state.picks[key]??'',draft=state.drafts[key]??'';let body='',tag='';
 if(q.type==='choice'||q.type==='multi'||q.type==='bank'){
  const chips=q.type==='bank'&&q.opts.every(o=>o.length<=24),letters=compact&&q.type==='bank'&&!chips;
  const btn=(o,i)=>{const L=String.fromCharCode(65+i),sel=q.type==='multi'?pick.includes(L):pick===L,ok=revealed&&q.ans.includes(L);return `<button type="button" class="${chips||letters?'chip':'option'}${letters?' letter-only':''} ${sel?'selected':''} ${ok?'correct':''} ${revealed&&sel&&!ok?'wrong':''}" data-choice="${key}" data-letter="${L}" aria-pressed="${sel}"${letters?` aria-label="${L}. ${esc(o)}"`:''}><span class="letter">${L}</span>${letters?'':chips?`<span>${wordify(o)}</span>`:`<span>${text(o)}</span>`}</button>`};
  body=`<div class="${chips||letters?'chips':'options'}">${q.opts.map(btn).join('')}</div>`;
  if(revealed){tag=`答案 ${q.ans.split('').join('、')}`;if(letters)body+=`<div class="text-answer">${q.ans.split('').map(l=>`${l}. ${wordify(q.opts[l.charCodeAt(0)-65])}`).join('<br>')}</div>`}
 }else if(q.type==='fill'){
  body=`<input class="response" data-draft="${key}" value="${esc(draft)}" placeholder="輸入你的答案…" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="${esc(qLabel(q))} 作答">`;
  if(revealed){tag=fillCorrect(q,draft)?'✓ 答對了':'參考答案';body+=`<div class="text-answer">${altList(q.ans).map(esc).join('　/　')}</div>`}
 }else if(isTrans(q)){
  body='';
  if(revealed&&q.ans){tag=isWrite(q)?(q.an.some(x=>x.d)?'範文 · 推導':'範文'):q.an.some(a=>a.d)?'參考答案 · 推導':'參考答案';body+=`<div class="text-answer trans-answer">${wordify(q.ans)}${altsHtml(q)}<p class="tn">${isWrite(q)?'範文僅供參考。':'這題的英文說法不只一種，以上僅供參考。'}</p></div>`}
 }
 return {body,tag}}
function qActions(q,key,revealed){const showBtn=canSee(q)&&!!q.ans;return `<div class="qactions">${showBtn?`<button class="reveal" data-reveal="${key}">${revealed?'收起答案 ↑':isWrite(q)?'看範文 ↓':isTrans(q)?'看參考答案 ↓':'顯示答案 ↓'}</button>`:`<span class="hint">${!q.ans?'學生在紙上寫作（本題沒有範文）':'參考答案已關閉'}</span>`}${showBtn&&!isTrans(q)?`<a class="to-analysis" href="#analysis/${section.id}/${q.n}">查看解析 ↗</a>`:'<span></span>'}</div>`}
/* right-hand panel (wide screens, passage mode) — like 段考講評: passage on the left, every question's options + answer on the right */
function renderPanelQ(q){const s=section,key=qkey(s,q),revealed=isRevealed(s,q),{body,tag}=questionBody(q,true),bare=/^（第\s*\d+\s*格）(請由方框中選出最適合的句子。)?$/.test(q.stem.trim());
 return `<article class="qcard pcard${key===activeQKey?' cur':''}" id="pq-${key}" data-pq="${key}"><div class="qtop"><span class="qnum">${esc(qLabel(q))}</span>${tag?`<span class="answer-tag">${esc(tag)}</span>`:''}</div>${bare?'':`<div class="qstem">${text(q.stem,s)}</div>`}${q.type==='multi'?'<p class="hint">本題為多選。</p>':''}${body}${qActions(q,key,revealed)}</article>`}
function renderPanel(){let g=null;return navList().map(q=>{let h='';if(q.group&&q.group!==g){g=q.group;h=`<div class="qpanel-label">${esc(gtabLabel(g))}</div>`}return h+renderPanelQ(q)}).join('')}
const panelOn=()=>{const p=$('#qPanel');return !!p&&p.offsetWidth>0};
function markPanel(scroll){const p=$('#qPanel');if(!p)return;p.querySelectorAll('.pcard.cur').forEach(c=>c.classList.remove('cur'));const c=p.querySelector(`.pcard[data-pq="${activeQKey}"]`);if(!c)return;c.classList.add('cur');
 if(scroll&&panelOn()&&(c.offsetTop<p.scrollTop||c.offsetTop+Math.min(c.offsetHeight,p.clientHeight)>p.scrollTop+p.clientHeight))p.scrollTo({top:Math.max(0,c.offsetTop-(c.previousElementSibling&&c.previousElementSibling.classList.contains('qpanel-label')?40:8)),behavior:'smooth'})}
function flashEl(el){if(!el)return;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1400)}
function renderQuestion(q){const s=section,key=qkey(s,q),revealed=isRevealed(s,q),{body,tag}=questionBody(q);
 const showBtn=canSee(q)&&!!q.ans;
 return `<article class="qcard" id="q-${key}"><div class="qtop"><span class="qnum">${esc(qLabel(q))}</span>${tag?`<span class="answer-tag">${esc(tag)}</span>`:''}</div><div class="qstem">${text(q.stem,s)}</div>${q.type==='multi'?'<p class="hint">本題為多選。</p>':''}${body}<div class="qactions">${showBtn?`<button class="reveal" data-reveal="${key}">${revealed?'收起答案 ↑':isWrite(q)?'看範文 ↓':isTrans(q)?'看參考答案 ↓':'顯示答案 ↓'}</button>`:`<span class="hint">${!q.ans?'學生在紙上寫作（本題沒有範文）':'參考答案已關閉'}</span>`}${showBtn&&!isTrans(q)?`<a class="to-analysis" href="#analysis/${s.id}/${q.n}">查看解析 ↗</a>`:'<span></span>'}</div></article>`}
/* compact version of a question rendered inside the fixed bottom dock, with prev/next jump controls */
function renderDockQuestion(key){const hit=qIndex[key];if(!hit||hit.s!==section)return '';const{s,q}=hit,revealed=isRevealed(s,q),{body,tag}=questionBody(q);
 const showBtn=canSee(q)&&!!q.ans,qs=navList(),idx=qs.findIndex(x=>x.n===q.n),prevK=idx>0?qkey(s,qs[idx-1]):'',nextK=idx<qs.length-1?qkey(s,qs[idx+1]):'';
 return `<div class="qdock-card">
  <div class="qdock-top">
   <button type="button" class="qdock-nav" data-dock-jump="${esc(prevK)}" ${prevK?'':'disabled'} aria-label="上一題">‹</button>
   <div class="qdock-meta"><span class="qnum">${esc(qLabel(q))}</span><span class="qdock-pos">${idx+1} / ${qs.length}</span>${tag?`<span class="answer-tag">${esc(tag)}</span>`:''}</div>
   <button type="button" class="qdock-nav" data-dock-jump="${esc(nextK)}" ${nextK?'':'disabled'} aria-label="下一題">›</button>
  </div>
  <div class="qstem">${text(q.stem,s)}</div>${q.type==='multi'?'<p class="hint">本題為多選。</p>':''}${body}
  <div class="qactions">${showBtn?`<button class="reveal" data-reveal="${key}">${revealed?'收起答案 ↑':isWrite(q)?'看範文 ↓':isTrans(q)?'看參考答案 ↓':'顯示答案 ↓'}</button>`:`<span class="hint">${!q.ans?'學生在紙上寫作（本題沒有範文）':'參考答案已關閉'}</span>`}${showBtn&&!isTrans(q)?`<a class="to-analysis" href="#analysis/${s.id}/${q.n}">查看解析 ↗</a>`:'<span></span>'}</div>
 </div>`}
function renderItem(it){switch(it.t){case 'group':return `<div class="sectionbar groupbar"><h2>${esc(it.title)}</h2></div>`;case 'entries':return it.list.map(renderEntry).join('');case 'bank':return renderBank(it);case 'passage':return `<div class="reading-card" id="p-${section.id}-${section.items.indexOf(it)}" data-pidx="${section.items.indexOf(it)}"><div class="article-label">THE PASSAGE / 文章</div><div class="passage">${it.paras.map(p=>`<p>${text(p,section,true)}</p>`).join('')}</div></div>`;case 'q':return renderQuestion(it)}return ''}
function answeredCount(s){return questions(s).filter(q=>{const k=qkey(s,q);return q.type==='fill'?(state.drafts[k]||'').trim():state.picks[k]}).length}
function groupSegments(s){const pre=[],segs=[];let cur=null;for(const it of s.items){if(it.t==='group'){cur={title:it.title,items:[]};segs.push(cur)}else if(cur)cur.items.push(it);else pre.push(it)}return{pre,segs}}
const gtabLabel=t=>String(t).replace(/^[一二三四五六七八九十]+、\s*/,'');
function renderBankDock(b){const short=b.opts.every(o=>o.length<=24);return `<div class="bank-dock ${short?'short':'long'}" id="bankDock"><button class="dock-toggle" id="dockToggle" aria-expanded="true"><span>選項${short?'（單字庫）':'（句庫）'}</span><span class="dock-caret">▾</span></button><div class="dock-body">${b.opts.map((o,i)=>`<div class="dock-opt"><b>${String.fromCharCode(65+i)}</b><span>${wordify(o)}</span></div>`).join('')}</div></div>`}
/* fixed bottom dock: mirrors whichever question is currently in view, so students don't scroll between the passage and the answer options */
function readTab(){const {pre,segs}=groupSegments(section),hasTabs=segs.length>=2;if(!state.groupTab)state.groupTab={};
 let tab=hasTabs?(state.groupTab[section.id]??'all'):'all';if(tab!=='all'&&!(tab>=0&&tab<segs.length))tab='all';return{pre,segs,hasTabs,tab}}
function tabItems(){const{pre,segs,tab}=readTab();return tab==='all'?section.items:pre.concat(segs[tab].items)}
function navList(){return mode==='read'?tabItems().filter(i=>i.t==='q'):questions(section)}
function renderQDock(){const qs=navList();if(!qs.length)return '';
 if(!activeQKey||!qIndex[activeQKey]||qIndex[activeQKey].s!==section||!qs.includes(qIndex[activeQKey].q))activeQKey=qkey(section,qs[0]);
 return `<div class="qdock ${dockCollapsed?'collapsed':''}" id="qDock"><button type="button" class="qdock-toggle" id="qDockToggle" aria-expanded="${!dockCollapsed}"><span>${dockCollapsed?'展開作答區 ▴':'收起作答區 ▾'}</span></button><div class="qdock-body">${renderDockQuestion(activeQKey)}</div></div>`}
function soloKey(){const qs=navList(),k=(state.soloQ||{})[section.id];return qs.some(q=>qkey(section,q)===k)?k:(qs[0]?qkey(section,qs[0]):'')}
function renderSolo(){const key=soloKey();if(!key)return '';activeQKey=key;const q=qIndex[key].q;
 return `<section class="qsolo" id="qSolo">${q.group?`<div class="article-label">${esc(gtabLabel(q.group))}</div>`:''}${renderDockQuestion(key)}</section>`}
function renderRead(){const nq=questions(section).length,done=answeredCount(section);
 const {segs,hasTabs,tab}=readTab(),items=tabItems();
 const tabbar=hasTabs?`<div class="grouptabs">${[['all','全部'],...segs.map((g,i)=>[i,gtabLabel(g.title)])].map(([v,l])=>`<button class="gtab ${tab===v?'active':''}" data-gtab="${v}">${esc(l)}</button>`).join('')}</div>`:'';
 const solo=isSolo(section),pmode=isPassageMode(section),vmode=isVocabSplit(section);
 const bodyHtml=vmode?`<div class="vsplit"><div class="split-paper">${items.filter(it=>it.t==='passage').map(renderKwPassage).join('')}</div><aside class="vpanel" id="vPanel" aria-label="單字">${renderVocabPanel(items)}</aside></div>`
  :solo?items.filter(it=>it.t==='entries').map(renderItem).join('')+renderSolo()
  :pmode?`<div class="split"><div class="split-paper">${items.filter(it=>it.t!=='q').map(renderItem).join('')}</div><aside class="qpanel" id="qPanel" aria-label="作答與答案">${renderPanel()}</aside></div>`
  :items.map(renderItem).join('');
 const total=questions(section).filter(q=>!isTrans(q)).length;
 const tools=`<div class="lesson-tools">${nq&&total?`<span class="lt-count" title="已作答">${done}<small>/${total}</small></span>`:''}${section.overview?`<button class="lt-btn${showOverview?' on':''}" id="overviewBtn" aria-expanded="${showOverview}">導讀</button>`:''}${section.pages&&section.pages.length?`<button class="lt-btn" id="openSource">原書 ↗</button>`:''}${nq?`<label class="lt-btn lt-switch${showAll?' on':''}"><input type="checkbox" id="showAll" ${showAll?'checked':''}>全部答案</label>`:''}</div>`;
 const intro=showOverview&&section.overview?`<div class="overview lesson-overview">${esc(section.overview)}</div>`:'';
 return `${hero(false,tabbar,tools)}${intro}${transSwitch()}${bodyHtml}${navrow()}<div class="notebox">${esc(exam.notice||'')}</div>${solo?'':renderQDock()}`}

/* ---------- analysis ---------- */
function renderAnalysisQ(q){const s=section,key=qkey(s,q),hide=isTrans(q)&&!state.transOn;let ctx=q.type==='bank'||/^（第/.test(q.stem)?blankContext(s,q):'';const excerpt=ctx?wordify(ctx):text(q.stem,s);
 let full='';if(!hide){full=q.type==='choice'||q.type==='bank'?`${q.ans}. ${answerText(q)}`:q.type==='multi'?q.ans.split('').map(l=>`${l}. ${q.opts[l.charCodeAt(0)-65]}`).join('\n'):isTrans(q)?(q.ans||'（本題沒有範文，學生依提示自行寫作。）'):altList(q.ans).join('　/　')}
 const lines=isTrans(q)&&!isWrite(q)?'':q.an.map(a=>`<p class="exp-line">${a.l?`<span class="exp-tag">${esc(a.l)}</span>`:''}${a.d?'<span class="tag-derived">推導</span>':''}${wordify(a.t)}</p>`).join('');
 const body=hide?`<div class="lock-note">翻譯答案目前已關閉。可到「設定」或該課頂端的開關開啟。</div>`:`<div class="answer-full">${wordify(full)}</div>${isTrans(q)&&!isWrite(q)?`<div class="trans-answer">${altsHtml(q)}</div>`:`<div class="explain">${lines}</div>`}`;
 return `<article class="analysis-card" id="a-${key}"><h3><span class="qnum">${esc(qLabel(q))}</span>${!hide&&q.type!=='fill'&&!isTrans(q)?`<span class="answer-tag">${q.ans.split('').join('、')}</span>`:''}</h3><div class="qexcerpt">${excerpt}</div>${body}<div class="qactions"><a class="to-analysis" href="#read/${s.id}/${q.n}">回到題目 ↗</a></div></article>`}
function renderAnalysis(){return `${hero(true)}${transSwitch()}<div class="sectionbar"><h2>單元導讀</h2>${section.pages&&section.pages.length?'<button class="sourcebtn" id="openSource">原書頁面核對 ↗</button>':''}</div><div class="overview">${esc(section.overview||'')}</div>${section.items.map(it=>it.t==='q'?renderAnalysisQ(it):it.t==='group'||it.t==='entries'?renderItem(it):'').join('')}${navrow()}<div class="notebox">${esc(exam.notice||'')}</div>`}

/* ---------- home & book contents ---------- */
const qCount=secs=>secs.reduce((n,s)=>n+questions(s).length,0);
function renderHome(){const total=exam.sections.length;return `<section class="hero"><div class="eyebrow">TUTOR’S BAG</div><div class="pillrow"><span class="pill">${books.length} books</span><span class="pill">${total} units</span><span class="pill">${qCount(exam.sections)} questions</span></div></section><div class="book-grid">${books.map((b,i)=>{const secs=bookSections(b),last=secs.length&&lastSection(b),resumed=last&&state.bookSection[b.id];return `<a class="book-card ${secs.length?'':'is-empty'}" href="#book/${b.id}"><span class="book-num">${String(i+1).padStart(2,'0')}</span><span class="book-body"><b>${esc(b.title)}</b><span class="book-sub">${esc(b.sub||'')}</span><span class="book-meta">${secs.length?`${bookUnits(b).filter(u=>secs.some(s=>s.unit===u.id)).length} 個部分 · ${secs.length} 個單元 · ${qCount(secs)} 題`:'內容準備中'}</span>${resumed?`<span class="book-resume">上次：${esc(last.title)}（${esc((unitOf(last.unit)||{}).title||'')}）</span>`:''}</span><span class="book-go">→</span></a>`}).join('')}</div><div class="notebox">${esc(exam.notice||'')}</div>`}
function renderBook(){const secs=bookSections(book),last=secs.length&&lastSection(book),resumed=last&&state.bookSection[book.id];
 const head=`<section class="hero"><div class="eyebrow">BOOK / 教材</div><h1>${esc(book.title)}</h1>${book.sub?`<p>${esc(book.sub)}</p>`:''}<div class="pillrow"><span class="pill">${esc(book.title)}</span>${secs.length?`<span class="pill">${secs.length} 個單元</span><span class="pill">${qCount(secs)} 題</span>`:'<span class="pill">內容準備中</span>'}</div></section>`;
 if(!secs.length)return `${head}<div class="empty book-empty">這本書的內容還沒有加入。${book.plan&&book.plan.length?`<div class="plan-list">${book.plan.map(p=>`<span>${esc(p)}</span>`).join('')}</div>`:''}<small>把教材頁面拍照或掃描給 Claude，就能整理成和「大滿貫」一樣的題目、答案與解析。</small></div><div class="navrow"><a href="#home">← 回到首頁</a><span></span></div>`;
 return `${head}${resumed?`<a class="resume-card" href="#read/${last.id}"><span>繼續上次的進度</span><b>${esc(last.title)}　${esc(last.range)}</b><small>${esc((unitOf(last.unit)||{}).title||'')} →</small></a>`:''}${bookUnits(book).map(u=>{const us=secs.filter(s=>s.unit===u.id);if(!us.length)return '';return `<div class="sectionbar groupbar"><h2>${esc(u.title)}</h2><span class="hint">${esc(u.sub||'')}</span></div><div class="toc">${us.map(s=>{const nq=questions(s).length;return `<div class="toc-row"><a class="toc-main" href="#read/${s.id}"><b>${esc(s.title)}</b><small>${esc(s.range)} · ${esc(s.english)}${nq?` · ${nq} 題`:''}</small></a>${nq?`<a class="toc-side" href="#analysis/${s.id}">解析 ↗</a>`:''}</div>`}).join('')}</div>`}).join('')}<div class="navrow"><a href="#home">← 回到首頁</a><span></span></div>`}

/* ---------- my words ---------- */
function renderWords(){const all=Object.values(state.words),starred=all.filter(w=>w.star).length;return `<section class="hero"><div class="eyebrow">YOUR WORDS / 通勤的累積</div><h1>我的單字</h1><div class="pillrow"><span class="pill">${all.length} 個查過的字</span><span class="pill">${starred} 個收藏</span></div></section><input class="search" id="wordSearch" placeholder="搜尋英文或繁中詞義…" aria-label="搜尋單字" value="${esc(search)}"><div class="filters"><button data-filter="all" class="${wordFilter==='all'?'active':''}">全部</button><button data-filter="star" class="${wordFilter==='star'?'active':''}">★ 收藏</button><button id="exportWords">匯出單字</button></div><div id="wordList">${wordRows()}</div>`}
function wordRows(){const list=Object.values(state.words).filter(w=>(wordFilter!=='star'||w.star)&&(!search||`${w.word} ${w.meaning}`.toLowerCase().includes(search.toLowerCase()))).sort((a,b)=>b.time-a.time);return list.length?list.map(w=>`<article class="word-row"><div><h3>${text(w.word)}</h3><p>${esc(w.meaning)}</p></div><button class="starbtn" data-star="${esc(w.word.toLowerCase())}" aria-label="${w.star?'取消收藏':'收藏'} ${esc(w.word)}" aria-pressed="${!!w.star}">${w.star?'★':'☆'}</button></article>`).join(''):`<div class="empty">${wordFilter==='star'?'還沒有收藏單字。<br>點單字旁的 ☆ 就能留下重點。':'讓第一個單字，成為這趟路的起點。<br>到題目頁點一下任何英文單字，詞義會停留 2 秒，並自動收進這裡。'}</div>`}

/* ---------- dock positioning / active-question tracking ---------- */
function syncNavHeight(){const nav=$('.bottom'),top=$('.top'),hero=$('#lessonHero'),root=document.documentElement.style;if(nav)root.setProperty('--navh',nav.offsetHeight+'px');const th=top?top.offsetHeight:0;root.setProperty('--toph',th+'px');root.setProperty('--stick',(th+(hero?hero.offsetHeight:0))+'px')}
function syncDockSpace(){const layout=document.querySelector('.layout'),dock=$('#qDock');
 if(dock&&mode==='read'){layout&&(layout.style.paddingBottom=(dock.offsetHeight+40)+'px');document.body.classList.add('has-qdock')}
 else{layout&&(layout.style.paddingBottom='');document.body.classList.remove('has-qdock')}}
function pickActiveKey(){const cards=[...document.querySelectorAll('#main .qcard[id^="q-"]')];if(!cards.length)return null;
 const line=innerHeight*0.38;let best=null,bestDist=Infinity;
 for(const c of cards){const r=c.getBoundingClientRect(),d=Math.abs(r.top-line);if(d<bestDist){bestDist=d;best=c}}
 return best?best.id.slice(2):null}
function markBlank(){document.querySelectorAll('#main .blank.cur').forEach(b=>b.classList.remove('cur'));const hit=qIndex[activeQKey];if(hit&&hit.s===section)document.querySelector(`#main .blank[data-gap="${hit.q.n}"]`)?.classList.add('cur');markPanel(false)}
function refreshDock(){const body=document.querySelector('#qDock .qdock-body');if(body){body.innerHTML=renderDockQuestion(activeQKey);markBlank();syncDockSpace()}markPanel(true)}
/* passage mode: show question k in the dock; optionally bring its blank / passage into view */
function setActive(k,scroll){if(!qIndex[k])return;activeQKey=k;if(dockCollapsed){dockCollapsed=false;const d=$('#qDock');if(d){d.classList.remove('collapsed');const t=$('#qDockToggle');t.querySelector('span').textContent='收起作答區 ▾';t.setAttribute('aria-expanded',true)}}refreshDock();
 if(!scroll)return;const q=qIndex[k].q,target=document.querySelector(`#main .blank[data-gap="${q.n}"]`)||document.getElementById(`p-${section.id}-${q.pidx}`);if(!target)return;
 const r=target.getBoundingClientRect(),stick=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick'))||0,dock=$('#qDock'),bottom=innerHeight-(dock?dock.offsetHeight:0)-(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh'))||0);
 const isBlank=target.classList.contains('blank'),visible=Math.max(120,bottom-stick);
 if(isBlank?(r.top<stick+8||r.bottom>bottom-8):(r.top>bottom-60||r.bottom<stick+60)){lockScrollUntil=Date.now()+1200;window.scrollTo({top:Math.max(0,scrollY+r.top-stick-(isBlank?visible*0.35:12)),behavior:'smooth'})}}
/* passage mode: when a different passage scrolls into view, the dock jumps to that passage's first question */
function passageInView(){const cards=[...document.querySelectorAll('#main .reading-card[data-pidx]')];if(!cards.length)return null;const stick=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stick'))||0,line=stick+innerHeight*0.15;let best=null;
 for(const c of cards){const r=c.getBoundingClientRect();if(r.top<=line)best=c;else break}return best||cards[0]}
let lastPidx=null;
function updateDockOnScroll(){if(mode!=='read'||isSolo(section))return;
 if(isPassageMode(section)){if(Date.now()<lockScrollUntil)return;const card=passageInView();if(!card)return;const pidx=+card.dataset.pidx,cur=qIndex[activeQKey];
  /* with the right-hand panel, only follow the page when a different passage scrolls in, so picking a question in the panel isn't undone */
  if(panelOn()){if(card.getBoundingClientRect().top>innerHeight)return;if(pidx===lastPidx)return;lastPidx=pidx}
  if(cur&&cur.s===section&&cur.q.pidx===pidx)return;
  const first=navList().find(q=>q.pidx===pidx);if(first){activeQKey=qkey(section,first);refreshDock()}return}
 const key=pickActiveKey();if(!key||key===activeQKey)return;activeQKey=key;refreshDock()}

/* ---------- routing / render ---------- */
function unitSwitch(extra=''){const cur=unitOf(section&&section.unit),kinds=KINDS.filter(([k])=>liveUnits(book,k).length),curKind=kindOf(cur),units=liveUnits(book,curKind);if(!units.length)return '';
 const tabs=kinds.length>1?`<div class="kind-tabs" role="tablist">${kinds.map(([k,label])=>{const last=unitOf((state.kindUnit||{})[book.id+'/'+k]),u=last&&last.book===book.id&&kindOf(last)===k&&unitSections(last).length?last:liveUnits(book,k)[0];return `<a role="tab" class="kind-tab ${k===curKind?'active':''}" aria-selected="${k===curKind}" href="${lessonHref(unitEntry(u))}">${label}<small>${liveUnits(book,k).length}</small></a>`}).join('')}</div>`:'';
 return `<nav class="unit-switch ${extra}" aria-label="切換單元">${tabs}<div class="unit-chips">${units.map(u=>`<a class="unit-chip ${u===cur?'active':''}" href="${lessonHref(unitEntry(u))}" title="${esc(u.title)}${u.sub?' · '+esc(u.sub):''}" ${u===cur?'aria-current="true"':''}>${esc(chipLabel(u))}</a>`).join('')}</div></nav>`}
function sidebar(){if(mode==='home')return `<div class="unit-caption">BOOKS / 教材</div>`+books.map((b,i)=>`<a class="chapter" href="#book/${b.id}"><span class="num">${String(i+1).padStart(2,'0')}</span><span><b>${esc(b.title)}</b><small>${esc(b.sub||'')}</small></span></a>`).join('');
 const head=`<a class="chapter back-books" href="#home"><span class="num">⌂</span><span><b>全部書本</b><small>回到首頁換一本</small></span></a><a class="chapter book-title ${mode==='book'?'active':''}" href="#book/${book.id}"><span class="num">▤</span><span><b>${esc(book.title)}</b><small>目錄</small></span></a>`;
 const u=unitOf(section&&section.unit);if(!u)return head;
 return head+unitSwitch()+`<div class="unit-caption">${esc(u.title).toUpperCase()}${u.sub?`<small>${esc(u.sub)}</small>`:''}</div>`+unitSections(u).map((s,i)=>`<a class="chapter ${s===section&&isLesson()?'active':''}" href="${mode==='analysis'?'#analysis':'#read'}/${s.id}"><span class="num">${String(i+1).padStart(2,'0')}</span><span><b>${esc(s.title)}</b><small>${esc(s.range)} · ${esc(s.english)}</small></span></a>`).join('')}
function render(){const parts=location.hash.slice(1).split('/');const r=parts[0];
 mode=['read','analysis','words','book'].includes(r)?r:'home';
 if(mode==='book'){book=bookById(parts[1])||bookById(state.book)||books[0];section=lastSection(book)}
 else if(isLesson()){book=bookById(state.book)||books[0];section=exam.sections.find(s=>s.id===parts[1])||lastSection(book)||exam.sections[0];book=bookOf(section)}
 else{book=bookById(state.book)||books[0];section=lastSection(book)}
 state.book=book.id;if(isLesson()){state.section=section.id;state.bookSection[book.id]=section.id;const u=unitOf(section.unit);if(u){state.unitSection={...(state.unitSection||{}),[u.id]:section.id};state.kindUnit={...(state.kindUnit||{}),[book.id+'/'+kindOf(u)]:u.id}}}persist();
 activeQKey=null;dockCollapsed=false;lastPidx=null;let deep='';
 if(mode==='read'&&parts[2]&&qIndex[section.id+'-'+parts[2]]&&(isSolo(section)||isPassageMode(section))){deep=section.id+'-'+parts[2];const q=qIndex[deep].q;if(!tabItems().includes(q)){state.groupTab[section.id]='all'}if(isSolo(section))state.soloQ={...(state.soloQ||{}),[section.id]:deep};else activeQKey=deep;persist()}
 $('#main').innerHTML=mode==='home'?renderHome():mode==='book'?renderBook():mode==='words'?renderWords():mode==='analysis'?renderAnalysis():renderRead();
 splitClass();$('#chapterList').innerHTML=sidebar();
 document.querySelectorAll('[data-nav]').forEach(a=>{const nav=a.dataset.nav;a.classList.toggle('active',nav===mode||(nav==='home'&&mode==='book'));if(nav==='read'||nav==='analysis')a.href=section?'#'+nav+'/'+section.id:'#book/'+book.id});
 document.title=`${mode==='home'?'首頁':mode==='book'?book.title+' · 目錄':mode==='words'?'我的單字':section.title+' · '+(mode==='analysis'?'解析備課':'題目閱讀')}｜Workbook 隨身讀`;
 syncNavHeight();
 requestAnimationFrame(()=>{syncNavHeight();if(deep){window.scrollTo(0,0);if(isPassageMode(section))setActive(deep,true)}else if(isLesson()&&parts[2]){document.getElementById((mode==='analysis'?'a-':'q-')+section.id+'-'+parts[2])?.scrollIntoView()}else window.scrollTo(0,isLesson()?state.positions[mode+'/'+section.id]||0:0);markBlank();updateDockOnScroll();syncDockSpace()})}
function splitClass(){$('#main').classList.toggle('has-split',mode==='read'&&!!section&&(isPassageMode(section)||isVocabSplit(section)))}
function rerenderHere(){const y=scrollY,ps=$('#qPanel')?.scrollTop;$('#main').innerHTML=mode==='home'?renderHome():mode==='book'?renderBook():mode==='read'?renderRead():mode==='words'?renderWords():renderAnalysis();splitClass();const pn=$('#qPanel');if(pn&&ps!=null)pn.scrollTop=ps;window.scrollTo(0,y);requestAnimationFrame(()=>{syncNavHeight();markBlank();updateDockOnScroll();syncDockSpace()})}
function chooseSection(id){state.section=id;persist();location.hash=mode+'/'+id}
function setTrans(on){state.transOn=on;persist();applySettings();if(isLesson())rerenderHere()}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
 const vl=e.target.closest('[data-kwgo]');if(vl&&!e.target.closest('.starbtn'))kwJump(vl.dataset.kwgo,'passage');const mk=e.target.closest('mark.kw');if(mk)kwJump(mk.dataset.kw,'panel');
 const word=e.target.closest('.word');if(word){e.preventDefault();e.stopPropagation();const raw=word.dataset.word.replaceAll('’',"'"),key=raw.toLowerCase(),d=lookup(raw);clearTimeout(tipTimer);document.querySelector('.word.tapped')?.classList.remove('tapped');word.classList.add('tapped');const tip=$('#wordTip');tip.innerHTML=`<strong>${esc(raw)}${d.phonetic?`<small>/${esc(d.phonetic)}/</small>`:''}</strong>${esc(d.meaning)}`;tip.hidden=false;const rect=word.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(14,Math.min(rect.left,innerWidth-w-14))+'px';tip.style.top=Math.max(10,rect.top>h+20?rect.top-h-9:Math.min(innerHeight-h-90,rect.bottom+9))+'px';tipTimer=setTimeout(()=>{tip.hidden=true;word.classList.remove('tapped')},2000);state.words[key]={word:key,...d,star:state.words[key]?.star||false,time:Date.now()};persist();return}
 const djump=e.target.closest('[data-dock-jump]');if(djump){const k=djump.dataset.dockJump;if(!k)return;
  if(mode==='read'&&isSolo(section)){state.soloQ={...(state.soloQ||{}),[section.id]:k};persist();const box=$('#qSolo');if(box){box.outerHTML=renderSolo()}return}
  if(mode==='read'&&isPassageMode(section)){setActive(k,true);return}
  document.getElementById('q-'+k)?.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(e.target.closest('#overviewBtn')){showOverview=!showOverview;rerenderHere();return}
 const qdt=e.target.closest('#qDockToggle');if(qdt){dockCollapsed=!dockCollapsed;const d=$('#qDock');if(d){d.classList.toggle('collapsed',dockCollapsed);qdt.querySelector('span').textContent=dockCollapsed?'展開作答區 ▴':'收起作答區 ▾';qdt.setAttribute('aria-expanded',!dockCollapsed)}syncDockSpace();return}
 const gap=e.target.closest('[data-gap]');if(gap){e.preventDefault();const k=`${section.id}-${gap.dataset.gap}`;if(mode==='read'&&isPassageMode(section)){setActive(k,false);if(panelOn())flashEl($(`#qPanel .pcard[data-pq="${k}"]`));return}document.getElementById('q-'+k)?.scrollIntoView({behavior:'smooth'});return}
 const gtab=e.target.closest('[data-gtab]');if(gtab){const v=gtab.dataset.gtab;if(!state.groupTab)state.groupTab={};state.groupTab[section.id]=v==='all'?'all':+v;persist();activeQKey=null;rerenderHere();window.scrollTo(0,0);return}
 const dockT=e.target.closest('#dockToggle');if(dockT){const d=$('#bankDock');if(d){d.classList.toggle('collapsed');dockT.setAttribute('aria-expanded',d.classList.contains('collapsed')?'false':'true')}return}
 const opt=e.target.closest('[data-choice]');if(opt){const k=opt.dataset.choice;if(opt.closest('#qPanel'))activeQKey=k;const{q}=qIndex[k],l=opt.dataset.letter;if(q.type==='multi'){const val=state.picks[k]??'';state.picks[k]=(val.includes(l)?val.replace(l,''):val+l).split('').sort().join('')}else state.picks[k]=l;persist();rerenderHere();return}
 const reveal=e.target.closest('[data-reveal]');if(reveal){const k=reveal.dataset.reveal;if(reveal.closest('#qPanel'))activeQKey=k;if(showAll){showAll=false;state.revealed[k]=false}else state.revealed[k]=!state.revealed[k];persist();rerenderHere();return}
 const es=e.target.closest('[data-entry-star]');if(es){const key=es.dataset.entryStar,ent=entryIndex[key],cur=state.words[key];state.words[key]={word:ent.w,meaning:ent.s.join(' ｜ ')||ent.p.map(p=>p[1]).join('；')||ent.n.map(n=>n[1]).join('；'),phonetic:cur?.phonetic||'',star:!cur?.star,time:Date.now()};persist();rerenderHere();return}
 const star=e.target.closest('[data-star]');if(star){const w=state.words[star.dataset.star];if(w){w.star=!w.star;persist();$('#wordList').innerHTML=wordRows()}return}
 const filter=e.target.closest('[data-filter]');if(filter){wordFilter=filter.dataset.filter;rerenderHere();return}
 const close=e.target.closest('[data-close]');if(close){$('#'+close.dataset.close).close();return}
 if(e.target.closest('#openSource')){$('#sourcePages').innerHTML=section.pages.map(n=>{const p=String(n).padStart(2,'0');return `<h3>第 ${n} 頁</h3><img src="assets/page-${n}.jpg" alt="原書第 ${n} 頁掃描" onerror="this.onerror=null;this.src='assets/page-${p}.jpg'">`}).join('');$('#source').showModal()}
 const pc=e.target.closest('#qPanel .pcard');if(pc&&!e.target.closest('button,a,input')){setActive(pc.dataset.pq,true);const n=qIndex[pc.dataset.pq].q.n;flashEl($(`#main .blank[data-gap="${n}"]`));return}
 if(e.target.closest('#exportWords')){const lines=Object.values(state.words).map(w=>`${w.star?'★ ':''}${w.word}\t${w.meaning}`).join('\n');if(!lines)return toast('先查幾個單字，再匯出吧。');const blob=new Blob(['Workbook 我的單字\n\n'+lines],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Workbook_My_Words.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}});
document.addEventListener('change',e=>{const id=e.target.id;if(id==='chapterSelect')chooseSection(e.target.value);if(id==='showAll'){showAll=e.target.checked;rerenderHere()}if(id==='darkToggle'){state.dark=e.target.checked;applySettings();persist()}if(id==='transToggle'||id==='transToggle2')setTrans(e.target.checked)});
document.addEventListener('input',e=>{if(e.target.dataset.draft){state.drafts[e.target.dataset.draft]=e.target.value;persist()}if(e.target.id==='wordSearch'){search=e.target.value;$('#wordList').innerHTML=wordRows()}});
function applySettings(){document.documentElement.style.setProperty('--reading',state.font+'px');document.body.classList.toggle('dark',state.dark);$('#fontValue').textContent=state.font+' px';$('#darkToggle').checked=state.dark;$('#transToggle2').checked=state.transOn}
$('#fontDown').onclick=()=>{state.font=Math.max(16,state.font-1);applySettings();persist()};$('#fontUp').onclick=()=>{state.font=Math.min(26,state.font+1);applySettings();persist()};$('#settingsBtn').onclick=()=>$('#settings').showModal();
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});$('#installBtn').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else{$('#installHelp').style.background='var(--wash)';toast('請依下方說明，從瀏覽器加入主畫面。')}};
window.addEventListener('hashchange',render);
window.addEventListener('scroll',()=>{updateDockOnScroll();clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{if(section&&isLesson()){state.positions[mode+'/'+section.id]=scrollY;persist()}},200)},{passive:true});
window.addEventListener('resize',()=>{syncNavHeight();syncDockSpace()});
function offlineStatus(ready=false){const el=$('#offlineState');el.textContent=ready?'可離線閱讀':navigator.onLine?'正在準備離線…':'目前離線';el.classList.toggle('ready',ready)}
if('serviceWorker'in navigator){navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='offline-ready')offlineStatus(true);if(e.data==='offline-error'){$('#offlineState').textContent='離線快取待重試'}});navigator.serviceWorker.register('sw.js').then(async()=>{await navigator.serviceWorker.ready;const cache=await caches.open(CACHE);offlineStatus(!!(await cache.match(new URL('offline-ready',location.href).href)))}).catch(()=>{$('#offlineState').textContent='僅線上閱讀'})}else $('#offlineState').textContent='僅線上閱讀';
applySettings();render();
