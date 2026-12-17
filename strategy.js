'use strict';
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const profiles = new Map([...accounts,...hongKong,...expansion]
  .filter(a => /^https:\/\/www\.xiaohongshu\.com\/user\/profile\/[a-f0-9]{24}$/.test(a.url))
  .map(a=>[a.key,a]));
const topics = [
 ['录取与奖学金',/录取|錄取|offer|上岸|奖学金|獎學金|考上|斩获|喜报|捷报/i],
 ['择校与避坑',/避坑|避雷|机构.{0,10}(选|靠谱|坑|乱|套路|内幕|倒闭|对比)|靠谱机构|签约|再签|水很深|方案.{0,6}选|选校|择校|院校推荐|慎选/],
 ['职业与趋势',/就业|求职|职业|找工作|高薪岗|工作前景|大厂|红海|行业趋势|前景|薪资|毕业后/],
 ['课程与服务',/招生|报名|招募|开放日|试听|试课|試堂|试堂|试学|集训|夏校|营队|冬令营|工作坊|档期|場地|场地|录音棚|录制|价格|价目|價目|预约|探校|访校|一站式|辅导机构/],
 ['作品与技法',/案例|项目|作品集|草图|技法|示范|教程|拆解|设计灵感|創作|创作|穿透力|配色|发声|技巧|练习|成神|project/i],
 ['品牌与师资',/讲师|硕士导师|資深導師|音乐经历|开业|工作室|关于我们|我們是|这里是|创始人|机构介绍|入驻官宣|专业授课/],
 ['申请规划',/申请|申請|申硕|留学|留學|院校|选科|选课|升学|自招|考研|出愿|攻略|时间线|EJU|DSE|考级|博士|硕士|港硕|备考/i],
 ['课堂与现场',/现代舞|活动回顾|合奏|作品展|日常|音乐会|音樂會|现场|实录|排练|体验|教室|课|畫室|画室|老師|访谈|舞台|vlog|plog|肖像|音乐厅|演出|分享会|展览|学员|白秀/i]
];
const tags = [
 ['交互与游戏',/游戏|交互|虚拟|数媒|数字媒体|新媒体|创意媒体|服务设计|用户体验|人机|\bUX\b|\bUI\b|HCI|CG短片/i],
 ['时尚与服装',/服装|面料|时尚|時尚|珠宝|圣马丁白秀|纺织|服飾/],
 ['舞蹈与戏剧',/舞蹈|跳舞|舞者|芭蕾|现代舞|音乐剧|音樂劇|戏剧|戲劇|编舞/],
 ['音乐与录音',/音乐|音樂|演唱|唱歌|唱功|歌手|声乐|聲樂|琴|鼓手|吉他|作曲|錄音|录音|编曲|美声|伯克利|乐团|乐器|乐理|试镜|歌曲|录歌|歌剧|贝多芬|乐队|钢伴|Berklee/i],
 ['美术与设计',/绘画|繪畫|画室|畫室|素描|画画|美术|美術|插画|纯艺|視藝|视艺|设计|設計|建筑|建筑学|风景园林|平面|视传|动画|视觉|摄影|电影|水彩|油画|雕塑|配色|画展|艺术家|陶艺/],
 ['国际课程',/国际学校|国际生|国际班|国际课程|國際學校|DSE|A[ -]?level|\bIB\b|AP艺术|AP 艺术/i],
 ['留学综合',/留学|留學|升学|申请|申請|选校|艺术生|offer|作品集|硕士|本科|读研|院校|留子|港校|大学|择校|学校|考研|博士|EJU/i]
];
const strategies = [
 ['引导咨询',/开班|学费免|招生|集训|線下課|线下课|出租|上门美术|录制场|录制地点|档期|尋找學生|请进|请把我们推给|报名|预订|预约|招生|招募|试听|试课|試堂|试堂|咨询|立即联系|限时|档期|直接私|欢迎滴滴|价格|优惠|代金券|價目|名额|一站式|体验课|團購|免费评估/, '把服务写具体，让读者知道下一步可以问什么。','发布「深圳福田作品集初评要带什么」，列出适用阶段、所需材料和能获得的反馈。'],
 ['展示成果',/优秀作品|学员作品|作品展|大满贯|通过率|录取|錄取|offer|上岸|奖学金|獎學金|考上|喜报|捷报|斩获|获奖|逆袭/i,'用录取、奖学金或获奖案例呈现结果。','经学生授权，把录取结果和两版修改稿放在一起，标明学生起点和老师参与的部分。'],
 ['影响选择',/预警|选机构|机构现在|哪家强|含金量|方案.{0,5}选|避坑|避雷|套路|内幕|倒闭|水很深|选错|靠谱|对比|怎么选|如何选|如何挑|怎么挑|别被|再签|慎选|差异|区别|到底|值不值|要不要|适合谁|信息差|踩坑|误区|红线|风险|vs|🆚/i,'回应比较方案和签约时的顾虑。','给家长一张试听核对表，列出谁授课、如何反馈、换导师怎么办，并附 AF 的实际流程。'],
 ['建立专业信任',/自招|找工作|高薪岗|细分方向|解釋|研究课题|breakdown|新开.{0,5}专业|配色|客单碎片|教程|解析|技巧|指南|技法|作品集|思路|示范|拆解|干货|干貨|如何|怎么|为什么|解读|辅导|攻略|步骤|流程|教学|案例|项目|练习|规划|準備|准备|方法|要求|建议|时间线|汇总|盘点|申请|审查|揭秘|成神|选校|训练|职业|就业|求职|整理|project/i,'通过方法、项目过程或申请信息展示专业能力。','请导师选一个项目做三分钟讲评，把初稿的问题、修改理由和最终变化放在同一屏。'],
 ['呈现真实体验',/上课|活动回顾|合奏|線下|考试录影|考試錄影|Roomtour|的一天|MV出炉|日常|现场|音乐会|音樂會|实录|排练|演出|教室|体验|课堂|課堂|画室|畫室|探校|访校|Vlog|Plog|打卡|记录|花絮|工作坊|沉浸|环境|校区|带你看|录音棚|参观|錄音室|练舞/i,'用课堂、空间和活动呈现学生能接触到的环境。','拍一段深圳校区周末跟课，从进门到课后反馈，保留一次真实的师生问答。'],
 ['介绍品牌',/关于我们|我們是|我是|工作室|讲师|硕士导师|資深導師|音乐经历|开业|创始人|入驻官宣|这里是|位於|我们来了|我们只做|机构赶紧选|选AF|这家机构|专业指导机构|就在万菱汇|专业授课|SERVICE LIST/i,'通过团队背景、师资和服务范围介绍品牌定位。','让授课教师用一次具体改稿讲清自己教什么、适合谁，并标明深圳的授课方式。'],
 ['吸引兴趣',/亲子活动|圣诞|該看|竟能|拼贴|榜单|特效|灵感|揭秘|诞辰|节日|肖像|故事|艺术家|白秀|热搜|趋势|冷知识|趣味|挑战|你知道|猜猜|如果|颜值|世界会|分享|灵魂|校友|展览/,'借人物、热点或有趣的问题引出专业方向。','用「如果深圳地铁没有文字，怎样指路？」引出交互设计题，再展示学生的观察记录。']
];
const fallback = ['待判断',null,'现有文字不足以判断这组笔记的主要作用。','先核对原帖和评论，再决定是否值得借鉴。'];
const palette = ['#13765b','#3764a1','#a14b2d','#6c549d','#98620d','#147283','#ab4679','#67746f'];
const night = ['#84d4ac','#90bdf9','#f59d7c','#c7abf4','#f0c477','#7ad1dd','#ffacd1','#b3bdb8'];
const compact = matchMedia('(max-width:830px)');
const pick = (rules,title,desc,other) => (rules.find(x=>x[1].test(title)) || rules.find(x=>x[1].test(desc)))?.[0] || other;
let posts=[], selected=['','','',''], view=[], missing=[], limit=20, loaded=false;
const strategiesByName = new Map([...strategies,fallback].map((r,i)=>[r[0],{rule:r,i}]));
const tone = i => (document.documentElement.dataset.theme==='dark'?night:palette)[i%8];
function classify(p,a) {
  const desc = /标题/.test(p.basis) ? '' : p.summary || '';
  return [a.kind,pick(topics,p.title,desc,'其他选题'),pick(tags,p.title,desc,'方向待核'),pick(strategies,p.title,desc,'待判断')];
}
function collect(batches) {
  const unique = new Map();
  function add(p,origin) {
    const a=profiles.get(p.account);
    if(!a || !p.title || !/^[a-f0-9]{24}$/.test(p.id)) return;
    const old=unique.get(p.id);
    if(!old) unique.set(p.id,{...p,a,origins:[origin],dims:classify(p,a)});
    else if(!old.origins.includes(origin)) old.origins.push(origin);
  }
  for(const b of batches) for(const p of b.posts) add(p,'时间轴');
  for(const a of profiles.values()) {
    const id=a.source?.match(/\/explore\/([a-f0-9]{24})/)?.[1];
    if(id) add({id,account:a.key,title:a.title,basis:'档案标题级'},'档案代表笔记');
  }
  posts=[...unique.values()];
}
const count = rows=>new Set(rows.map(p=>p.account)).size;
function inArea(a) {
  const v=$('area').value;
  if(!v) return true;
  if(v==='全国对照') return a.sample==='national';
  if(v==='王老师／老王') return a.matrix==='wang';
  return a.city===v || a.coverage?.split('／').includes(v);
}
function options(){
 const old=$('who').value;
 $('who').replaceChildren(new Option('全部账号',''));
 for(const a of profiles.values()) if(inArea(a)) $('who').add(new Option(a.name+' · '+(a.handle||a.key.slice(-6)),a.key));
 $('who').value=old;
 if($('who').selectedIndex<0) $('who').selectedIndex=0;
}
function filter(){
 const q=$('q').value.trim().toLowerCase(), who=$('who').value, src=$('source').value;
 const pool=[...profiles.values()].filter(a=>inArea(a)&&(!who||a.key===who));
 const keys=new Set(pool.map(a=>a.key));
 const matches=(a,...args)=>[a.name,a.handle,...args].join(' ').toLowerCase().includes(q);
 const subset=posts.filter(p=>keys.has(p.account)&&(!src||p.origins.includes(src)));
 const covered=new Set(subset.map(p=>p.account));
 missing=selected.some(Boolean)?[]:pool.filter(a=>!covered.has(a.key)&&matches(a));
 view=subset.filter(p=>selected.every((v,i)=>!v||v===p.dims[i])&&matches(p.a,p.title,...p.dims,'#'+p.dims[2]));
 limit=20;
 $('overview').textContent=(loaded?'':'时间轴暂不可读，仅展示档案。')+profiles.size+' 个账号中，'+count(posts)+' 个有笔记，共 '+posts.length+' 篇去重样本。';
 $('metrics').innerHTML=[[count(view),'匹配账号'],[view.length,'匹配笔记'],[new Set(view.map(p=>p.dims[3]).filter(x=>x!=='待判断')).size,'策略类型']].map(([n,s])=>'<div class="metric"><b>'+n+'</b>'+s+'</div>').join('');
 $('chosen').innerHTML=selected.map((s,i)=>s?'<button data-dim="'+i+'" data-val="'+esc(s)+'">'+esc(s)+' ×</button>':'').join('');
 expanded=false;graph();compare();rows();
}
function graph(){
 const chart=$('chart');
 chart.replaceChildren();
 $('guide').textContent=compact.matches?'点选组合筛选，条长表示当前笔记占比':'点选节点组合筛选，连线宽度代表笔记数';
 if(!view.length){
   chart.innerHTML='<p class="empty">'+(missing.length?'匹配账号暂无该来源的笔记，见下方账号档案。':'没有符合当前组合的笔记。可移除条件或重置筛选。')+'</p>';
   $('insight').replaceChildren();return;
 }
 const cols=['账号角色','内容选题','分析标签','品牌策略推断'];
 const sets=cols.map((_,d)=>{
   const m=new Map();
   for(const p of view){const v=p.dims[d];m.set(v,(m.get(v)||0)+1)}
   return [...m].sort((a,b)=>b[1]-a[1]);
 });

 delete chart.dataset.hover;
 const scale=153/view.length;
 const nodes=[];
 sets.forEach((set,d)=>{
   const box=document.createElement('div');box.className='col';
   box.innerHTML='<div class="col-label"><b>0'+(d+1)+'</b>'+cols[d]+'</div><div class="nodes"></div>';
   const map=new Map(); nodes.push(map);
   set.forEach(([label,n],i)=>{
     const btn=document.createElement('button');
     btn.className='node';btn.dataset.dim=d;btn.dataset.val=label;
     btn.style.cssText='--tone:'+tone(d===3?strategiesByName.get(label).i:[0,1,5][d])+';--part:'+100*n/view.length+'%;height:'+(32+scale*n)+'px';
     btn.setAttribute('aria-pressed',String(selected[d]===label));
     btn.innerHTML='<span>'+esc(d===0&&count(view)===1?view[0].a.name:(d===2?'#':'')+label)+'</span><b>'+n+'</b>';
     btn.title=(d===0&&count(view)===1?view[0].a.name+' · ':'')+label+' · '+n+' 篇 · '+count(view.filter(p=>p.dims[d]===label))+' 个账号';
     box.lastChild.append(btn);map.set(label,btn);
   });
   chart.append(box);
 });
 const top=sets[3].find(([v])=>v!=='待判断')||sets[3][0];
 const rule=strategiesByName.get(top[0]).rule;
 const note=view.length===1?view[0].a.name+' · '+view[0].title:count(view)===1?view[0].a.name+' · '+rule[2]:rule[2];
 $('insight').innerHTML='<div><strong>'+esc(top[0])+'　'+top[1]+' / '+view.length+' 篇</strong><p>'+esc(note)+'</p></div><div><span class="suggest">AF 选题建议</span><p>'+esc(rule[3])+'</p></div>';
 if(compact.matches)return;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('aria-hidden','true');chart.prepend(svg);
 const base=chart.getBoundingClientRect(), edges=[];
 const rects=nodes.map(col=>new Map([...col].map(([name,btn])=>[name,btn.getBoundingClientRect()])));
 // Stack each note once on each side of its node. Fixed padding leaves room for small counts.
 const thickness=150/view.length;
 for(let d=0;d<3;d++){
   const ends=new Map();
   for(const [s,left] of rects[d]){
     let y=left.top-base.top+left.height/2-view.filter(p=>p.dims[d]===s).length*thickness/2;
     for(const [e,right] of rects[d+1]){
       const group=view.filter(p=>p.dims[d]===s&&p.dims[d+1]===e);
       if(!group.length)continue;
       let z=ends.get(e)??right.top-base.top+right.height/2-view.filter(p=>p.dims[d+1]===e).length*thickness/2;
       const x=left.right-base.left,x2=right.left-base.left,m=(x+x2)/2;
       for(const [strategy,{i}] of strategiesByName){
         const items=group.filter(p=>p.dims[3]===strategy);
         if(!items.length)continue;
         const w=items.length*thickness,path=document.createElementNS(ns,'path');
         path.setAttribute('fill',tone(i));
         path.setAttribute('d','M'+x+' '+y+' C'+m+' '+y+' '+m+' '+z+' '+x2+' '+z+' v'+w+' C'+m+' '+(z+w)+' '+m+' '+(y+w)+' '+x+' '+(y+w)+' Z');
         svg.append(path);edges.push({items,path});y+=w;z+=w;
       }
       ends.set(e,z);
     }
   }
 }
 nodes.forEach((map,d)=>map.forEach((btn,v)=>{
   function highlight(){
     chart.dataset.hover='1';
     edges.forEach(({items,path})=>path.classList.toggle('lit',items.some(p=>p.dims[d]===v)));
   }
   btn.onmouseenter=btn.onfocus=highlight;
   btn.onmouseleave=btn.onblur=()=>delete chart.dataset.hover;
 }));
}
function accountCell(a){
 return '<div><button class="who" data-id="'+a.key+'">'+esc(a.name)+'</button><div class="meta">'+esc(a.city||(a.coverage?'覆盖'+a.coverage:'地区待核'))+' · '+esc(a.kind)+' · <a href="index.html#account-'+a.key+'">档案 ↗</a></div></div>';
}
let expanded=false;
function compare(){
 const byAccount=new Map();
 for(const p of view){
   if(!byAccount.has(p.account))byAccount.set(p.account,[]);
   byAccount.get(p.account).push(p);
 }
 const groups=[...byAccount.values()].sort((a,b)=>b.length-a.length);
 const freq=(group,d)=>{const m=new Map();for(const p of group)m.set(p.dims[d],1+(m.get(p.dims[d])||0));return [...m].sort((a,b)=>b[1]-a[1])};
 $('compare').hidden=!groups.length;
 $('compare-list').innerHTML=groups.slice(0,expanded?groups.length:6).map(group=>{
   const a=group[0].a, mix=freq(group,3);
   const line=mix.map(([s,n])=>'<span style="flex:'+n+';background:'+tone(strategiesByName.get(s).i)+'"></span>').join('');
   const desc=mix.map(([s,n])=>s+' '+n+' 篇').join(' · ');
   return '<div class="compare-row">'+accountCell(a)+'<div><b>'+esc(freq(group,1)[0][0])+'</b><div class="meta">#'+esc(freq(group,2)[0][0])+'</div></div><div class="mix" title="'+esc(desc)+'"><div class="mix-bar" role="img" aria-label="'+esc(desc)+'">'+line+'</div><div class="meta">'+esc(mix[0][0])+' · '+mix[0][1]+' / '+group.length+' 篇</div></div></div>';
 }).join('');
 $('expand').hidden=groups.length<=6;
 $('expand').textContent=expanded?'收起对照':'展开全部 '+groups.length+' 个账号';
}
$('expand').onclick=()=>{expanded=!expanded;compare();if(!expanded)$('compare').scrollIntoView()};
function rows(){
 const all=[...view,...missing];
 $('total').textContent=count(view)+' 个账号 · '+view.length+' 篇笔记'+(missing.length?' · '+missing.length+' 个账号暂无对应笔记':'');
 $('rows').innerHTML=all.slice(0,limit).map(p=>{
   if(!p.dims)return '<article class="row">'+accountCell(p)+'<div class="meta">当前来源暂无笔记</div><span class="meta">策略待核</span></article>';
   return '<article class="row">'+accountCell(p.a)+'<div><a href="https://www.xiaohongshu.com/explore/'+p.id+'" target="_blank" rel="noopener">'+esc(p.title)+' ↗</a><div class="meta">'+esc([p.origins.join(' / '),p.dateLabel,p.basis].filter(Boolean).join(' · '))+'</div></div><div class="route">'+p.dims.slice(1).map((v,i)=>'<button class="chip" data-dim="'+(i+1)+'" data-val="'+esc(v)+'">'+esc((i===1?'#':'')+v)+'</button>').join('')+'</div></article>';
 }).join('');
 $('more').hidden=limit>=all.length;
}
$('more').onclick=()=>{limit+=20;rows()};
function resetDims(){selected.fill('');filter()}
$('clear').onclick=()=>{for(const id of ['area','q','who','source'])$(id).value='';options();resetDims()};
$('area').onchange=()=>{$('who').value='';options();resetDims()};
$('who').onchange=$('source').onchange=resetDims;
$('q').oninput=filter;
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-dim],[data-id]');
 if(!btn)return;
 if(btn.dataset.id){$('who').value=btn.dataset.id;$('q').value='';resetDims()}
 else{
   const {dim,val}=btn.dataset;
   selected[dim]=selected[dim]===val?'':val;filter();
   const updated=[...document.querySelectorAll('#chart .node')].find(b=>b.dataset.dim===dim&&b.dataset.val===val);
   updated?.focus({preventScroll:true});
 }
 if(btn.closest('.row')||btn.classList.contains('chip')||btn.classList.contains('who'))document.querySelector('.toolbar').scrollIntoView();
});
let frame;
const redraw=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{graph();compare()})};
window.addEventListener('resize',redraw);
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
$('rule-list').textContent='品牌策略按以下顺序匹配，先看标题，再看摘要。'+strategies.map(r=>r[0]+'（'+r[1].source.split('|').slice(0,3).join('、')+'等）').join('、')+'。未匹配时标为待判断。';
options();
const wanted=new URLSearchParams(location.search).get('account');
if(profiles.has(wanted)) $('who').value=wanted;
fetch('timeline.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
 if(data.version!==1||!Array.isArray(data.batches))throw Error();
 collect(data.batches);loaded=true;
}).catch(()=>collect([])).finally(filter);
})();
