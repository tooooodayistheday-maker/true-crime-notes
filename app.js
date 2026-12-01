(() => {
  const list=document.querySelector('#post-list');
  if(!list)return;
  const search=document.querySelector('#search');
  const filters=[...document.querySelectorAll('[data-filter]')];
  const rows=[...list.querySelectorAll('.post-row')];
  const count=document.querySelector('#result-count');
  const empty=document.querySelector('#empty');
  const prev=document.querySelector('#prev-page');
  const next=document.querySelector('#next-page');
  const pageLabel=document.querySelector('#page-label');
  const extra=new Map();
  let filter='all',page=0,selected=-1,visible=[];
  const normal=s=>s.normalize('NFKC').toLocaleLowerCase('zh-TW');
  function render(){
    const q=normal(search.value.trim());
    const matches=rows.filter(row=>(filter==='all'||row.dataset.region===filter)&&normal(row.dataset.search+' '+(extra.get(row.dataset.id)||'')).includes(q));
    const max=Math.max(1,Math.ceil(matches.length/20));
    page=Math.min(page,max-1);
    rows.forEach(row=>{row.hidden=true;row.classList.remove('selected')});
    visible=matches.slice(page*20,(page+1)*20);visible.forEach(row=>row.hidden=false);
    count.textContent=`找到 ${matches.length} 篇案件／收錄 ${rows.length} 篇`;
    empty.hidden=matches.length>0;
    prev.disabled=page===0;next.disabled=page>=max-1;
    pageLabel.textContent=`第 ${page+1} / ${max} 頁`;
    selected=-1;
  }
  search.addEventListener('input',()=>{page=0;render()});
  filters.forEach(button=>button.addEventListener('click',()=>{
    filter=button.dataset.filter;page=0;
    filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();
  }));
  prev.addEventListener('click',()=>{page--;render();list.scrollIntoView({block:'start'})});
  next.addEventListener('click',()=>{page++;render();list.scrollIntoView({block:'start'})});
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const editing=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable;
    if(e.key==='Escape'&&editing){search.blur();return}
    if(editing)return;
    if(e.key==='/'){e.preventDefault();search.focus();return}
    if((e.key==='j'||e.key==='k')&&visible.length){
      e.preventDefault();selected=Math.max(0,Math.min(visible.length-1,selected+(e.key==='j'?1:-1)));
      rows.forEach(row=>row.classList.remove('selected'));
      visible[selected].classList.add('selected');visible[selected].querySelector('a').focus();
    }
  });
  fetch('./cases.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('資料讀取失敗');return r.json()}).then(data=>{
    data.data.forEach(item=>extra.set(item.id,item.story.join(' ')));render();
  }).catch(()=>{/* The server-rendered list, links and title search remain usable. */});
  render();
})();
