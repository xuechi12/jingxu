
(function(){
  const $ = (s, r) => (r||document).querySelector(s);
  const $$ = (s, r) => Array.from((r||document).querySelectorAll(s));

  const CATS = ['上装','下装','外套','连衣裙','鞋履','包袋','配饰','帽子'];
  const SUBS = {'上装':['针织衫','衬衫','T恤','背心'],'下装':['西裤','牛仔裤','半身裙'],'外套':['风衣','大衣','西装'],'连衣裙':['针织连衣裙','衬衫裙'],'鞋履':['平底鞋','帆布鞋','乐福鞋'],'包袋':['托特包','斜挎包'],'配饰':['丝巾','耳环'],'帽子':['贝雷帽']};

  const ITEMS = [
    {id:'knit',n:'灰色针织衫',short:'灰针织',cat:'上装',slot:'top',worn:14,last:'11.28',price:520,sub:'针织衫',color:'灰',tag:'常穿',img:'g1',cell:[1,0]},
    {id:'shirt',n:'白色棉衬衫',short:'白衬衫',cat:'上装',slot:'top',worn:9,last:'11.21',price:380,sub:'衬衫',color:'白',tag:'常穿',img:'g1',cell:[0,0]},
    {id:'trousers',n:'黑色西裤',short:'黑西裤',cat:'下装',slot:'bottom',worn:22,last:'11.30',price:420,sub:'西裤',color:'黑',tag:'常穿',img:'g1',cell:[0,1]},
    {id:'trench',n:'米色风衣',short:'米色风衣',cat:'外套',slot:'outer',worn:5,last:'11.16',price:1280,sub:'风衣',color:'米',tag:'闲置',img:'g1',cell:[1,1]},
    {id:'bag',n:'棕色托特包',short:'棕色托特',cat:'包袋',slot:'acc',worn:31,last:'11.30',price:690,sub:'托特包',color:'棕',tag:'常穿',img:'g1',cell:[2,0]},
    {id:'flats',n:'黑色平底鞋',short:'黑平底',cat:'鞋履',slot:'shoes',worn:18,last:'11.30',price:560,sub:'平底鞋',color:'黑',tag:'常穿',img:'g1',cell:[2,1]},
    {id:'jeans',n:'浅蓝直筒牛仔',short:'浅蓝牛仔',cat:'下装',slot:'bottom',worn:11,last:'11.24',price:390,sub:'直筒牛仔',color:'浅蓝',tag:'常穿',img:'g2',cell:[0,0]},
    {id:'dress',n:'黑色针织裙',short:'黑针织裙',cat:'连衣裙',slot:'top',worn:4,last:'11.09',price:760,sub:'针织连衣裙',color:'黑',tag:'闲置',img:'g2',cell:[0,1]},
    {id:'coat',n:'驼色大衣',short:'驼色大衣',cat:'外套',slot:'outer',worn:1,last:'11.02',price:1680,sub:'大衣',color:'驼',tag:'闲置',img:'g2',cell:[1,0]},
    {id:'sneakers',n:'白色帆布鞋',short:'白帆布',cat:'鞋履',slot:'shoes',worn:16,last:'11.27',price:320,sub:'帆布鞋',color:'白',tag:'常穿',img:'g2',cell:[1,1]},
    {id:'scarf',n:'灰绿丝巾',short:'灰绿丝巾',cat:'配饰',slot:'acc',worn:7,last:'11.18',price:180,sub:'丝巾',color:'灰绿',tag:'常穿',img:'g2',cell:[2,0]},
    {id:'vest',n:'米白针织背心',short:'米白背心',cat:'上装',slot:'top',worn:3,last:'10.28',price:290,sub:'针织背心',color:'米白',tag:'闲置',img:'g2',cell:[2,1]},
    {id:'hat',n:'黑色羊毛贝雷帽',short:'黑贝雷',cat:'帽子',slot:'hat',worn:2,last:'11.20',price:260,sub:'贝雷帽',color:'黑',tag:'闲置',img:'g2',cell:[2,0]}
  ];

  /* 衣橱存本机：第一次进来看到的是示例，之后以你自己的为准 */
  function saveItems(){
    try { localStorage.setItem('jx_items', JSON.stringify(ITEMS)); } catch(e){}
  }
  try {
    const saved = JSON.parse(localStorage.getItem('jx_items') || 'null');
    if (Array.isArray(saved) && saved.length){
      ITEMS.length = 0;
      saved.forEach(x => ITEMS.push(x));
    }
  } catch(e){}

  /* ---------------- 狸奴 · 会饿、也会跟着你变好看的那只猫 ----------------
     线描，一条酒红项圈。五层模样由"你穿得怎么样"决定，饿不饿由"多久没照看"决定。
     不推送、不催命：你不来，它只是缩在角落。 */
  const PET_KEY = 'jx_pet';
  const PET_TIERS = [
    {n:'素猫', need:0,  d:'一条素项圈。什么都没添。'},
    {n:'系铃', need:4,  d:'项圈上添了一颗小铃，走起来有声音。'},
    {n:'点朱', need:10, d:'额上一点朱砂，是被人认真梳过毛的样子。'},
    {n:'卷尾', need:20, d:'尾巴卷成一个钩，坐得比从前稳。'},
    {n:'矜贵', need:36, d:'它有了自己的一块小垫子。'}
  ];

  function dayIdx(ts){
    const d = new Date(ts); d.setHours(0,0,0,0);
    return Math.round(d.getTime() / 86400000);
  }
  function petState(){
    let p = null;
    try { p = JSON.parse(localStorage.getItem(PET_KEY) || 'null'); } catch(e){}
    if (!p || !p.born){ p = {born: Date.now(), fed: 0, comb: 0, last: Date.now(), care: 0}; savePet(p); }
    if (!p.care) p.care = 0;
    return p;
  }
  function savePet(p){ try { localStorage.setItem(PET_KEY, JSON.stringify(p)); } catch(e){} }

  /* 连续记了几天：图鉴里最近一段没断的日子 */
  function streakDays(){
    const days = [...new Set(state.wears.map(w => w.d))].map(mdToDate).filter(Boolean)
      .map(d => dayIdx(d.getTime())).sort((a,b) => b-a);
    if (!days.length) return 0;
    const today = dayIdx(Date.now());
    let n = 0, cur = (days[0] === today || days[0] === today - 1) ? days[0] : null;
    if (cur === null) return 0;
    for (const d of days){ if (d === cur){ n++; cur--; } else if (d < cur) break; }
    return n;
  }
  /* 模样：只看你打扮得怎么样。记的套数 + 连续天数加成 */
  function petTier(){
    const sets = state.wears.length;
    const streak = streakDays();
    const score = sets + Math.max(0, streak - 1) * 2;
    let i = 0;
    PET_TIERS.forEach((t, k) => { if (score >= t.need) i = k; });
    return {i, score, sets, streak, n: PET_TIERS[i].n, d: PET_TIERS[i].d,
            next: PET_TIERS[i + 1] || null};
  }
  /* 饿：按"上次喂"到今天的天数算。0 饱，1 还行，2–3 有点饿，4–6 饿，7+ 缩着 */
  function petHunger(){
    const p = petState();
    const base = p.fed || dayIdx(p.born);
    const days = Math.max(0, dayIdx(Date.now()) - base);
    const careDays = Math.max(1, dayIdx(Date.now()) - dayIdx(p.born) + 1);
    let mood = 'sat', line = '', hint = '';
    if (days <= 0){ line = '今天吃过了，正趴着消食。'; }
    else if (days === 1){ line = '昨天的饭，还没到点。'; }
    else if (days <= 3){ mood = 'hungry'; line = `已经 ${days} 天没喂了，它蹲在碗边看你。`; hint = '它有点饿了'; }
    else if (days <= 6){ mood = 'hungry'; line = `饿了 ${days} 天，叫声都轻了。`; hint = '它饿了'; }
    else { mood = 'hungry'; line = `饿了 ${days} 天，缩在角落里，尾巴收着。`; hint = '饿了很久'; }
    return {days, mood, line, hint, careDays};
  }
  function petAff(){ const p = petState(); return Math.min(100, Math.round(p.care * 4)); }
  function petDays(){ const p = petState(); return Math.max(1, dayIdx(Date.now()) - dayIdx(p.born) + 1); }

  /* 两只姿态的零件，装饰按层级往上叠 */
  const PET_TAIL_LOW = `<path d="M70 104c16 0 25-9 25-20 0-7-4.5-11-10-11" stroke-width="2.6"/>`;
  const PET_TAIL_CURL = `<path d="M70 104c17 1 27-6 27-17 0-8-6-13-13-12-5 .7-7.5 4-6.5 7.5" stroke-width="2.6"/>
      <path d="M77.5 82.5c-1.5 2.6-.6 5.6 2 6.8" stroke-width="2.2"/>`;
  /* 耳朵是可换的：猫、狐、兔共用一副身子 */
  const PET_EARS = {
    cat: `<g class="pear"><path d="M39.5 31.5 35 18l13.6 7.2" fill="var(--pet-fill,#F4F1E9)"/><path class="pearin" d="M41 30 38.4 21.6l8 4.3"/></g>
      <g class="pear"><path d="M66.5 31.5 71 18 57.4 25.2" fill="var(--pet-fill,#F4F1E9)"/><path class="pearin" d="M65 30 67.6 21.6l-8 4.3"/></g>`,
    fox: `<g class="pear"><path d="M38.5 34 30.5 12.5l18 8.8" fill="var(--pet-fill,#F4F1E9)"/><path class="pearin" d="M39 31.5 34.5 18.5l11 5.4"/></g>
      <g class="pear"><path d="M67.5 34 75.5 12.5l-18 8.8" fill="var(--pet-fill,#F4F1E9)"/><path class="pearin" d="M67 31.5 71.5 18.5l-11 5.4"/></g>`,
    rabbit: `<g class="pear"><ellipse cx="43" cy="19.5" rx="5" ry="15" transform="rotate(-10 43 19.5)" fill="var(--pet-fill,#F4F1E9)"/><path class="pearin" d="M43 30.5c-1-7-1-14 0-19"/></g>
      <g class="pear"><ellipse cx="63" cy="19.5" rx="5" ry="15" transform="rotate(10 63 19.5)" fill="var(--pet-fill,#F4F1E9)"/><path class="pearin" d="M63 30.5c1-7 1-14 0-19"/></g>`
  };
  const PET_SIT_BASE = `
    <g class="ptail">__TAIL__</g>
    <g class="pbody">
      <path d="M43 68c-8 9-12 20-12 31 0 4 3 5 22 5s22-1 22-5c0-11-4-22-12-31" fill="var(--pet-fill,#F4F1E9)"/>
      __EARS__
      <circle class="phead" cx="53" cy="45" r="20" fill="var(--pet-fill,#F4F1E9)"/>
      <g class="peyec"><path d="M45.6 45c1.3 1.7 3.5 1.7 4.8 0"/><path d="M55.6 45c1.3 1.7 3.5 1.7 4.8 0"/></g>
      <g class="peyeo"><ellipse cx="48" cy="45" rx="2.5" ry="3.1" fill="currentColor" stroke="none"/><ellipse cx="58" cy="45" rx="2.5" ry="3.1" fill="currentColor" stroke="none"/><circle cx="48.9" cy="43.9" r=".9" fill="var(--pet-fill,#F4F1E9)" stroke="none"/><circle cx="58.9" cy="43.9" r=".9" fill="var(--pet-fill,#F4F1E9)" stroke="none"/></g>
      <path d="M51.6 51.4l1.5 1.6 1.5-1.6"/>
      <path d="M53.1 53v1.8c-.9 1.2-2.4 1.5-3.6.9M53.1 54.8c.9 1.2 2.4 1.5 3.6.9"/>
      <g class="pwhisk"><path d="M31 48.5h-6.5M31.5 52.5l-6 2.4M75 48.5h6.5M74.5 52.5l6 2.4" stroke-opacity=".4"/></g>
      <path d="M41.5 61.5c7.5 2.6 16 2.6 23.5 0" stroke="#7B3B33" stroke-width="1.8"/>
    </g>`;
  const PET_SLEEP_BASE = `
    <ellipse cx="64" cy="84" rx="29" ry="20" fill="var(--pet-fill,#F4F1E9)"/>
    <g class="phead2">
      <circle cx="38" cy="72" r="16" fill="var(--pet-fill,#F4F1E9)"/>
      <path d="M26.5 61.5 23.5 49l11.5 6"/>
      <path d="M48 61 51 49l-11 6"/>
      <path d="M32.5 71.5c1.2 1.6 3.2 1.6 4.4 0"/>
      <path d="M41.5 71.5c1.2 1.6 3.2 1.6 4.4 0"/>
      <path d="M37 77.5l1.4 1.4 1.4-1.4"/>
      <path d="M29 84c5.4 2.2 11 2.2 16 0" stroke="#7B3B33" stroke-width="1.7"/>
    </g>
    <path class="ptail2" d="M86 96c8-2 13-7 12-13" stroke-width="2.6"/>`;

  /* 装饰：铃 → 朱砂 → 踏雪 → 垫子 */
  function petDeco(tier){
    const d = [];
    if (tier >= 1) d.push(`<circle class="pbell" cx="53.2" cy="68" r="3.1" fill="#7B3B33" stroke="none"/><path d="M53.2 66.8v1.2" stroke="#F4F1E9" stroke-width=".8"/>`);
    if (tier >= 2) d.push(`<circle class="pdot" cx="53" cy="33" r="2.2" fill="#7B3B33" stroke="none"/>`);
    return d.join('');
  }

  function petInner(mood, tier, kind){
    if (mood === 'sleep'){
      return `${tier >= 4 ? `<rect class="pcushion" x="22" y="94" width="80" height="14" rx="7"/>` : ''}${PET_SLEEP_BASE}` +
        `${tier >= 1 ? `<circle class="pbell" cx="37" cy="86.4" r="2.4" fill="#7B3B33" stroke="none"/>` : ''}`;
    }
    const sit = PET_SIT_BASE.replace('__TAIL__', tier >= 3 ? PET_TAIL_CURL : PET_TAIL_LOW)
      .replace('__EARS__', PET_EARS[kind] || PET_EARS.cat);
    return `${tier >= 4 ? `<rect class="pcushion" x="20" y="97" width="68" height="15" rx="7.5"/>` : ''}${sit}${petDeco(tier)}`;
  }

  function petSvg(mood, cls, opt){
    const o = opt || {};
    const tier = (o.tier == null) ? petTier().i : o.tier;
    const sleepy = mood === 'sleep';
    const hungry = mood === 'hungry' && !sleepy;
    const extra = (tier >= 3) ? ' pfelt' : '';
    const p0 = petState();
    if (p0.drawn && !o.kind){
      const kd = ['pet','drawn', cls || '', hungry ? 'hungry' : '', p0.died ? 'gone' : ''].filter(Boolean).join(' ');
      return `<span class="${kd}"${o.tap ? ' data-act="petSheet" role="button" tabindex="0" aria-label="' + v3PetName() + '"' : ' aria-hidden="true"'}>` +
        `<img class="petimg" src="${p0.drawn}" alt="">` + (hungry && o.badge ? `<i class="pbadge">饿</i>` : '') + `</span>`;
    }
    const svg = petInner(sleepy ? 'sleep' : 'sit', tier, o.kind || p0.kind);
    const k = ['pet', cls || '', sleepy ? 'asleep' : '', hungry ? 'hungry' : '', extra].filter(Boolean).join(' ');
    return `<span class="${k}"${o.tap ? ' data-act="petSheet" role="button" tabindex="0" aria-label="狸奴"' : ' aria-hidden="true"'}>` +
      `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>` +
      (hungry && o.badge ? `<i class="pbadge">饿</i>` : '') + `</span>`;
  }

  /* 页面里写死的 <svg data-pet="sit|sleep"> 占位，进站时统一填成狸奴 */
  function paintPets(root){
    (root || document).querySelectorAll('[data-pet]').forEach(svg => {
      const p0 = petState();
      if (p0.drawn){
        const span = svg.closest('.pet');
        if (span){ span.innerHTML = `<img class="petimg" src="${p0.drawn}" alt="">`; }
        return;
      }
      if (svg.innerHTML.trim()) return;
      svg.innerHTML = petInner(svg.dataset.pet === 'sleep' ? 'sleep' : 'sit', petTier().i, p0.kind);
    });
  }

  const LOOKS = [
    {id:'A',no:'271',temp:'22° · 通勤',pieces:['knit','trousers','flats','bag'],
     whys:['一件针织够暖','灰和棕不打架','不用熨'],
     note:'四件都在你的衣橱里，不用买新的。', tone:'松弛'},
    {id:'B',no:'272',temp:'19° · 开会',pieces:['shirt','trench','trousers','flats'],
     whys:['肩线能撑住','风衣挡风','黑和米不出错'],
     note:'这件风衣只穿过 5 次，今天就让它出门。', tone:'利落'},
    {id:'C',no:'273',temp:'17° · 晚上',pieces:['dress','coat','sneakers','scarf'],
     whys:['裙子配球鞋，走路方便','丝巾提一点颜色','大衣够厚'],
     note:'驼色大衣 3 周没穿，今天 17°，可以出门。', tone:'温柔'}
  ];

  const TONE2LOOK = {松弛:0, 利落:1, 温柔:2, 有精神:1};
  const MOOD_BASE = ['松弛','利落','温柔','有精神'];
  const SCENES = ['客户','老板','同事','朋友','约会','独处'];
  function sceneNote(s){
    return ({
      '客户':'见客户：整套收在两色以内，别让对方先看见图案。',
      '老板':'见老板：肩线和领口要清楚，别让整套看起来太软。',
      '同事':'见同事：日常感就够，不必今天最正式。',
      '朋友':'见朋友：可以松一点，鞋舒服比好看重要。',
      '约会':'约会：留一处亮点就够，别让全身都在说话。',
      '独处':'今天不用给谁看，舒服就行。'
    })[s] || '';
  }

  /* 求助区不预置任何人的求助：没有人发，就空着。
     假倒计时、假方案数最能骗人，这里一律不给。 */
  let REQUESTS = [];


  const QUIZ = [
    {q:'你在求助下收到一条留言：「这条裙子显胖」。你会怎么处理？',
     opts:['回她「你才胖」，把话顶回去','点「不舒服」并举报，不评价回去','删掉自己的求助，以后不问了'],
     a:1, why:'评价身体是越界的。点「不舒服」并举报就够了，不需要回骂，也不需要删掉自己的求助。'},
    {q:'楼主只放了 6 件，你想说「配那双新买的靴子更好」。',
     opts:['直接推荐那双靴子，确实更好看','用她给出的 6 件再拼一套','私信她要链接，帮她买一双'],
     a:1, why:'求助里只能用手上有的。推荐新衣会把「帮我选」变成「劝我买」，这是这里最不受欢迎的事。'},
    {q:'姐妹给你出了一套很好的方案，你想发到闺蜜群。',
     opts:['截图发群里，反正没露脸','先征得她同意，再发出去','不发原图，但可以口述搭配'],
     a:2, why:'方案图带隐形水印，求助 24 小时收回。不外传是底线，口述思路不涉及她的衣橱。'}
  ];

  const FEED = [
    {id:0, who:'阿岚', letter:'岚', city:'深圳', h:'163cm', t:'示例 · 昨天', pieces:['knit','trousers','flats','bag'], why:'通勤最省事的一套：灰针织配黑西裤，鞋和平底包都收在同一色里，开会也不用换。', save:0, copy:0, mine:false},
    {id:1, who:'南风', letter:'南', city:'深圳', h:'158cm', t:'示例 · 今天', look:'A', why:'西裤换成直筒，鞋换成平底，走一天都不累。', save:0, copy:0},
    {id:2, who:'阿栗', letter:'栗', city:'广州', h:'165cm', t:'示例 · 今天', look:'C', why:'裙子外面加件大衣，晚上风大也不怕。', save:0, copy:0},
    {id:3, who:'Momo', letter:'M', city:'上海', h:'170cm', t:'示例 · 今天', look:'B', why:'开会只把平底换成乐福，其他一件没动。', save:0, copy:0}
  ];

  const BUDDIES = [
    {i:0,name:'林一',cat:'搭配',role:'搭配师',meta:'衣橱诊断 · 通勤 3 套 · 深圳',price:'¥168 / 次',letter:'林',service:'先看你的衣橱，再按“今天想看起来怎样”出三套。线上或线下都可以，不推销、不带货、不拍照。',mode:'深圳 · 线上/线下'},
    {i:1,name:'Nina',cat:'搭配',role:'搭配师',meta:'通勤搭配 · 前买手助理 · 线上',price:'¥120 / 次',letter:'N',service:'偏通勤和见客户的搭配，擅长把旧衣服重新排队；不推荐新衣，只用手上有的。',mode:'线上'},
    {i:2,name:'阿岚',cat:'搭配',role:'搭配师',meta:'小个子改比例 · 周末 3 套 · 深圳',price:'¥198 / 次',letter:'岚',service:'小个子比例调整：腰线、裤长、鞋裤同色。先看衣橱，再给三套能直接穿的。',mode:'深圳 · 线上/线下'},
    {i:3,name:'苏禾',cat:'收纳',role:'收纳师',meta:'衣橱整理 · 上门 3 小时 · 深圳',price:'¥299 / 次',letter:'苏',service:'把当季衣服全部拿出来，按穿频率、场合和颜色分区；不扔东西，只做你看得见、能维持的分区。',mode:'深圳 · 上门'},
    {i:4,name:'阿简',cat:'收纳',role:'衣橱整理师',meta:'换季收纳 · 租房小空间 · 深圳',price:'¥199 / 次',letter:'简',service:'针对小户型做换季收纳：当季挂着、过季收箱，给每类衣服一个固定位置，不买新的收纳盒。',mode:'深圳 · 上门'},
    {i:5,name:'陈默',cat:'形象',role:'形象顾问',meta:'风格定位 · 10 年经验 · 线上',price:'¥399 / 次',letter:'陈',service:'不从“你该穿什么”开始，先排除你不想再穿的衣服，再定 3 个能重复用的风格方向。',mode:'线上'},
    {i:6,name:'小满',cat:'妆发',role:'发型师',meta:'剪发/造型 · 不推销办卡 · 深圳',price:'¥168 / 次',letter:'满',service:'先看你的领口和发量，再剪；不办卡、不推销护理套餐。可以带图，但会按你的头发条件调整。',mode:'深圳 · 到店'},
    {i:7,name:'阿柚',cat:'妆发',role:'化妆师',meta:'日常妆/古风妆 · 上门 · 深圳',price:'¥299 / 次',letter:'柚',service:'日常妆、约会妆、古风妆都可以；只用你现有的化妆品，也可以帮你筛掉不适合的。',mode:'深圳 · 上门'},
    {i:8,name:'青禾',cat:'妆发',role:'古风妆造师',meta:'汉服/古风妆发 · 含发冠 · 深圳',price:'¥499 / 次',letter:'青',service:'按朝代和衣服做妆发：唐制花钿、宋制珍珠、明制端庄都可；发冠和假发包可自带或租。',mode:'深圳 · 上门/到店'},
    {i:9,name:'周周',cat:'改衣',role:'改衣师',meta:'旧衣改版 · 裤长/腰围 · 深圳',price:'¥80 起',letter:'周',service:'裤长、腰围、肩线、袖长；先看版型再报价。能改的才接，不劝你把衣服改废。',mode:'深圳 · 到店'},
    {i:10,name:'叶子',cat:'洗护',role:'洗护师',meta:'羊毛/真丝/羽绒 · 上门取送 · 深圳',price:'¥50 起',letter:'叶',service:'按面料分类洗护：羊毛、真丝、羽绒、鞋包；上门取送，洗坏了照价赔。',mode:'深圳 · 上门取送'}
  ];
  const BUDDY_CATS = [['all','全部'],['搭配','搭配'],['收纳','收纳整理'],['形象','形象顾问'],['妆发','妆发'],['改衣','改衣'],['洗护','洗护']];
  const ARCHIVE_COLORS = [
    {n:'燕麦', hex:'#D8CDBA'}, {n:'墨黑', hex:'#26231F'}, {n:'胭脂', hex:'#7B3B33'},
    {n:'雾灰', hex:'#B9B5AA'}, {n:'牛仔蓝', hex:'#71818F'}, {n:'白', hex:'#E8E3D8'},
    {n:'米', hex:'#D6C7AE'}, {n:'棕', hex:'#8A5C46'}, {n:'驼', hex:'#B49A7D'},
    {n:'浅蓝', hex:'#8E9CA8'}, {n:'灰绿', hex:'#8A998C'}
  ];
  const HAIR = [
    {n:'锁骨发',cat:'mid',t:'5 分钟',fit:'下颌线柔和 · 细软发',why:'发尾落在锁骨上，配高领不闷，配圆领也不空。',how:'跟理发师说：长度到锁骨，发尾做一点内扣，不要打薄。',glyph:'锁',img:'h-bob'},
    {n:'低马尾',cat:'mid',t:'3 分钟',fit:'后颈线条 · 通勤',why:'留两缕碎发，不贴头皮。配衬衫和针织都干净。',how:'跟理发师说：层次留在耳前，扎起来不要露出大面积头皮。',glyph:'低',img:'h-pony'},
    {n:'法式刘海',cat:'mid',t:'6 分钟',fit:'额头偏高 · 发量中等',why:'刘海到眉毛下方，别剪太厚。风一吹也不会分成两截。',how:'跟理发师说：中间薄、两边长，能别到耳后。',glyph:'法',img:'h-bangs'},
    {n:'齐耳短发',cat:'short',t:'5 分钟',fit:'短颈 · 圆领',why:'把脖颈露出来，配高领也不堆。',how:'跟理发师说：耳下 1–2cm，后颈不要推太高，发尾保留一点重量。',glyph:'齐'},
    {n:'法式短发',cat:'short',t:'8 分钟',fit:'方领 · 衬衫',why:'层次落在颧骨下方，配衬衫有呼吸感。',how:'跟理发师说：长度到下巴，耳前留碎发，后脑不要剪太薄。',glyph:'短'},
    {n:'精灵短发',cat:'short',t:'5 分钟',fit:'长颈 · 发质偏硬',why:'短，但不要把两侧推光。',how:'跟理发师说：头顶留 3–4cm，侧边盖住耳上，后颈自然过渡。',glyph:'精'},
    {n:'狼尾',cat:'short',t:'10 分钟',fit:'中长脸 · 发量偏多',why:'上面蓬、后面长，配皮衣或牛仔。',how:'跟理发师说：头顶层次打高，后颈留到肩，发尾不要一刀切。',glyph:'狼'},
    {n:'鲻鱼头',cat:'short',t:'10 分钟',fit:'方脸 · 发量中等',why:'前面短、后面长，边界感强。',how:'跟理发师说：刘海到眉毛，两侧盖耳，后颈留 5–8cm。',glyph:'鲻'},
    {n:'复古手推波',cat:'short',t:'15 分钟',fit:'旗袍 · 古着',why:'一条 S 线，配红唇。',how:'跟理发师说：做大波浪，但不剪太短；用手推波，不要小卷。',glyph:'复'},
    {n:'湿发背头',cat:'short',t:'8 分钟',fit:'西装 · 皮衣',why:'全部往后，露额头，干净。',how:'跟理发师说：保留长度，侧边不推光；用发油抓出纹理。',glyph:'湿'},
    {n:'空气刘海',cat:'mid',t:'5 分钟',fit:'额头偏高 · 发量中等',why:'薄薄一层，能别到耳后。',how:'跟理发师说：中间薄、两边长，不要剪成齐刘海。',glyph:'空'},
    {n:'八字刘海',cat:'mid',t:'6 分钟',fit:'颧骨 · 中长发',why:'从中间分开，修饰颧骨。',how:'跟理发师说：刘海到颧骨下方，向外翻，不要贴脸。',glyph:'八'},
    {n:'帘式刘海',cat:'mid',t:'6 分钟',fit:'高额头 · 长发',why:'像窗帘一样往两边，配大衣。',how:'跟理发师说：中间留 1cm 空隙，两侧到下颌，不要剪太厚。',glyph:'帘'},
    {n:'层次长发',cat:'mid',t:'8 分钟',fit:'发量多 · 长发',why:'去掉重量，发尾不死板。',how:'跟理发师说：从下巴开始层次，发尾不要打薄到发虚。',glyph:'层'},
    {n:'蝴蝶剪',cat:'mid',t:'10 分钟',fit:'中长发 · 发量中等',why:'上层短、下层长，像蝴蝶。',how:'跟理发师说：上层到锁骨，下层到胸，层次要连起来。',glyph:'蝴'},
    {n:'大波浪',cat:'mid',t:'15 分钟',fit:'约会 · 拍照',why:'卷度大，才不显老。',how:'跟理发师说：32mm 以上卷，不要小卷；只烫中下段。',glyph:'波'},
    {n:'法式慵懒卷',cat:'mid',t:'15 分钟',fit:'通勤 · 周末',why:'像没刻意卷过。',how:'跟理发师说：卷度不规则，发根不要烫太蓬。',glyph:'慵'},
    {n:'水波纹',cat:'mid',t:'15 分钟',fit:'长脸 · 直发',why:'纵向波纹，配长裙。',how:'跟理发师说：用夹板压波纹，不要烫成羊毛卷。',glyph:'水'},
    {n:'黑长直',cat:'mid',t:'5 分钟',fit:'学生 · 通勤',why:'干净，但不要贴头皮。',how:'跟理发师说：只修发尾，不要打薄；发根保留支撑。',glyph:'黑'},
    {n:'高马尾',cat:'mid',t:'5 分钟',fit:'运动 · 通勤',why:'把重心提起来，配卫衣。',how:'跟理发师说：留耳前碎发，马尾扎在后脑上方，不要贴头皮。',glyph:'高'},
    {n:'半扎发',cat:'mid',t:'5 分钟',fit:'约会 · 见友',why:'上半收、下半放，温柔。',how:'跟理发师说：扎一半，留脸侧两缕，不要扎太紧。',glyph:'半'},
    {n:'鲨鱼夹',cat:'mid',t:'3 分钟',fit:'通勤 · 居家',why:'一只手就能夹，不勒头皮。',how:'跟理发师说：长度到肩下，层次不要太高；夹在后脑中间。',glyph:'鲨'},
    {n:'丸子头',cat:'up',t:'5 分钟',fit:'高领 · 圆领',why:'把脖颈留出来，配高领。',how:'跟理发师说：不要剪太碎，能扎起来；丸子扎高一点。',glyph:'丸'},
    {n:'低盘发',cat:'up',t:'8 分钟',fit:'旗袍 · 大衣',why:'低，稳，配长外套。',how:'跟理发师说：后颈留一点碎发，盘在枕骨下方。',glyph:'盘'},
    {n:'法式低髻',cat:'up',t:'8 分钟',fit:'约会 · 正式',why:'松，不贴头皮。',how:'跟理发师说：髻不要盘太紧，耳前留两缕。',glyph:'髻'},
    {n:'赫本盘发',cat:'up',t:'10 分钟',fit:'小黑裙 · 正式',why:'高颅顶，配红唇。',how:'跟理发师说：头顶垫高，后脑收干净，不要留太多碎发。',glyph:'赫'},
    {n:'麻花辫',cat:'up',t:'10 分钟',fit:'周末 · 旅行',why:'松一点，不要编成学生辫。',how:'跟理发师说：辫子拉松，脸侧留碎发；不要编到底。',glyph:'麻'},
    {n:'双丸子',cat:'up',t:'8 分钟',fit:'Y2K · 拍照',why:'两个丸子，配短上衣。',how:'跟理发师说：丸子扎在耳上，不要太高；留碎发。',glyph:'双'},
    {n:'Y2K编发',cat:'up',t:'12 分钟',fit:'派对 · 拍照',why:'细辫 + 彩色发夹。',how:'跟理发师说：只编两侧细辫，不要全头贴头皮。',glyph:'Y'},
    {n:'垂挂髻',cat:'ancient',t:'15 分钟',fit:'汉服 · 新中式',why:'发髻垂在脑后，配发簪。',how:'跟妆造说：中分，后区盘垂髻，留两缕鬓发。',glyph:'垂'},
    {n:'双环望仙髻',cat:'ancient',t:'20 分钟',fit:'唐制 · 仙侠',why:'两个环，高，但不夸张。',how:'跟妆造说：头顶分两区做环，用发网固定，插步摇。',glyph:'环'},
    {n:'飞仙髻',cat:'ancient',t:'20 分钟',fit:'唐制 · 飞天',why:'高髻向上，配飘带。',how:'跟妆造说：头顶做高髻，发尾藏进发网，不要散。',glyph:'飞'},
    {n:'十字髻',cat:'ancient',t:'18 分钟',fit:'魏晋 · 古风',why:'十字分区，稳。',how:'跟妆造说：前后分区，头顶做十字，发簪固定。',glyph:'十'},
    {n:'百合髻',cat:'ancient',t:'18 分钟',fit:'唐制 · 温婉',why:'像百合花瓣，低一点。',how:'跟妆造说：后区盘花瓣形，不要堆太高。',glyph:'百'},
    {n:'惊鹄髻',cat:'ancient',t:'22 分钟',fit:'唐制 · 华丽',why:'高、斜，配大袖。',how:'跟妆造说：头顶偏一侧做高髻，用假发片补量。',glyph:'惊'},
    {n:'堕马髻',cat:'ancient',t:'15 分钟',fit:'汉 · 魏晋',why:'偏垂，松散。',how:'跟妆造说：髻偏向一侧，发尾垂肩，不要盘紧。',glyph:'堕'},
    {n:'灵蛇髻',cat:'ancient',t:'25 分钟',fit:'魏晋 · 仙侠',why:'一条曲线，像蛇。',how:'跟妆造说：用发束绕成 S 形，发尾藏好。',glyph:'灵'},
    {n:'牡丹头',cat:'ancient',t:'25 分钟',fit:'明制 · 富贵',why:'后脑大而圆，配圆领。',how:'跟妆造说：后区垫发，盘成圆形，插牡丹/珠花。',glyph:'牡'},
    {n:'旗头',cat:'ancient',t:'25 分钟',fit:'清制 · 宫装',why:'一字横髻，配旗装。',how:'跟妆造说：用旗头座固定，头发往后梳平，不要留太多碎发。',glyph:'旗'},
    {n:'古风半扎',cat:'ancient',t:'10 分钟',fit:'新中式 · 日常',why:'不戴假发也能做。',how:'跟妆造说：上半扎起，插一根簪，留鬓发。',glyph:'古'},
    {n:'日系双马尾',cat:'anime',t:'8 分钟',fit:'二次元 · 拍照',why:'低位双马尾，配水手领或大领口都不压肩。',how:'跟妆造说：双马尾扎在耳下，发尾微卷，留脸侧碎发；不要扎成学生辫。',glyph:'双'},
    {n:'姬发式',cat:'anime',t:'10 分钟',fit:'二次元 · 古风混搭',why:'齐刘海加公主切，脸侧两片发束把轮廓收干净。',how:'跟妆造说：刘海齐眉，脸侧发束到下颌，后发保留长度；不要剪太厚。',glyph:'姬'},
    {n:'猫耳丸子头',cat:'anime',t:'10 分钟',fit:'二次元 · 漫展',why:'两个小丸子像猫耳，配短上衣或学院风。',how:'跟妆造说：头顶两侧各扎一个小丸子，留碎发，丸子不要大过拳头。',glyph:'猫'},
    {n:'渐变长卷',cat:'anime',t:'15 分钟',fit:'二次元 · 舞台',why:'长卷发加渐变发尾，拍照有层次。',how:'跟妆造说：只做发尾渐变，卷度从耳下开始；不要全头漂。',glyph:'渐'},
  ];
  const HAIR_CATS = [['recommend','推荐'],['short','短发'],['mid','中长发'],['up','盘发/编发'],['ancient','古风'],['anime','二次元'],['all','全部']];
  const HAIR_MATCH = {
    0:{i:1, score:92, tie:'圆领灰针织 + 黑西裤', why:'领口是圆的，头发收起来，脖颈留白更干净。低马尾配这套的结构，不会和针织的软塌打架。'},
    1:{i:1, score:94, tie:'衬衫领 + 风衣肩线', why:'衬衫和风衣都有直线，低马尾把视线留在肩颈线上。耳前留两缕，避免太像制服。'},
    2:{i:2, score:88, tie:'黑针织裙 + 驼色大衣', why:'裙摆和大衣都偏长，头发放下来更完整。法式刘海把额头收一点，但不压脸。'}
  };
  const MAKEUP = [
    {n:'通勤 5 分钟',cat:'日常',t:'5 分钟',steps:['润色防晒，替代厚重底妆', '眉毛补空，不画框', '睫毛夹一下，不刷厚', '润唇膏，不起皮'],note:'目标是气色均匀，不是换一张脸。'},
    {n:'晚间 3 步',cat:'日常',t:'8 分钟',steps:['薄底，只遮需要的地方', '眼尾一点深色，不拉长', '唇色比白天深一档'],note:'灯光暗，妆可以少一点。'},
    {n:'见朋友',cat:'日常',t:'6 分钟',steps:['保留皮肤质感', '腮红横着扫，位置高一点', '睫毛和唇色二选一加重'],note:'不用两处都重，留一个重点。'},
    {n:'白开水妆',cat:'日常',t:'5 分钟',steps:['薄底，只遮泛红和痘印', '眉毛用眉粉补空', '眼影用燕麦色扫一层', '唇部润色，不描边'],note:'看起来像没化妆，但气色是好的。'},
    {n:'伪素颜',cat:'日常',t:'6 分钟',steps:['防晒 + 局部遮瑕', '睫毛夹翘，不刷浓', '腮红打在苹果肌上缘', '润唇膏带一点血色'],note:'保留皮肤纹理，不追求零毛孔。'},
    {n:'日系清透',cat:'日常',t:'8 分钟',steps:['薄底，保留一点真实肤色', '眉毛浅一号，毛流为主', '眼影只扫上眼皮', '腮红少量多次'],note:'重点在轻，不在白。'},
    {n:'韩系水光',cat:'氛围',t:'8 分钟',steps:['薄底 + 面中提亮', '眼影用香槟色打底', '卧蚕轻轻带过', '唇釉点涂，不描唇线'],note:'水光只放在面中，不要全脸油。'},
    {n:'美拉德妆',cat:'氛围',t:'10 分钟',steps:['暖调底妆，薄涂', '眼影用焦糖/深棕', '腮红斜扫到颧骨', '唇色选砖红/棕红'],note:'和驼色、棕色衣服同一色温。'},
    {n:'千禧辣妹',cat:'氛围',t:'12 分钟',steps:['半哑光底，遮瑕干净', '眼线细长，眼尾上挑', '下眼影带一点灰', '唇线清晰，唇色偏冷'],note:'重点在眼线，不要满脸亮片。'},
    {n:'纯欲妆',cat:'氛围',t:'10 分钟',steps:['底妆保留水光', '眼尾下垂 1mm', '腮红打在眼下', '唇色水润，边缘模糊'],note:'不是装嫩，是把攻击性收掉。'},
    {n:'法式红唇',cat:'氛围',t:'8 分钟',steps:['底妆干净，眉毛自然', '眼妆只夹睫毛', '唇线清晰，红唇薄涂两层', '腮红几乎不画'],note:'只留一个重点，红唇才不显俗。'},
    {n:'新中式妆',cat:'氛围',t:'12 分钟',steps:['底妆半哑光', '眉形平缓，眉尾拉长', '眼尾用墨绿/深棕压一点', '唇色选朱砂/豆沙'],note:'配盘扣、立领、真丝。'},
    {n:'泰式轻混血',cat:'氛围',t:'12 分钟',steps:['底妆偏暖，遮瑕干净', '眉毛野生，毛流向上', '眼线平拉，睫毛分明', '唇色裸棕'],note:'不要修出硬边，保留骨相。'},
    {n:'截断式眼妆',cat:'创意',t:'15 分钟',steps:['眼窝用浅色打底', '眼褶线画深，截断', '眼尾加深，晕开边界', '睫毛加密'],note:'适合拍照，不适合近距离开会。'},
    {n:'猫眼妆',cat:'创意',t:'12 分钟',steps:['眼线从眼尾上挑', '下眼线只画后三分之一', '眼影压深眼尾', '唇色保持裸'],note:'眼线要利，不要粗。'},
    {n:'烟熏妆',cat:'创意',t:'15 分钟',steps:['眼影从睫毛根部晕开', '范围不超过眼窝', '下眼影只压后段', '唇色裸或深'],note:'边缘要干净，不要脏。'},
    {n:'晒伤妆',cat:'创意',t:'10 分钟',steps:['底妆清透', '腮红横跨鼻梁', '鼻尖带一点红', '唇色润泽'],note:'像刚晒过，不是过敏。'},
    {n:'雀斑妆',cat:'创意',t:'10 分钟',steps:['底妆保留真实皮肤', '用眉笔点小雀斑', '雀斑只放在面中', '唇色裸粉'],note:'雀斑点小、点疏，不要连成片。'},
    {n:'古风桃花妆',cat:'古风',t:'15 分钟',steps:['底妆偏白，薄', '眉毛细长，眉尾上扬', '眼尾用桃花粉', '唇色点唇'],note:'配唐制/宋制衣服；花钿可加可不加。'},
    {n:'唐制花钿妆',cat:'古风',t:'25 分钟',steps:['底妆白皙，定妆', '眉毛细长，眉尾上挑', '额头贴花钿', '唇色朱红，点唇'],note:'花钿位置在眉心上方，不要贴太低。'},
    {n:'宋制珍珠妆',cat:'古风',t:'20 分钟',steps:['底妆清透偏白', '眉毛细长平缓', '面颊贴珍珠/花钿', '唇色豆沙'],note:'珍珠只贴在面颊两侧，不要满脸。'},
    {n:'明制端庄妆',cat:'古风',t:'20 分钟',steps:['底妆干净，半哑光', '眉毛平直，眉尾收', '眼妆浅棕，不拉长', '唇色正红/豆沙'],note:'配圆领、马面；重点在端正。'},
    {n:'清宫点唇',cat:'古风',t:'18 分钟',steps:['底妆偏白，定妆', '眉毛细长', '眼妆几乎不画', '唇只点中间'],note:'点唇要小，不要画满。'},
    {n:'动漫圆眼妆',cat:'二次元',t:'12 分钟',steps:['底妆干净，提亮面中', '眼线画圆，眼尾下垂', '卧蚕用浅棕带过', '唇色选珊瑚/莓果'],note:'放大眼睛不靠厚睫毛，靠眼线形状。'},
    {n:'泪痣妆',cat:'二次元',t:'8 分钟',steps:['底妆保留清透', '眼尾下方点一颗小痣', '腮红扫在眼下', '唇色水润'],note:'痣点小、点偏，不要两边对称。'},
    {n:'日系猫眼妆',cat:'二次元',t:'10 分钟',steps:['眼线眼尾上挑 2mm', '下眼线只画后段', '睫毛夹翘，不接长', '唇色裸粉'],note:'猫眼是利，不是凶；眼线不要粗。'},
    {n:'舞台高光妆',cat:'二次元',t:'15 分钟',steps:['底妆半哑光，定妆', '颧骨和鼻梁上高光', '眼影带细闪，范围收窄', '唇色饱和，边缘清晰'],note:'舞台灯会吃妆，高光只放骨点。'},
  ];
  const MAKEUP_CATS = [['all','全部'],['日常','日常'],['氛围','氛围'],['创意','创意'],['古风','古风'],['二次元','二次元']];
  const MAKEUP_MATCH = [
    {look:0, img:'mk1', title:'通勤裸妆', score:94, tie:'灰针织 + 黑西裤',
     summary:'衣服已经有结构，妆面只补气色。底妆薄，眉眼干净，唇色比原本深半档。',
     details:[
       ['粉底','中性调 1.5 白 · 半哑光','薄涂一层，只遮鼻翼和眼下；不追白'],
       ['眉形','自然平眉，眉尾略收','不画框，保留毛流；眉峰不要挑'],
       ['眼影','燕麦打底 + 浅棕眼尾','范围不超过眼窝，睁眼能看到一点颜色'],
       ['美瞳','不戴 / 透明','这套不需要放大瞳孔，留出清醒感'],
       ['睫毛','自然款，不延长','夹翘即可，不刷第二层'],
       ['眼线','棕色内眼线，眼尾不拉','只补睫毛根部，避免和黑西裤抢'],
       ['阴影','颧骨下缘轻扫','不修鼻梁，保留原本的骨相'],
       ['腮红','杏色，横向扫','位置在苹果肌上缘，不落太低'],
       ['口红','豆沙润唇，边缘模糊','用手晕开，和针织的灰调接上']
     ]},
    {look:1, img:'mk2', title:'晚间深棕妆', score:91, tie:'白衬衫 + 米色风衣',
     summary:'风衣的肩线够挺，晚上可以加深眼尾和唇色。底妆保持半哑光，不叠厚。',
     details:[
       ['粉底','暖调 2 白 · 半哑光','薄底，颧骨保留一点皮肤纹理'],
       ['眉形','平直眉，眉尾略长','比白天延长 2mm，和风衣的纵向线条接住'],
       ['眼影','灰棕打底 + 深棕眼尾','只压眼尾三角区，不拉成烟熏'],
       ['美瞳','灰棕，小直径','和黑西裤、棕包在同一组低饱和色里'],
       ['睫毛','自然款，眼尾加一簇','不接满，留一点空隙'],
       ['眼线','细棕眼线，眼尾平拉','比白天长 1mm，不挑'],
       ['阴影','下颌线和颧骨下缘','灯光下轻扫，不要修出硬边'],
       ['腮红','玫瑰杏色，斜扫','和深色唇保持同一色温'],
       ['口红','玫瑰豆沙，雾面','比白天深一档，不配亮面']
     ]},
    {look:2, img:'mk3', title:'蜜桃见友妆', score:96, tie:'黑针织裙 + 驼色大衣',
     summary:'裙装和大衣都偏软，妆面可以多一点温度。蜜桃色放在腮红和唇上，眼影保持浅。',
     details:[
       ['粉底','中性调 1.5 白 · 微光','只提亮面中，不铺全脸'],
       ['眉形','柔和弧眉，眉尾下落','比通勤眉软一点，不修尖'],
       ['眼影','蜜桃棕打底 + 浅金眼中','眼中一点亮，不要大面积闪'],
       ['美瞳','暖棕，小直径','和驼色大衣、蜜桃腮红同一暖调'],
       ['睫毛','自然卷翘，不接长','下睫毛只刷中段'],
       ['眼线','浅棕内眼线，眼尾下垂 1mm','不要拉长，保留柔和感'],
       ['阴影','几乎不修，只压鼻翼','把重点留给腮红和唇'],
       ['腮红','蜜桃粉，横向晕开','鼻梁带一点，像刚走过风'],
       ['口红','水光珊瑚，边缘模糊','薄涂两层，不描唇线']
     ]}
  ];
  const SKIN_REPORT = {
    date:'11.28', score:72,
    zones:[
      {n:'T 区 · 毛孔', v:'57%', d:'鼻翼和眉心可见毛孔，油脂分泌偏旺', p:57},
      {n:'两颊 · 含水量', v:'48%', d:'洗完脸 10 分钟后有紧绷感', p:48},
      {n:'鼻翼 · 黑头', v:'62%', d:'以氧化脂质为主，不是“脏”', p:62},
      {n:'面颊 · 泛红', v:'31%', d:'换季时轻微泛红，未破损', p:31}
    ],
    plan:[
      {t:'黑头 / 毛孔', ing:'水杨酸 0.5–2%', how:'只涂鼻翼和眉心，每周 2–3 次，晚上用。先建立耐受，避开破口和眼周；不要挤。'},
      {t:'两颊干燥', ing:'神经酰胺 + 胆固醇 + 脂肪酸', how:'洁面后 3 分钟内涂，按 1:1:1 的生理脂质比例选配方。和酸类错开早晚。'},
      {t:'轻微泛红', ing:'泛醇（B5）/ 积雪草苷', how:'先停去角质和酸，连续 7 天只做保湿和防晒；持续刺痛或加重，去看皮肤科。'},
      {t:'日常防晒', ing:'广谱 SPF30+ / PA+++', how:'阴天也涂，量约两指节。户外每 2–3 小时补一次。'}
    ]
  };
  const SKIN = [
    {id:'am1', n:'清水洗脸', t:'早'}, {id:'am2', n:'保湿霜', t:'早'}, {id:'am3', n:'防晒', t:'早'},
    {id:'pm1', n:'温和清洁', t:'晚'}, {id:'pm2', n:'修护面霜', t:'晚'}
  ];
  const COURSES = [
    {n:'领口和下颌线', d:'为什么同一张脸，换领口像换了人。', t:'5 分钟'},
    {n:'肩线和腰线', d:'不用减肥，先把比例放对。', t:'7 分钟'},
    {n:'见家长，不用穿成面试', d:'得体不等于紧绷。三个场合的边界。', t:'6 分钟'},
    {n:'颜色冷暖，先看手腕', d:'不背色卡，用三条血管判断。', t:'5 分钟'}
  ];
  // 内测内容位：封面与课程大纲先上线，真实视频在正式版接入。
  const ACADEMY_VIDEOS = [
    {n:'领口和下颌线', d:'圆领、V 领、方领，视线停在哪里。', t:'05:12', cover:'hair-02', status:'视频制作中', outline:['同一件黑毛衣，换三个领口', '下颌线和锁骨的距离', '什么时候把头发收起来']},
    {n:'肩线和腰线', d:'不减肥，先把比例放对。', t:'07:08', cover:'hair-15', status:'视频制作中', outline:['肩线落在肩峰还是肩外', '腰线位置怎么找', '裤长和鞋面的一厘米']},
    {n:'见家长，不用穿成面试', d:'得体不等于紧绷。', t:'06:20', cover:'hair-25', status:'视频制作中', outline:['三个场景的边界', '颜色和露肤度', '包和鞋怎么收']},
    {n:'颜色冷暖，先看手腕', d:'不背色卡，用三条血管判断。', t:'05:40', cover:'makeup-07', status:'视频制作中', outline:['血管颜色不是唯一标准', '把颜色放在离脸近的地方', '同色系深浅怎么排']}
  ];
  // 本周日历：按今天实时算，周一开头
  const WEEKDAYS = (() => {
    const now = new Date();
    const dow = (now.getDay() + 6) % 7;
    const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow);
    const plan = { 0:{scene:'通勤 · 22°', plan:0}, 2:{scene:'下班见朋友', plan:2}, 4:{scene:'汇报 · 19°', plan:1} };
    return '一二三四五六日'.split('').map((d, i) => {
      const dt = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      const p = plan[i] || { scene:'未排', plan:null };
      return { d, date:`${dt.getMonth()+1}.${String(dt.getDate()).padStart(2,'0')}`, scene:p.scene, plan:p.plan };
    });
  })();

  const AVATARS = [
    {id:'bob',     n:'短发',   src:'assets/avatars/bob.jpg'},
    {id:'long',    n:'长发',   src:'assets/avatars/long.jpg'},
    {id:'bun',     n:'丸子头', src:'assets/avatars/bun.jpg'},
    {id:'m-short', n:'利落',   src:'assets/avatars/m-short.jpg'},
    {id:'m-side',  n:'侧分',   src:'assets/avatars/m-side.jpg'},
    {id:'m-crop',  n:'寸头',   src:'assets/avatars/m-crop.jpg'}
  ];
  /* 城市库：国内 + 海外常用，只做选择，不做填空 */
  const CITIES = {
    '国内': ['北京','上海','广州','深圳','杭州','成都','重庆','武汉','南京','西安','苏州','天津','长沙','青岛','厦门','宁波','无锡','合肥','郑州','济南','大连','沈阳','昆明','福州','东莞','佛山','珠海','海口','太原','石家庄','香港','澳门','台北'],
    '海外': ['东京','大阪','首尔','新加坡','曼谷','吉隆坡','迪拜','伦敦','巴黎','柏林','阿姆斯特丹','米兰','马德里','苏黎世','纽约','洛杉矶','旧金山','西雅图','芝加哥','多伦多','温哥华','悉尼','墨尔本','奥克兰']
  };
  const HEIGHTS = Array.from({length:56}, (_,i) => 140 + i);      // 140–195cm
  const WEIGHTS = Array.from({length:53}, (_,i) => 38 + i);        // 38–90kg
  function ageFrom(birth){
    if (!birth) return '';
    const b = new Date(birth); if (isNaN(b)) return '';
    const n = new Date();
    let a = n.getFullYear() - b.getFullYear();
    const m = n.getMonth() - b.getMonth();
    if (m < 0 || (m === 0 && n.getDate() < b.getDate())) a--;
    return a > 0 && a < 120 ? String(a) : '';
  }

  ITEMS.forEach(it => { it.pub = false; it.sets = []; it.links = []; });
  ['knit','trousers','flats','bag'].forEach(id => { const it = ITEMS.find(x => x.id === id); if (it) it.sets = ['work']; });

  const state = {
    route:'welcome', ret:'', nav:[], wardrobeName:'我的衣橱', tone:'松弛', look:0, worn:false, rating:0,
    scene:'', moodOpen:false, toneOpen:false, myMoods:[], skin:'paper',
    feel:'刚刚好', tempFeel:null,
    filter:'all', cat:'all', sub:'all', color:'all', tagSel:[], colorSel:[], seg:'square', sqCat:'look', buddyCat:'all', hairCat:'recommend', makeupCat:'all', plan:'完整版', added:0, collected:{}, joined:false, copied:{},
    total:12, currentRequest:1, reqItems:[], tempRating:0, submitted:false,
    authMode:'reg', authFrom:'welcome', agree:false, codeLeft:0,
    quizI:0, quizSel:null, quizScore:0, quizDone:false, quizPass:false,
    sort:'cat', setsel:'all', customs:[{id:'work', n:'上班'}],
    build:[], cardLook:null, userLooks:[], wears:[], chat:[], rolePicked:false, pairOffset:0,
    liked:{}, bookmarked:{}, notifications:[],
    profile:{name:'小雪', city:'深圳', age:'27', birth:'1999-06-15', height:'163cm', weight:'52kg', showHeight:true, avatar:'bob', photo:'', tags:'通勤、松弛、怕冷'},
    pubChoice:0,
    imageTab:'archive', beautyTab:'hair',
    archive:{season:'偏暖', colors:['墨黑','棕','白','雾灰'], shoulder:'自然肩', waist:'高腰', length:'及踝', useAI:true},
    skinDone:{am1:true, am3:true, pm2:false},
    bindBeauty:false, moves:0, moveType:'走路', moveTime:'20 分钟', courseDone:{}, challengeDay:1,
    measures:{shoulder:38, waist:68, hip:92, thigh:52}, planDay:1,
    closetOpen:true, board:{pieces:[], seed:null, no:'274', mode:null}, boardSeq:0, mentorApplied:false, buddyTime:'周三 19:00', cw:[],
    comments:{}, reqComments:{},
    hairPick:null, makeupPick:null, skinPhoto:null, skinChecked:false, addPhoto:null,
    cutOpts:{bg:true, flat:true, edge:true, light:true}
  };
  const SORTS = [
    {v:'cat', n:'按分类'}, {v:'recent', n:'最近穿过'}, {v:'most', n:'穿得最多'},
    {v:'idle', n:'最久没穿'}, {v:'cost', n:'单次成本最低'}, {v:'new', n:'最近添加'}
  ];
  const BUILD_ROWS = [
    {k:'top', n:'上装'}, {k:'bottom', n:'下装'}, {k:'dress', n:'连衣裙'},
    {k:'outer', n:'外套'}, {k:'shoes', n:'鞋履'}, {k:'acc', n:'包袋 / 配饰'}
  ];

  const find = id => ITEMS.find(x => x.id === id);
  /* 皮肤：一整套视觉语言 —— 纸纹、卡片形状、字体、分隔线、按钮形状都跟着变，
     不只是换颜色。tex 是底色上的纹样，rad/btnr 是卡片和按钮的圆角，head 是标题的字体/字重/字距 */
  const SKINS = [
    {id:'paper', n:'素笺', d:'米白 · 细纸纹 · 直边',
     bg:'#F4F1E9', card:'#FAF8F2', ink:'#1B1A17', accent:'#7B3B33', soft:'#EFE3DC',
     tex:'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'140\' height=\'140\'><filter id=\'p\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/><feColorMatrix type=\'saturate\' values=\'0\'/></filter><rect width=\'140\' height=\'140\' filter=\'url(%23p)\' opacity=\'0.05\'/></svg>")', texSize:'140px 140px',
     rad:'18px', btnr:'14px', head:['var(--serif)','400','.02em'], deco:'#7B3B33', rule:'rgba(27,26,23,.13)', bar:'rgba(244,241,233,.94)', tile:'#F2ECE1'},

    {id:'sand',  n:'暖砂', d:'暖米 · 大圆角 · 柔光',
     bg:'#EFE6D6', card:'#FBF6EA', ink:'#221E17', accent:'#8A5A2B', soft:'#F0E0C9',
     tex:'radial-gradient(130% 70% at 15% -10%, rgba(255,246,222,.95) 0%, rgba(255,246,222,0) 55%), radial-gradient(90% 60% at 100% 105%, rgba(196,160,110,.28) 0%, rgba(196,160,110,0) 60%)', texSize:'auto',
     rad:'26px', btnr:'999px', head:['var(--sans)','600','-.02em'], deco:'#8A5A2B', bar:'rgba(239,230,214,.94)', tile:'#F5EBD8',
     rule:'repeating-linear-gradient(90deg,rgba(34,30,23,.22) 0 3px,transparent 3px 7px)'},

    {id:'moss',  n:'苔庭', d:'灰绿 · 直角 · 疏字',
     bg:'#E6EAE0', card:'#F4F7EF', ink:'#1C231D', accent:'#3E5A46', soft:'#DAE3D6',
     tex:'repeating-linear-gradient(90deg,rgba(40,60,45,.055) 0 1px,transparent 1px 9px)', texSize:'auto',
     rad:'3px', btnr:'3px', head:['var(--serif)','400','.11em'], deco:'#3E5A46', rule:'rgba(28,35,29,.16)', bar:'rgba(230,234,224,.94)', tile:'#EDF1E7'},

    {id:'dusk',  n:'暮粉', d:'浅粉 · 雾面 · 细金线',
     bg:'#F0E4E1', card:'#FBF3F1', ink:'#241C1B', accent:'#8C4A47', soft:'#F2DEDA',
     tex:'linear-gradient(168deg,#FCF3F1 0%,#F3E3E4 46%,#EDDCE4 100%)', texSize:'auto',
     rad:'24px', btnr:'20px', head:['var(--serif)','400','.03em'], deco:'#B08A4F', bar:'rgba(240,228,225,.92)', tile:'#F7E9E7',
     rule:'linear-gradient(90deg,rgba(176,138,79,.55),rgba(176,138,79,.12))'},

    {id:'indigo',n:'靛青', d:'冷灰蓝 · 横线 · 票据感',
     bg:'#E9EBEF', card:'#F7F8FA', ink:'#1A2233', accent:'#2F4A6B', soft:'#DEE5EE',
     tex:'repeating-linear-gradient(0deg,rgba(47,74,107,.07) 0 1px,transparent 1px 26px)', texSize:'auto',
     rad:'8px', btnr:'6px', head:['var(--serif)','400','.01em'], deco:'#2F4A6B', rule:'rgba(26,34,51,.2)', bar:'rgba(233,235,239,.94)', tile:'#ECF0F6'}
  ];
  /* 换肤过场：一块和皮肤同色的幕，写上名字落下来再化开，算一点点仪式感 */
  function skinCurtain(k){
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const d = document.createElement('div');
    d.className = 'skveil';
    d.style.backgroundColor = k.bg;
    d.innerHTML = `<div><em>${k.n}</em><span>${k.d}</span></div>`;
    document.body.appendChild(d);
    requestAnimationFrame(() => d.classList.add('on'));
    setTimeout(() => { d.classList.remove('on'); setTimeout(() => d.remove(), 620); }, 820);
  }
  function applySkin(id, quiet){
    const k = SKINS.find(x => x.id === id) || SKINS[0];
    state.skin = k.id;
    const r = document.documentElement;
    r.setAttribute('data-skin', k.id);
    r.style.setProperty('--paper', k.bg);
    r.style.setProperty('--surface', k.card);
    r.style.setProperty('--ink', k.ink);
    r.style.setProperty('--accent', k.accent);
    r.style.setProperty('--accent-soft', k.soft);
    r.style.setProperty('--tex', k.tex);
    r.style.setProperty('--tex-size', k.texSize || 'auto');
    r.style.setProperty('--rad', k.rad);
    r.style.setProperty('--btnr', k.btnr);
    r.style.setProperty('--head-font', k.head[0]);
    r.style.setProperty('--head-w', k.head[1]);
    r.style.setProperty('--head-ls', k.head[2]);
    r.style.setProperty('--deco', k.deco);
    r.style.setProperty('--rule', k.rule);
    r.style.setProperty('--bar', k.bar);
    r.style.setProperty('--tilebg', k.tile);
    if (!quiet) skinCurtain(k);
  }

  const avatarDef = p => AVATARS.find(a => a.id === (p && p.avatar)) || AVATARS[0];
  const avatarImg = p => (p && p.photo) ? p.photo : avatarDef(p).src;
  const avatarMark = p => '';
  /* 头像渲染：上传照片优先，否则用插画。照片只在本机，不上传、不分析、不参与推荐。 */
  function paintAvatar(el, p){
    if (!el) return;
    el.innerHTML = '';
    const src = avatarImg(p);
    el.style.background = `#ECE7DC url("${src}") center/cover no-repeat`;
    el.style.backgroundImage = `url("${src}")`;
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
  }
  function avatarInline(p, cls, style){
    const src = avatarImg(p);
    return `<span class="${cls}" style="background:#ECE7DC url('${src}') center/cover no-repeat;${style||''}"></span>`;
  }
  /* 自己拍进来的衣服存的是照片本身，不再依赖图集里的雪碧图 */
  const photoBg = it => (it && it.photo) ? `background-image:url(${it.photo});background-size:cover;background-position:center` : '';
  const bg = it => photoBg(it) || (it ? `background-image:var(--t-${it.imgId || it.id})` : '');
  const cg = it => photoBg(it) || (it ? `background-image:var(--c-${it.imgId || it.id})` : '');
  const hairImg = i => 'hair-' + String(Number(i) + 1).padStart(2, '0');
  const makeupImg = i => Number(i) < 3 ? 'mk' + (Number(i) + 1) : 'makeup-' + String(Number(i) + 1).padStart(2, '0');

  function tile(it, cls, cut){
    if (!it) return `<div class="tile ${cls||''}" style="background:var(--bg2)"></div>`;
    const image = cut ? cg(it) : bg(it);
    return `<div class="tile ${cls||''} ${cut?'cut':''}" style="${image}"></div>`;
  }

  function statement(look){
    const p = look.pieces.map(find);
    const top = p.find(x => x.slot === 'top');
    const second = p.find(x => x.slot === 'bottom') || p.find(x => x.slot === 'outer') || p.find(x => x.slot === 'shoes') || p[1];
    return `${top ? top.short : ''}，${second ? second.short : ''}。`;
  }

  /* ---------------- routing ---------------- */
  const TABS = ['home','wardrobe','image','mutual','me'];

  function show(route, opts){
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const cur = $('.view.active');
    if (cur && cur.id !== 'v-'+route && !(route==='item' && cur.id==='v-item') ) {
      const from = cur.id.slice(2);
      if (!(opts && opts.back)) {
        state.nav.push(from);
        state.ret = from;
      }
    }
    state.route = route;
    $$('.view').forEach(v => v.classList.remove('active'));
    const v = $('#v-' + route);
    if (v) { v.classList.add('active'); v.scrollTop = 0; }
    const tabbar = $('#tabbar');
    tabbar.style.display = TABS.includes(route) ? 'flex' : 'none';
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.go === route));
    if (route === 'home') renderHome();
    if (route === 'test') renderTest();
    if (route === 'race') renderRace();
    if (route === 'petpick') renderPetPick();
    if (route === 'pethome') renderPetPage();
    if (route === 'game') renderGame();
    if (route === 'auth') renderAuth();
    if (route === 'quiz') renderQuiz();
    if (route === 'wardrobe') renderWardrobe();
    if (route === 'mutual') renderMutual();
    if (route === 'me') renderMe();
    if (route === 'member') renderMember();
    if (route === 'weekly') renderWeekly();
    if (route === 'builder') renderBuilder();
    if (route === 'lookcard') renderLookCard();
    if (route === 'post') renderPost(state.currentPost || 0);
    if (route === 'saved') renderSaved();
    if (route === 'notify') renderNotify();
    if (route === 'profile') renderProfile();
    if (route === 'avatar') renderAvatar();
    if (route === 'skin') renderSkin();
    if (route === 'exit') renderExit();
    if (route === 'image') renderImage();
    if (route === 'board') renderBoard();
    if (route === 'outfit') renderOutfit();
    if (route === 'archive') renderArchive();
    if (route === 'beauty') renderBeauty();
    if (route === 'body') renderBody();
    if (route === 'academy') renderAcademy();
    if (route === 'weekplan') renderWeekplan();
    healImages();
    try { obPillPaint(); } catch(e){}
    try { if (ob.on) obPlace(); } catch(e){}
  }

  /* 静态托管边缘偶尔抽风，底图会 503 一次；这里静默重试，成功后写回元素 */
  function healImages(){
    const root = $('.view.active') || document.body;
    if (!root) return;
    const els = root.querySelectorAll('.tile,.itemimg,.exitthumb,img');
    const done = new Set();
    els.forEach(el => {
      if (el.dataset.heal === 'ok' || el.dataset.heal === 'busy') return;
      let url = '';
      if (el.tagName === 'IMG'){
        if (el.complete && el.naturalWidth) return;
        url = el.getAttribute('src') || '';
        if (url.includes('qingwu/')) return;
      } else {
        const m = /url\("?([^")]+)"?\)/.exec(getComputedStyle(el).backgroundImage || '');
        url = m ? m[1] : '';
      }
      if (!url || url.startsWith('data:') || done.has(url)) return;
      done.add(url);
      el.dataset.heal = 'busy';
      let tries = 0;
      const probe = new Image();
      const attempt = u => {
        probe.onload = () => {
          el.dataset.heal = 'ok';
          if (el.tagName !== 'IMG') el.style.backgroundImage = `url("${u}")`;
          else if (el.getAttribute('src') !== u) el.setAttribute('src', u);
        };
        probe.onerror = () => {
          if (tries++ < 2) setTimeout(() => attempt(u + (u.includes('?') ? '&' : '?') + 'r=' + tries), 350 * tries);
          else el.dataset.heal = '';
        };
        probe.src = u;
      };
      attempt(url);
    });
  }
  window.addEventListener('load', () => setTimeout(healImages, 800));

  /* ---------------- home ---------------- */
  function moodHTML(){
    const mine = (state.myMoods || []).filter(m => !MOOD_BASE.includes(m));
    const all = MOOD_BASE.concat(mine);
    const custom = !MOOD_BASE.includes(state.tone);
    const boxOpen = state.toneOpen || state.moodOpen;
    return `
      <div class="moodrow">
        <span class="moodlab">要面对</span>
        <div class="chips" id="sceneChips">
          ${SCENES.map(s => `<button class="chip${s === state.scene ? ' on' : ''}" data-scene="${s}">${s}</button>`).join('')}
        </div>
      </div>
      <button class="toneline${boxOpen ? ' open' : ''}" data-act="toneToggle">
        <span>想看起来 · <b>${state.tone}</b></span><em>${boxOpen ? '收起' : '换一个'}</em>
      </button>
      <div class="tonebox${boxOpen ? '' : ' hidden'}">
        <div class="chips" id="moodChips">
          ${all.map(m => `<button class="chip${m === state.tone ? ' on' : ''}" data-mood="${m}">${m}</button>`).join('')}
          <button class="chip chip-more${custom ? ' on' : ''}" data-act="moodOther">都不是</button>
        </div>
        <div class="moodinput${state.moodOpen ? '' : ' hidden'}" id="moodInput">
          <input id="moodCustom" maxlength="8" placeholder="写一个自己的词，8 字以内">
          <button class="btn btn-primary" data-act="saveMood">用这个词</button>
        </div>
      </div>`;
  }

  /* ---------- 分享卡：把今天这套做成一张 9:16 的图 ----------
     全部在本地 canvas 里画，不上传任何东西。图里的衣服就是你衣橱里的那几张。 */
  function cssUrl(name){
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const m = v.match(/url\(["']?(.+?)["']?\)/);
    return m ? m[1] : '';
  }
  function loadImg(src){
    return new Promise(res => {
      if (!src) return res(null);
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }
  function rr(x, X, Y, W, H, R){
    x.beginPath();
    if (x.roundRect) { x.roundRect(X, Y, W, H, R); return; }
    x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R);
    x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R);
    x.arcTo(X, Y, X + W, Y, R); x.closePath();
  }
  async function makeShareCard(){
    const look = LOOKS[state.look];
    const items = look.pieces.slice(0, 4).map(find).filter(Boolean);
    const css = getComputedStyle(document.documentElement);
    const paper = css.getPropertyValue('--paper').trim() || '#F4F1E9';
    const ink = css.getPropertyValue('--ink').trim() || '#1B1A17';
    const soft = css.getPropertyValue('--accent').trim() || '#7B3B33';
    const W = 1080, H = 1920;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    x.fillStyle = paper; x.fillRect(0, 0, W, H);

    const d = new Date();
    const dateStr = `${d.getMonth()+1}.${String(d.getDate()).padStart(2,'0')} · 周${'日一二三四五六'[d.getDay()]}`;
    const serif = '"Songti SC","STSong","Noto Serif SC",serif';
    const sans = '-apple-system,"PingFang SC",sans-serif';
    const M = 90;

    /* 顶部：日期 + 一根短线 */
    x.fillStyle = ink; x.globalAlpha = .55;
    x.fillRect(M, 150, 44, 2); x.globalAlpha = 1;
    x.font = `400 26px ${serif}`; x.fillStyle = ink; x.globalAlpha = .62;
    x.fillText(dateStr, M + 60, 162); x.globalAlpha = 1;

    /* 大字：今天穿什么 */
    x.font = `400 30px ${serif}`; x.fillStyle = ink; x.globalAlpha = .55;
    x.fillText('今天，穿这一套', M, 250); x.globalAlpha = 1;

    const st = statement(look);
    x.font = `500 86px ${serif}`; x.fillStyle = ink;
    let line = '', lines = [];
    for (const ch of st){
      if (x.measureText(line + ch).width > W - M * 2){ lines.push(line); line = ch; }
      else line += ch;
    }
    if (line) lines.push(line);
    lines.slice(0, 2).forEach((l, i) => x.fillText(l, M, 360 + i * 108));

    x.font = `400 28px ${sans}`; x.fillStyle = ink; x.globalAlpha = .5;
    x.fillText(`${items.length} 件 · 都在你的衣橱里`, M, 360 + lines.slice(0,2).length * 108 + 24);
    x.globalAlpha = 1;

    /* 四件单品：2×2 */
    const imgs = await Promise.all(items.map(it => loadImg(cssUrl('--t-' + (it.imgId || it.id)))));
    const gap = 26, size = Math.floor((W - M * 2 - gap) / 2), top = 590;
    items.forEach((it, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const X = M + col * (size + gap), Y = top + row * (size + gap);
      x.fillStyle = '#F2ECE1'; rr(x, X, Y, size, size, 14); x.fill();
      const im = imgs[i];
      if (im){
        const s = Math.min(size * .82 / im.width, size * .82 / im.height);
        const w = im.width * s, hh = im.height * s;
        x.drawImage(im, X + (size - w) / 2, Y + (size - hh) / 2, w, hh);
      }
    });

    /* 一句为什么 */
    let whyY = top + size * 2 + gap + 82;
    x.font = `400 28px ${sans}`; x.fillStyle = ink; x.globalAlpha = .62;
    const why = look.whys.join(' · ');
    let wl = '', wlines = [];
    for (const ch of why){
      if (x.measureText(wl + ch).width > W - M * 2){ wlines.push(wl); wl = ch; }
      else wl += ch;
    }
    if (wl) wlines.push(wl);
    wlines.slice(0, 2).forEach((l, i) => x.fillText(l, M, whyY + i * 46));
    x.globalAlpha = 1;

    /* 页脚 */
    x.fillStyle = ink; x.globalAlpha = .14; x.fillRect(M, H - 250, W - M * 2, 1); x.globalAlpha = 1;
    x.font = `400 40px ${serif}`; x.fillStyle = ink;
    x.fillText('镜叙', M, H - 176);
    x.font = `400 20px ${sans}`; x.fillStyle = ink; x.globalAlpha = .5;
    x.fillText('J I N G X U', M + 96, H - 178);
    x.fillText('只用你已有的衣服', M, H - 128);
    x.fillText('xuechi12.github.io/jingxu', M, H - 92);
    x.globalAlpha = 1;

    /* 右下小印 */
    x.fillStyle = soft; rr(x, W - M - 92, H - 208, 92, 92, 10); x.fill();
    x.fillStyle = paper; x.font = `400 46px ${serif}`; x.textAlign = 'center';
    x.fillText('叙', W - M - 46, H - 146); x.textAlign = 'left';

    return c.toDataURL('image/jpeg', .92);
  }
  async function openShareCard(){
    toast('正在生成…');
    let url;
    try { url = await makeShareCard(); }
    catch(e){ toast('这张没画出来，再试一次'); return; }
    const d = document.createElement('div');
    d.className = 'sharewrap';
    d.innerHTML = `
      <div class="sharebox">
        <img src="${url}" alt="今日搭配分享卡">
        <div class="shareact">
          <a class="btn btn-primary" download="镜叙-今日搭配.jpg" href="${url}">保存到相册</a>
          <p class="sharehint">手机上是「长按图片 → 存储到相册」。发小红书或朋友圈都可以，图里只有衣服和一句话，没有你的照片。</p>
          <button class="btn btn-ghost" data-shareclose>先不发了</button>
        </div>
      </div>`;
    document.querySelector('.phone').appendChild(d);
    requestAnimationFrame(() => d.classList.add('on'));
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-shareclose]')){
        d.classList.remove('on'); setTimeout(() => d.remove(), 280);
      }
    });
  }

  /* ---------- 青梧：尚衣女官 ----------
     她不是客服，是个有脾气的人：会记得哪件衣服多久没出门，会念你换太多套，
     会因为你连续穿旧衣而高看你一眼。所有台词都在本地，没有模型、不联网。 */
  const PERSONA = {n:'青梧', t:'尚衣女官'};
  const PERSONA_LINES = {
    calm: [
      '今日风小，穿那件薄的正好。{addr}若不嫌单薄，就这样出门。',
      '衣橱不必大。穿得过来，才是自己的。',
      '{self}不劝{addr}添新衣。{addr}有的，够穿很久。',
      '今日不必更好，只需不同。',
      '晴天宜浅色，阴天宜深色。这不是规矩，是省事。',
      '袖口、领口、鞋面。三处干净，一天就立住了。',
      '{addr}不必每天都好看。有些日子，穿得住就够了。',
      '同一件衣裳，换条裤子就是另一身。这不算偷懒。',
      '衣服是给人穿的，不是给柜子收的。',
      '今日若只想舒服，就穿那件最旧的。它最懂{addr}。'
    ],
    worn: [
      '记下了。袖口收得干净，这一天算数。',
      '这身成了。下次它还会在柜里等着。',
      '穿出去才算衣服，挂在柜里只是一块布。',
      '今日这身，配得上{addr}出门的那条路。',
      '记一笔不难，难的是天天记。{addr}已经胜过多数人。',
      '这一身{self}记着。下回再配，先想到它。',
      '好看不必张扬。今天这样就很好。',
      '穿得舒服，人才有底气。这话{self}说了很多年。'
    ],
    reroll: [
      '又换了。衣橱不急，{self}急。',
      '挑来挑去，其实第一套最顺眼。',
      '换可以。但别换到迟到。',
      '三套之内定下来。再多，就是心虚。',
      '{addr}换的不是衣服，是不想出门。'
    ],
    idle: [
      '柜里有 {n} 件，久未出门。不是它们不好，是还没轮到。',
      '柜里有 {n} 件，上次见天日还是上个月。{addr}抽一天给它们。',
      '{n} 件衣裳在等。它们不说话，{self}替它们说。',
      '{n} 件闲置。若一件都不喜欢，那才该扔；否则只是忘了。'
    ],
    busy: [
      '今日有约，穿搭宜稳。别在最后一刻改主意。',
      '见人先看领口，其次看鞋。这两处干净，就够了。',
      '要见人，就穿那件{addr}穿上不动的。它替{addr}省话。'
    ]
  };

  /* 身份：你先说你是谁，青梧才知道怎么称呼、怎么伺候。
     不做"AI 换皮"，只改她眼里你是谁——丫鬟对公主说话，和对公子说话，本来就不一样。 */
  const ROLES = [
    {id:'princess', n:'公主', addr:'公主', self:'奴婢', you:'您', t:'尚衣女官', face:'assets/qingwu/female.jpg',
     d:'宫里的小主子。想穿得好看，也想被宠着。',
     intro:'奴婢青梧，替公主管衣橱。只用柜里现成的，不劝公主添新衣。',
     ask:'公主今日要见谁？若还没想好，说一句「不想想」，奴婢替您定。',
     sign:'奴婢 青梧 呈',
     voice:['公主不必急，柜子里总有件能穿的。','奴婢把袖口理好了，公主看一眼再定。']},
    {id:'empress',  n:'女皇', addr:'陛下', self:'微臣', you:'陛下', t:'尚衣大臣', face:'assets/qingwu/male.jpg',
     d:'说一不二。衣裳要压得住场，不要花哨。',
     intro:'微臣青梧，掌陛下衣橱。只用柜里现成的，不劝陛下添新衣。',
     ask:'陛下今日要见谁？场面说一句，微臣照场面备。',
     sign:'微臣 青梧 谨呈',
     voice:['陛下不必挑。微臣给一套，穿出去就是。','场面要大，颜色就要少。这是微臣的规矩。']},
    {id:'miss',     n:'小姐', addr:'小姐', self:'奴婢', you:'您', t:'尚衣女官', face:'assets/qingwu/maid.jpg',
     d:'府上的姑娘。日常要体面，出门要稳妥。',
     intro:'奴婢青梧，替小姐管衣橱。只用柜里现成的，不劝小姐添新衣。',
     ask:'小姐今日出门吗？说个去处，奴婢替您挑。',
     sign:'奴婢 青梧 呈',
     voice:['小姐别站风口，先披上这件。','这身不扎眼，走出去也体面。']},
    {id:'young',    n:'公子', addr:'公子', self:'小的', you:'您', t:'掌衣书童', face:'assets/qingwu/aide.jpg',
     d:'府上的少爷。少即是多，别堆。',
     intro:'小的青梧，替公子管衣橱。只用柜里现成的，不劝公子添新衣。',
     ask:'公子今日去哪？说一句，小的替您配。',
     sign:'青梧 呈上',
     voice:['公子少一件，反而利落。','领口干净，比多一件要紧。']}
  ];
  /* 她的话都要过这一道：称呼、自称、敬称跟着身份走，避免对陛下说「奴婢」 */
  function qwSay(t){
    const r = roleOf();
    return String(t || '').replace(/\{addr\}/g, r.addr).replace(/\{self\}/g, r.self).replace(/\{you\}/g, r.you);
  }
  const roleOf = () => {
    let id = 'princess';
    try { id = localStorage.getItem('jx_role') || 'princess'; } catch(e){}
    return ROLES.find(r => r.id === id) || ROLES[0];
  };
  function setRole(id){
    const r = ROLES.find(x => x.id === id); if (!r) return;
    try { localStorage.setItem('jx_role', id); } catch(e){}
    state.chat = [];
    closeSheet();
    renderPersona(); renderMutual(); renderMe(); renderHome(); renderChat();
    setTimeout(() => toast(`${r.addr}，${r.self}记下了`), 160);
  }
  const DRESS_LINES = [
    '{addr}，衣裳{self}已经备好了，都是柜里现成的。',
    '{addr}今日若要见人，穿那件穿惯了的，省话。',
    '{addr}，领口有些皱，{self}先理一理。',
    '{addr}，鞋和包对得上，可以出门了。',
    '{addr}，这套颜色压得住，不用再加东西。'
  ];
  function dressLine(seed){
    return qwSay(DRESS_LINES[Math.abs(seed) % DRESS_LINES.length]);
  }
  function roleSheet(){
    const cur = roleOf();
    openSheet(`
      <h2>你是什么身份</h2>
      <p class="shsub">选一个，青梧就按这个身份称呼您。以后只在这里改，不会每天变。</p>
      <div class="rolelist">
        ${ROLES.map(r => `<button class="roleopt ${r.id === cur.id ? 'on' : ''}" data-act="pickRole" data-role="${r.id}">
          <b>${r.n}</b><span>${r.d}</span><em>${r.self} · 称「${r.addr}」</em>
        </button>`).join('')}
      </div>
      <p class="vprivacy">青梧只是换称呼和口气，不会因为身份改您的搭配结论。这件衣裳适不适合，和您是谁没关系。</p>`);
  }
  const PERSONA_KEY = 'jx_persona';
  const personaOn = () => { try { return localStorage.getItem(PERSONA_KEY) !== '0'; } catch(e){ return true; } };
  const personaIdle = () => ITEMS.filter(it => it.worn <= 6).length;
  function personaPick(list, seed){
    const arr = Array.isArray(list) ? list : [list];
    return arr[Math.abs(seed) % arr.length];
  }
  function personaLines(){
    const out = [];
    const d = new Date();
    const seed = d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate();
    const look = LOOKS[state.look];
    const idle = personaIdle();
    /* 先回答上回的事：她记得你答应过要处理的衣服 */
    const cb = qwCallback();
    const R = roleOf();
    if (cb) out.push(R.addr + '，' + qwSay(cb).replace(/^上回/, '上回'));
    else out.push(dressLine(seed));
    /* 当前这套里如果有久未穿的，她一定先提这个 */
    const cold = look.pieces.map(find).filter(it => it && it.worn <= 6);
    if (cold.length) out.push(`这套里的${cold[0].short}，上一次穿是${cold[0].last}。它值得今天。`);
    out.push(qwSay(personaPick((R.voice || []).concat(PERSONA_LINES.calm), seed)));
    const fr = qwFeels();
    if (fr) out.push(fr);
    if (idle > 0) out.push(qwSay(personaPick(PERSONA_LINES.idle, seed + 1).replace('{n}', idle)));
    if (state.scene && state.scene !== '独处') out.push(qwSay(personaPick(PERSONA_LINES.busy, seed + 2)));
    return out.slice(0, 2);
  }
  function renderPersona(){
    const box = $('#personaCard'); if (!box) return;
    if (!personaOn()){ box.innerHTML = ''; return; }
    const lines = personaLines();
    box.innerHTML = `
      <button class="note" data-act="personaSheet">
        <span class="note-bar"></span>
        <span class="note-body">
          <span class="note-from">${roleOf().n}的${roleOf().t} · ${PERSONA.n}</span>
          ${lines.map(l => `<span class="note-line">${l}</span>`).join('')}
        </span>
        <span class="note-seal">青</span>
      </button>`;
  }
  function personaNote(kind){
    if (!personaOn()) return;
    const d = new Date();
    const seed = d.getDate() + (kind === 'worn' ? 3 : kind === 'reroll' ? 7 : 0);
    const R0 = roleOf();
    const raw = qwSay(personaPick(PERSONA_LINES[kind] || PERSONA_LINES.calm, seed));
    const line = raw.indexOf(R0.addr) === 0 ? raw : R0.addr + '，' + raw;
    const box = document.createElement('div');
    box.className = 'pnote';
    box.innerHTML = `
      <div class="pnote-card">
        <div class="pnote-from">${roleOf().t} · ${PERSONA.n} 呈</div>
        <p class="pnote-line">${line}</p>
        <div class="pnote-foot"><span>${d.getMonth()+1} 月 ${d.getDate()} 日</span><span class="pnote-seal">青</span></div>
        <button class="pnote-x" data-pnoteclose>收下</button>
      </div>`;
    document.querySelector('.phone').appendChild(box);
    requestAnimationFrame(() => box.classList.add('on'));
    const close = () => { box.classList.remove('on'); setTimeout(() => box.remove(), 280); };
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-pnoteclose]')) close(); });
    setTimeout(close, 5200);
  }
  function qwMemoHTML(){
    const m = qwMem();
    const ps = (m.promises || []).filter(p => find(p.id));
    const feels = (m.lastFeels || []).slice(-1)[0];
    if (!ps.length && !feels) return '<div class="qmemo"><div class="qmemo-h">青梧还没记住什么</div><p>去衣橱出口标一件要处理的衣服，她就记住了。</p></div>';
    return `<div class="qmemo">
      <div class="qmemo-h">青梧记得的事</div>
      ${ps.map(p => `<p><b>${find(p.id).short}</b> 要${QW_VERB[p.to] || '处理'} · 第 ${qwDays(p.t) + 1} 天</p>`).join('')}
      ${feels ? `<p>上次记一笔是「${feels.f}」· ${qwDays(feels.t)} 天前</p>` : ''}
      <button class="minilink" data-act="qwForget">让青梧忘掉这些</button>
    </div>`;
  }
  function personaSheet(){
    const lines = personaLines();
    openSheet(`
      <h2>${PERSONA.n}</h2>
      <p class="shsub">${PERSONA.t} · 只管衣橱，不管别的</p>
      <div class="psheet">
        ${lines.map((l, i) => `<p>${l}</p>`).join('')}
        <p class="psheet-sign">${PERSONA.n} 呈 · ${new Date().getMonth()+1} 月 ${new Date().getDate()} 日</p>
      </div>
      ${qwMemoHTML()}
      <p class="shsub" style="margin-top:14px">青梧记得您每件衣服上次穿的日子、您答应过要处理的衣服，也记得您有多少件在吃灰。这些全部写在本机，不联网、不上传。</p>
      <button class="btn btn-ghost" style="margin-top:14px" data-act="personaOff">以后不用青梧提醒</button>
      <p class="vprivacy">身份在「我 → 我的身份」改，别处不改。她不会因为您今天心情变了就换个称呼。</p>`);
  }

  function sheetScene(){
    openSheet(`
      <h2>今天要面对谁</h2>
      <p class="shsub">选一个，整套的颜色和厚度就按这个来。再点一次取消。</p>
      <div class="chips pickwrap">
        ${SCENES.map(s => `<button class="chip${s === state.scene ? ' on' : ''}" data-scene="${s}">${s}</button>`).join('')}
      </div>`);
  }
  function sheetFeel(){
    const mine = (state.myMoods || []).filter(m => !MOOD_BASE.includes(m));
    const all = MOOD_BASE.concat(mine);
    openSheet(`
      <h2>想看起来怎么样</h2>
      <p class="shsub">不是评价你，是选一套衣服该有的劲。</p>
      <div class="chips pickwrap">
        ${all.map(m => `<button class="chip${m === state.tone ? ' on' : ''}" data-mood="${m}">${m}</button>`).join('')}
        <button class="chip chip-more" data-act="moodOther">都不是</button>
      </div>
      <div class="moodinput" id="moodInput" style="margin-top:14px">
        <input id="moodCustom" maxlength="8" placeholder="写一个自己的词，8 字以内">
        <button class="btn btn-primary" data-act="saveMood">用这个词</button>
      </div>`);
  }
  /* ================= 首页 = 跟她说话 + 下面看人 =================
     一个入口做一件事：
     上面是「说」——不知道怎么穿、要见谁、穿完了，都在这儿说；
     下面是「看」——真人的帖子，点进去看全套。
     她不做魔法：所有推荐都从你衣橱里出，规则写在 recommend() 里。 */
  function homeSceneLine(){
    const look = LOOKS[state.look];
    const temp = (look.temp || '22° ·').split('·')[0].trim();
    return `${temp} · ${state.scene ? '今天见' + state.scene : '还没说见谁'}`;
  }
  function chatPush(who, text, look){
    state.chat.push({who, text, look: !!look});
  }
  function recommend(text){
    const R = roleOf();
    const t = String(text || '');
    let tone = '松弛', scene = '', note = '';
    if (/(客户|谈事|开会|面谈)/.test(t)){ tone = '利落'; scene = '客户'; note = '见人，收在两色以内。'; }
    else if (/面试/.test(t)){ tone = '利落'; scene = '老板'; note = '面试不用最正式，但要让人看见肩线。'; }
    else if (/(老板|领导|汇报)/.test(t)){ tone = '利落'; scene = '老板'; note = '抬头说话，领口要清楚。'; }
    else if (/(约会|朋友|晚饭|生日|见面)/.test(t)){ tone = '温柔'; scene = '约会'; note = '留一处亮点就够。'; }
    else if (/(冷|风|雨|降温|凉)/.test(t)){ tone = '温柔'; note = '外面有风，加一件，别硬扛。'; }
    else if (/(同事|上班|通勤)/.test(t)){ tone = '松弛'; scene = '同事'; note = '日常，不必今天最正式。'; }
    else if (/(不知道|随便|都行|看你的|你挑|穿什么)/.test(t)){ tone = '松弛'; note = '那就穿最不用想的那套。'; }
    else if (t) { note = '那就按今天的气色来。'; }
    let idx = Object.prototype.hasOwnProperty.call(TONE2LOOK, tone) ? TONE2LOOK[tone] : 0;
    idx = (typeof v3TuneLook === 'function') ? v3TuneLook(idx) : idx;
    state.look = idx;
    if (scene) state.scene = scene;
    const look = LOOKS[idx];
    const body = `${R.addr}，${note ? note + ' ' : ''}${statement(look)}${look.whys[0] ? '——' + look.whys[0] + '。' : ''}${(typeof v3ColorLine === 'function') ? v3ColorLine() : ''}`;
    return body.replace(/你/g, R.you).replace(/ {2,}/g, ' ').trim();
  }
  function chatSay(text){
    const raw = String(text || '').trim();
    if (!raw) return;
    const R = roleOf();
    chatPush('me', raw);
    obMark('talk');
    if (/(穿完|穿了|穿好|记一笔|记下|已穿)/.test(raw)){
      chatPush('qw', `好，${R.self}记一笔，30 秒。${R.addr}穿过的日子，${R.self}都记着。`);
      renderChat();
      setTimeout(() => sheetRecord(), 420);
      return;
    }
    if (/(换|再来|别的|不要这套)/.test(raw)){
      state.look = (state.look + 1) % LOOKS.length;
      chatPush('qw', `行，换一套。${R.addr}再看这件。`, true);
      renderHome();
      return;
    }
    chatPush('qw', recommend(raw), true);
    renderHome();
  }
  function renderChat(){
    const box = $('#chat'); if (!box) return;
    /* 还没算族群的人，不该看到"狸奴"的默认开场；等有了族群再开口 */
    if (typeof v3RaceId === 'function' && !v3RaceId()){ state.chat = []; return; }
    if (!state.chat.length){
      const R = roleOf();
      const key = new Date().getFullYear() + '-' + mdOf(new Date());
      let first = true;
      try { first = localStorage.getItem('jx_qw_hi') !== key; } catch(e){}
      const nm = v3PetName(), rr = v3Race();
      if (first){
        chatPush('qw', `${v3Nick()}，我是${nm}。柜子里 ${ITEMS.length} 件衣裳，我替你看着。`);
        if (rr) chatPush('qw', `${rr.glyph} ${rr.n}：${rr.sub}。这一族的话，我记着。`);
        chatPush('qw', `今天要见谁？说一句，我替你配；还没想好，就回我一句「不想想」。`);
        try { localStorage.setItem('jx_qw_hi', key); } catch(e){}
      } else {
        chatPush('qw', rr ? rr.voice[0] + ' 今天要见谁？' : '今天要见谁？说一句，我替你配。');
      }
    }
    const qf = roleOf().face;
    const meFace = state.profile.photo
      ? `<span class="msgface" style="background-image:url('${state.profile.photo}')"></span>`
      : avatarInline(state.profile, 'msgface');
    box.innerHTML = state.chat.map((m, i) => {
      if (m.who === 'me') return `<div class="msg me">${meFace}<div class="bub me"><p>${m.text}</p></div></div>`;
      const last = i === state.chat.length - 1;
      const face = `<span class="msgface petface">${petFigure('sit', 'xs', {tier: petTier().i})}</span>`;
      if (m.look && last) return `<div class="msg qw">${face}<div class="bub qw"><p>${m.text}</p>${chatLookHTML()}</div></div>`;
      return `<div class="msg qw">${face}<div class="bub qw"><p>${m.text}</p></div></div>`;
    }).join('');
    /* 只在真的滚不动、或者刚说完话时才贴底；内容只多一点点时留在顶部，
       免得把「22° · 还没说见谁」那行顶到固定标题下面去 */
    const sc = $('#homeScroll');
    if (sc){
      const over = sc.scrollHeight - sc.clientHeight;
      const mine = state.chat.length && state.chat[state.chat.length - 1].who === 'me';
      sc.scrollTop = (mine || over > 160) ? sc.scrollHeight : 0;
      /* 贴底之后，如果上一条被切掉一半贴在顶边，就往回让一点，别留半块气泡 */
      const kids = box.children;
      const lastMsg = state.chat[state.chat.length - 1] || {};
      const prev = (kids.length > 1 && !lastMsg.look) ? kids[kids.length - 2] : null;
      if (prev){
        const r = prev.getBoundingClientRect(), sr = sc.getBoundingClientRect();
        if (r.top < sr.top - 2) sc.scrollTop += Math.round((r.top - sr.top) - 10);
      }
    }
  }
  function chatLookHTML(){
    const look = LOOKS[state.look];
    const pieces = look.pieces.map(id => tile(find(id)));
    return `<div class="chatlook">
      <div class="pieces">${pieces.join('')}</div>
      <div class="chatlook-meta"><span>${look.pieces.length} 件 · 都在你的衣橱里</span><span>${look.temp}</span></div>
      <div class="chatacts">
        <button data-act="reroll">换一套</button>
        <button data-sheet="swap">换一件</button>
        <button data-act="wear">记一笔</button>
        <button data-act="shareCard">存图</button>
        ${v3RaceId() === 'shen' ? '<button data-act="v3Settle">就这样</button>' : ''}
      </div>
    </div>`;
  }
  function renderChatChips(){
    const box = $('#chatChips'); if (!box) return;
    const qs = ['今天穿什么', '要见客户', '有点冷', '穿完了'];
    box.innerHTML = qs.map(q => `<button data-act="chatPick" data-q="${q}">${q}</button>`).join('');
  }
  /* 脚边那只猫：饿不饿、好不好看，都在这一个按钮里 */
  function renderPetHome(){
    const box = $('#homeFoot');
    const h = petHunger(), t = petTier();
    const dead = (typeof v3PetCheck === 'function') ? v3PetCheck() : false;
    const nm = (typeof v3PetName === 'function') ? v3PetName() : '狸奴';
    if (box){
      if (dead){
        box.innerHTML = `<button class="pfhint" data-act="v3PetPage">它没等到你 · 去家园看看</button>`;
      } else {
        const p0 = petState();
        const hint = h.hint || (p0.seen ? '' : `点它，${nm}`);
        box.innerHTML = petFigure(h.mood, 'md', {tap: true, tier: t.i}) +
          (hint ? `<button class="pfhint" data-act="petSheet">${hint}</button>` : '');
      }
    }
    const me = $('#mePet');
    if (me){
      if (dead){
        me.innerHTML = `<b>${nm} 走了</b><span>它等了你很久</span><em>再领一只</em>`;
      } else {
        me.innerHTML = petFigure(h.mood === 'hungry' ? 'hungry' : 'sleep', 'sm', {tier: t.i}) +
          `<b>${nm}</b><span>${t.n} · 亲近 ${petAff()} · 第 ${petDays()} 天</span>` +
          (h.hint ? `<em>${h.hint}</em>` : '');
      }
    }
  }

  function renderHomeRoles(){
    const box = $('#homeRoles'); if (!box) return;
    const cur = roleOf();
    const r = (typeof v3Race === 'function') ? v3Race() : null;
    box.innerHTML = (r ? `<button class="rpill race" data-act="v3RaceCard">${r.glyph} ${r.n}</button>` : '') +
      `<button class="rpill on" data-act="roleSheet">${cur.n}<i class="rchev"></i></button>`;
  }
  function renderHomeToday(){
    const box = $('#homeToday'); if (!box) return;
    const today = mdOf(new Date());
    const rec = state.wears.filter(w => w.d === today).slice(-1)[0];
    const cb = qwCallback();
    const mem = cb ? `<p class="tc-mem">青梧记着：${qwSay(cb)}</p>` : '';
    if (!rec){
      const n = state.wears.length;
      box.innerHTML = `<div class="tc tc-quiet">
        <div class="tc-t">今天还没记</div>
        <p class="tc-p">穿完回来说一声「穿完了」，${roleOf().self}用这笔记下今天。</p>
        <div class="tc-foot"><span>${n ? `这周 ${weekN()} 天 · 一共 ${n} 天` : '从今天开始记'}</span></div>
        ${mem}
      </div>`;
      return;
    }
    const pieces = (rec.pieces || []).map(id => find(id)).filter(Boolean);
    box.innerHTML = `<div class="tc">
      <div class="tc-head"><span class="tc-t">今天 · 已记</span><span class="tc-feel">${rec.feel || '刚刚好'}</span></div>
      ${pieces.length ? `<div class="tc-pieces">${pieces.map(it => `<span class="tc-th">${tile(it)}</span>`).join('')}</div>` : ''}
      <div class="tc-foot"><span>${pieces.length ? pieces.length + ' 件 · 都在你衣橱里' : '今天这身'}</span><button class="minilink" data-act="openRecord">改一笔</button></div>
      ${mem}
    </div>`;
  }
  function weekN(){
    const now = new Date();
    return state.wears.filter(w => {
      const dt = mdToDate(w.d); if (!dt) return false;
      const back = Math.floor((now - dt) / 86400000);
      return back >= 0 && back < 7;
    }).length;
  }
  function renderHomeAside(){
    const box = $('#homeAside'); if (!box) return;
    const now = new Date();
    const pool = ITEMS.filter(it => it.last);
    let line = '';
    if (pool.length){
      const it = pool.slice().sort((a, b) => {
        const da = mdToDate(a.last), db = mdToDate(b.last);
        return (da ? da.getTime() : 0) - (db ? db.getTime() : 0);
      })[0];
      const dt = mdToDate(it.last);
      const days = dt ? Math.max(0, Math.round((now - dt) / 86400000)) : 0;
      if (it && days >= 7) line = `${it.short}已经 ${days} 天没穿了。要穿、要放走，都随您。`;
    }
    if (!line) line = '衣橱里的每一件，青梧都替您记着穿了几次。';
    box.innerHTML = `<div class="aside"><p>${line}</p></div>`;
  }
  function renderHome(){
    const d = new Date();
    const dateEl = $('#homeDate');
    if (dateEl) dateEl.textContent = `${d.getMonth()+1}.${String(d.getDate()).padStart(2,'0')} · 周${'日一二三四五六'[d.getDay()]} · ${(state.profile.city||'深圳')}`;
    const wx = $('#homeWx'); if (wx) wx.textContent = homeSceneLine();
    const gb = $('#homeGuest'); if (gb) gb.hidden = !isGuest();
    const who = $('#homeWho'); if (who) who.textContent = v3PetName();
    const ci = $('#chatInput'); if (ci) ci.placeholder = `跟${v3PetName()}说：要见客户 / 有点冷 / 穿完了`;
    const hv = $('#v-home'); if (hv) hv.classList.toggle('talking', state.chat.some(m => m.who === 'me'));
    renderHomeRoles();
    renderPetHome();
    renderChat();
    renderChatChips();
    renderHomeToday();
    renderHomeAside();
    const tcta = $('#tourCta');
    if (tcta){
      let seen = false;
      try { seen = localStorage.getItem('jx_tour') === '1'; } catch(e){}
      tcta.hidden = true; /* 上手引导接管新人入口，导览留在「我」里 */
      /* 还没看过导览的新人，先别看"45 天没穿"这句，首屏留白更干净 */
      const aside = $('#homeAside');
      if (aside) aside.style.display = seen ? '' : 'none';
    }
    /* 来信只在「打开 App 后的第一次进首页」出现一次，免得叠在别的浮层上 */
    if (!letterTried){
      letterTried = true;
      if (letterDue() && (state.wears.length || Object.keys(exitMap()).length)){
        setTimeout(() => {
          if (state.route !== 'home' || !letterDue()) return;
          if (document.querySelector('.sheet.on, .pnote.on')){
            setTimeout(() => { if (state.route === 'home' && letterDue() && !document.querySelector('.sheet.on, .pnote.on')) showLetter(); }, 4200);
            return;
          }
          showLetter();
        }, 1600);
      }
    }
  }


  /* ---------------- image platform ---------------- */
  /* 封面那三个色块：从衣橱里数出来，带色名，不做假渐变 */
  function topColors(){
    const alias = {'黑':'墨黑','灰':'雾灰','白':'白','棕':'棕','米':'米','驼':'驼','浅蓝':'浅蓝','灰绿':'灰绿','燕麦':'燕麦'};
    const cnt = {};
    (typeof ITEMS !== 'undefined' ? ITEMS : []).forEach(it => { if (it.color) cnt[it.color] = (cnt[it.color] || 0) + 1; });
    const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3);
    if (!top.length) return '<i class="mc-col"><em style="background:#B7A78F"></em><span>未填</span></i>';
    return top.map(n => {
      const hex = (ARCHIVE_COLORS.find(c => c.n === (alias[n] || n)) || {}).hex || '#B7A78F';
      return `<i class="mc-col"><em style="background:${hex}"></em><span>${n}</span></i>`;
    }).join('');
  }

  function renderImage(){
    const a = state.archive;
    const box = $('#imageBody'); if (!box) return;
    const look = LOOKS[state.look] || LOOKS[0];
    const typ = look.tone || look.temp.split('·')[1]?.trim() || '通勤';
    const filled = ['season','colors','shoulder','waist','length'].filter(k => Array.isArray(a[k]) ? a[k].length : Boolean(a[k])).length;
    const done = Object.values(state.courseDone).filter(Boolean).length;
    box.innerHTML = `
      <div class="mirrorbook">
        <button class="mirrorcover" data-go="archive">
          <div class="mc-top"><span>版型档案</span><span>${state.profile.showHeight === false ? '身高未填' : '身高 ' + state.profile.height}</span></div>
          <div class="mc-title">${state.profile.name}的<br>版型与颜色方向</div>
          <div class="mc-sub">肩线 · 腰线 · 长度 · 常穿色</div>
          <div class="mc-bottom">
            <span class="mc-dots">${topColors()}</span>
            <span class="mc-link">看档案 ›</span>
          </div>
        </button>
        <button class="mirrorrow" data-go="outfit">
          <span class="mno">01</span>
          <span class="mbody"><b>穿搭</b><span>${outfitBadges().filter(x => x.done).length} / ${outfitBadges().length} 枚徽章 · 本月 ${wearStats().monthCount} 套</span>
            <span class="mbadges"><i>穿回本 7 件</i><i>零新买</i></span>
          </span>
          <span class="mmeta">${outfitBadges().length} 枚</span><i class="chev"></i>
        </button>
        <button class="mirrorrow" data-go="beauty">
          <span class="mno">02</span>
          <span class="mbody"><b>妆发图鉴</b><span>${HAIR.length} 款发型 · ${MAKEUP.length} 款妆面 · 现代 / 古风 / 二次元</span></span>
          <span class="mmeta">${HAIR.length + MAKEUP.length} 款</span><i class="chev"></i>
        </button>
        <button class="mirrorrow" data-go="body">
          <span class="mno">03</span>
          <span class="mbody"><b>身材与版型</b><span>围度默认收起 · 只给版型建议</span></span>
          <i class="chev"></i>
        </button>
        <button class="mirrorrow" data-go="academy">
          <span class="mno">04</span>
          <span class="mbody"><b>审美学院</b><span>7 天挑战 · 第 ${state.challengeDay} 天 · 官方视频课排期中</span></span>
          <span class="mmeta">${done} / ${COURSES.length} 已学</span><i class="chev"></i>
        </button>
      </div>
      <button class="mirrorfoot" data-go="archive"><span>尺码与颜色档案</span><span>${filled} / 5 已填 · 常穿色与版型 ›</span></button>
`;
  }

  /* 徽章不写死：全部由本机「穿过的搭配」算出来。
     没有记录就全是未解锁，而不是先送你七枚。 */
  function wearStats(){
    const ws = Array.isArray(state.wears) ? state.wears : [];
    const mPrefix = (new Date().getMonth() + 1) + '.';
    const days = new Set(), per = {}, sets = new Set();
    let sameColor = 0;
    ws.forEach(w => {
      if (!w || !w.d) return;
      days.add(w.d);
      const pieces = w.pieces || [];
      const key = pieces.slice().sort().join('+');
      if (key) sets.add(key);
      pieces.forEach(id => { per[id] = (per[id] || 0) + 1; });
      const c = {};
      pieces.map(id => (find(id) || {}).color).filter(Boolean).forEach(x => { c[x] = (c[x] || 0) + 1; });
      if (Object.values(c).some(n => n >= 2)) sameColor++;
    });
    const monthCount = ws.filter(w => w && String(w.d).indexOf(mPrefix) === 0).length;
    const dates = [...days].map(mdToDate).filter(Boolean).sort((a,b) => a-b);
    let streak = 0, run = 0, prev = null;
    dates.forEach(d => {
      run = (prev !== null && Math.round((d - prev) / 86400000) === 1) ? run + 1 : 1;
      prev = d;
      if (run > streak) streak = run;
    });
    const maxPer = Object.values(per).reduce((a,b) => Math.max(a,b), 0);
    return {
      total: ws.length + state.userLooks.length,
      count: ws.length, days: days.size, streak, monthCount,
      used: Object.keys(per).length, wardrobe: ITEMS.length,
      maxPer, distinctSets: sets.size, sameColor
    };
  }

  function outfitBadges(){
    const s = wearStats();
    const lock = '还没到，接着记就会亮';
    return [
      {n:'连续穿搭', at:String(s.streak), unit:'天', v:s.streak + ' 天', tone:'brass',    done:s.streak >= 3,      note:s.streak >= 3 ? `最长连续记到 ${s.streak} 天` : '连续记 3 天就亮'},
      {n:'记满七套', at:String(s.count),  unit:'套', v:s.count + ' 套', tone:'pine',     done:s.count >= 7,       note:s.count >= 7 ? '已经有七套自己的记录' : '再记几套，不用买新的'},
      {n:'衣橱全勤', at:String(s.used),   unit:'件', v:s.used + ' / ' + s.wardrobe, tone:'indigo', done:s.used >= s.wardrobe, note:s.used >= s.wardrobe ? '每件都至少穿过一次' : `还有 ${Math.max(s.wardrobe - s.used, 0)} 件没上身`},
      {n:'一衣多穿', at:String(s.maxPer), unit:'次', v:s.maxPer + ' 次', tone:'clay',   done:s.maxPer >= 3,      note:s.maxPer >= 3 ? '同一件穿过三次以上' : '把一件穿到三次'},
      {n:'零新买',   at:'0',              unit:'件', v:'0 件', tone:'oxblood',           done:true,               note:'这里没有购买入口'},
      {n:'一周不重样', at:String(s.distinctSets), unit:'套', v:s.distinctSets + ' 套', tone:'brass', done:s.distinctSets >= 7, note:s.distinctSets >= 7 ? '七套都是不同组合' : '七套不同组合就亮'},
      {n:'同色系',   at:String(s.sameColor), unit:'套', v:s.sameColor + ' 套', tone:'pine', done:s.sameColor >= 2, note:s.sameColor >= 2 ? '两套以内颜色收在一处' : '一套里两件同色就算'},
      {n:'本月十套', at:String(s.monthCount), unit:'/ 10', v:s.monthCount + ' / 10', tone:'clay', done:s.monthCount >= 10, note:s.monthCount >= 10 ? '这个月已经十套' : '本月记到十套'}
    ];
  }



  /* 徽章：真的做成一枚可以别在衣服上的章——
     黄铜压边 + 一圈齿纹 + 米色珐琅面 + 蚀刻字，下面系一条缎带。 */
  const BTONE = {
    brass:  {ring:['#EFD9A4','#C4A05A','#8A6A2C'], face:['#FBF4E2','#E9DCBE'], ink:'#5B4723', rib:['#F1E8D4','#DBCEB2'], line:'#7B3B33'},
    oxblood:{ring:['#E7C9A6','#B98A63','#7B3B33'], face:['#FAF1E6','#EBD9C8'], ink:'#6A2F28', rib:['#EBD9D2','#D3B7AE'], line:'#7B3B33'},
    pine:   {ring:['#CFDCC9','#8FA890','#4B6650'], face:['#F3F6EE','#DDE6D6'], ink:'#3F5A47', rib:['#E4EBDE','#CBD8C4'], line:'#4B6650'},
    indigo: {ring:['#CBD2E0','#8B98B4','#495471'], face:['#F1F3F8','#DAE0EC'], ink:'#3E4A63', rib:['#E1E5EF','#C7CFDF'], line:'#495471'},
    clay:   {ring:['#EFD3B6','#C08B5F','#8E5F3B'], face:['#FBF2E7','#EBDBc9'], ink:'#7A4E30', rib:['#EFE1D3','#D9C3AC'], line:'#8E5F3B'},
    locked: {ring:['#E3E1DA','#BDbab2','#939087'], face:['#F4F3EE','#E7E5DE'], ink:'#8C8880', rib:['#EDEBE5','#DFDDD6'], line:'#B4B1A8'}
  };
  function badgeSVG(b, i, forceLock){
    const t = BTONE[(b.done && !forceLock) ? (b.tone || 'brass') : 'locked'];
    const id = 'bd' + i;
    let ticks = '';
    for (let k = 0; k < 60; k++){
      const a = (k * 6) * Math.PI / 180;
      const x1 = 66 + 42 * Math.cos(a), y1 = 88 + 42 * Math.sin(a);
      const x2 = 66 + 39 * Math.cos(a), y2 = 88 + 39 * Math.sin(a);
      ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
    }
    return `
      <svg class="medal" viewBox="0 26 132 136" aria-hidden="true">
        <defs>
          <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${t.ring[0]}"/><stop offset=".5" stop-color="${t.ring[1]}"/><stop offset="1" stop-color="${t.ring[2]}"/>
          </linearGradient>
          <radialGradient id="${id}f" cx=".32" cy=".26" r=".92">
            <stop offset="0" stop-color="${t.face[0]}"/><stop offset="1" stop-color="${t.face[1]}"/>
          </radialGradient>
          <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="${t.rib[1]}"/><stop offset=".42" stop-color="${t.rib[0]}"/><stop offset="1" stop-color="${t.rib[1]}"/>
          </linearGradient>
          <filter id="${id}s" x="-25%" y="-20%" width="150%" height="145%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="3" flood-color="#1B1A17" flood-opacity=".15"/>
          </filter>
        </defs>
        <g filter="url(#${id}s)">
          <path d="M49 34h34v114l-17-19-17 19z" fill="url(#${id}b)"/>
          <path d="M60 34h4v111l-4-6z" fill="${t.line}" opacity=".32"/>
          <path d="M72 34h4v105l-4 6z" fill="${t.line}" opacity=".32"/>
          <path d="M49 34h34" stroke="${t.ring[2]}" stroke-width=".8" opacity=".5"/>
          <circle cx="66" cy="88" r="42" fill="url(#${id}r)" stroke="${t.ring[2]}" stroke-width="1"/>
          <g stroke="${t.ring[2]}" stroke-width=".5" opacity=".5">${ticks}</g>
          <circle cx="66" cy="88" r="36.5" fill="url(#${id}f)" stroke="#ffffff" stroke-opacity=".6" stroke-width="1.1"/>
          <circle cx="66" cy="88" r="35" fill="none" stroke="${t.ring[1]}" stroke-opacity=".55" stroke-width=".6"/>
          <circle cx="66" cy="88" r="30" fill="none" stroke="${t.ink}" stroke-opacity=".24" stroke-width=".7" stroke-dasharray="1.2 2.8"/>
          <path id="${id}p" d="M41 90a25 25 0 0 1 50 0" fill="none"/>
          <text class="mdarc" fill="${t.ink}"><textPath href="#${id}p" startOffset="50%" text-anchor="middle">${b.n}</textPath></text>
          <text x="66" y="94" text-anchor="middle" class="mdval" fill="${t.ink}">${b.at}</text>
          <text x="66" y="105" text-anchor="middle" class="mdunit" fill="${t.ink}">${b.unit}</text>
          <path d="M52 108h28" stroke="${t.ink}" stroke-opacity=".16" stroke-width=".7"/>
          <text x="66" y="115.5" text-anchor="middle" class="mdfoot" fill="${t.ink}">${b.done ? 'J I N G X U' : '未 解 锁'}</text>
        </g>
      </svg>`;
  }

  function renderOutfit(){
    const box = $('#outfitBody'); if (!box) return;
    const badges = outfitBadges();
    const st = wearStats();
    const earned = badges.filter(b => b.done).length;
    box.innerHTML = `
      <div class="honorstats">
        <div><b>${earned}</b><span>枚已获得</span></div>
        <div><b>${st.monthCount}</b><span>套本月搭配</span></div>
        <div><b>0</b><span>件新买</span></div>
      </div>
      <div class="honorgrid">
        ${badges.map((b, i) => {
          const vipLocked = !isVip() && i >= 4;
          return `
          <div class="honorcard ${(b.done && !vipLocked) ? '' : 'locked'} ${vipLocked ? 'vipwall' : ''}">
            ${vipLocked ? '<span class="hlock vip">会员</span>' : (b.done ? '' : '<span class="hlock">未解锁</span>')}
            <button class="medalbtn" data-act="badgeSheet" data-i="${i}" aria-label="${b.n}">${badgeSVG(b, i, vipLocked)}</button>
            <b class="hname">${b.n}</b>
            <span class="hnote">${vipLocked ? '会员可见' : b.note}</span>
          </div>`;
        }).join('')}
      </div>
      <p class="honornote">徽章只来自你穿过的搭配，不来自购买、打卡或连续登录。没有新衣服，也能把已有的穿出很多套。${isVip() ? '' : '免费版开 4 枚，其余在会员里。'}</p>`;
  }

  const BOARD_MAX = 6;
  function pieceKey(it){
    if (!it) return '';
    if (it.cat === '连衣裙') return 'dress';
    if (it.cat === '帽子') return 'hat';
    if (it.cat === '包袋') return 'bag';
    if (it.cat === '配饰') return 'acc';
    return it.slot;
  }

  function boardAuto(seedId){
    const seed = find(seedId) || find(LOOKS[state.look].pieces[0]);
    if (!seed) return;
    let base = LOOKS.find(l => l.pieces.includes(seed.id)) || LOOKS[state.look] || LOOKS[0];
    let pieces = (base ? base.pieces.slice() : []).filter(Boolean);
    const key = pieceKey(seed);
    if (key === 'dress'){
      pieces = pieces.filter(pid => !['top','bottom','dress'].includes(pieceKey(find(pid))));
      pieces.unshift(seed.id);
    } else {
      let idx = pieces.findIndex(pid => pieceKey(find(pid)) === key);
      if (idx >= 0) pieces[idx] = seed.id; else pieces.push(seed.id);
    }
    pieces = Array.from(new Set(pieces)).slice(0, BOARD_MAX);
    if (!pieces.includes(seed.id)) pieces[BOARD_MAX - 1] = seed.id;
    // 优先给帽子留右上位置，再补一件包或配饰；不同时叠两件配饰
    const addExtra = key => {
      if (pieces.length >= BOARD_MAX || pieces.some(pid => pieceKey(find(pid)) === key)) return;
      const extra = ITEMS.find(x => !pieces.includes(x.id) && pieceKey(x) === key);
      if (extra) pieces.push(extra.id);
    };
    addExtra('hat');
    if (!pieces.some(pid => ['bag','acc'].includes(pieceKey(find(pid))))) addExtra('bag');
    state.board = {pieces: pieces.slice(0, BOARD_MAX), seed: seed.id, no: String(274 + state.boardSeq++), mode: 'auto'};
    renderBoard();
    const bv = $('#v-board'); if (bv) bv.scrollTop = 0;
    toast(`已自动配成 ${state.board.pieces.length} 件 · 按穿衣顺序排好`);
  }

  // 保留旧入口：从一件开始自动配
  function boardBuild(seedId){ boardAuto(seedId); }

  function boardAdd(id){
    const it = find(id); if (!it) return;
    const pieces = (state.board.pieces || []).slice();
    if (pieces.length >= BOARD_MAX){ toast(`最多 ${BOARD_MAX} 件，先拿掉一件再放`); return; }
    const key = pieceKey(it);
    if (key === 'dress'){
      const rest = pieces.filter(pid => !['top','bottom','dress'].includes(pieceKey(find(pid))));
      state.board.pieces = rest.concat(id).slice(0, BOARD_MAX);
    } else if (pieces.some(pid => pid === id || (!['包袋','配饰'].includes(it.cat) && pieceKey(find(pid)) === key))){
      const old = pieces.find(pid => pid === id) || pieces.find(pid => pieceKey(find(pid)) === key);
      toast(`「${find(old) ? find(old).short : '这个位置'}」已经在了，先拿掉再换`);
      return;
    } else {
      state.board.pieces = pieces.concat(id);
    }
    state.board.mode = 'diy'; state.board.seed = id;
    renderBoard();
    toast(`已放进「${it.short}」`);
  }

  function boardReplace(id){
    const it = find(id); if (!it) return;
    const pieces = (state.board.pieces || []).slice();
    if (!pieces.length) return boardAdd(id);
    const key = pieceKey(it);
    if (key === 'dress'){
      const rest = pieces.filter(pid => !['top','bottom','dress'].includes(pieceKey(find(pid))));
      state.board.pieces = rest.concat(id).slice(0, BOARD_MAX);
    } else {
      let idx = pieces.findIndex(pid => pieceKey(find(pid)) === key);
      if (idx >= 0) pieces[idx] = id;
      else if (pieces.length < BOARD_MAX) pieces.push(id);
      else { toast(`最多 ${BOARD_MAX} 件，先拿掉一件再换`); return; }
      state.board.pieces = pieces;
    }
    state.board.seed = id;
    renderBoard();
    toast(`已换成「${it.short}」`);
  }

  // 保留旧入口：逐件替换
  function boardDIY(id){ boardReplace(id); }

  function boardRemove(id){
    const pieces = (state.board.pieces || []).filter(x => x !== id);
    state.board.pieces = pieces;
    if (!pieces.length) state.board.seed = null;
    renderBoard();
    toast('已拿掉一件，可以再放一件补上');
  }

  function boardTap(id){
    if (!state.board.mode){ toast('先选自动配，还是自己搭'); return; }
    if (state.board.mode === 'diy') return boardAdd(id);
    if (!state.board.pieces.length) return boardAuto(id);
    return boardReplace(id);
  }

  function boardPieceClass(it, all){
    if (!it) return 'bl-extra';
    if (it.cat === '连衣裙') return 'bl-dress';
    if (it.cat === '帽子') return 'bl-hat';
    if (it.slot === 'outer') return 'bl-outer';
    if (it.slot === 'top') return 'bl-top';
    if (it.slot === 'bottom') return 'bl-bottom';
    if (it.slot === 'shoes') return 'bl-shoes';
    if (it.cat === '包袋' || it.cat === '配饰') return 'bl-acc';
    return 'bl-extra';
  }

  function boardAccStyle(it, all){
    if (!it || !(it.cat === '包袋' || it.cat === '配饰')) return '';
    const accs = all.filter(x => x && (x.cat === '包袋' || x.cat === '配饰'));
    const n = Math.max(accs.length, 1), idx = Math.max(accs.findIndex(x => x.id === it.id), 0);
    const top = 25, bottom = 63, gap = 1.5;
    const h = (bottom - top - gap * (n - 1)) / n;
    return `top:${(top + idx * (h + gap)).toFixed(2)}%;height:${h.toFixed(2)}%`;
  }

  function renderBoard(){
    const box = $('#boardBody'); if (!box) return;
    const pieces = (state.board.pieces || []).map(find).filter(Boolean);
    const has = pieces.length > 0;
    const mode = state.board.mode || '';
    const seed = state.board.seed ? find(state.board.seed) : null;

    if (!has && !mode){
      box.innerHTML = `
        <div class="boardstart">
          <div class="bs-eyebrow">先选一种方式</div>
          <button class="bschoice primary" data-act="boardMode" data-v="auto">
            <span class="bsnum">01</span>
            <span class="bsbody"><b>自动配一套</b><span>拖动或点一件，其余按穿衣顺序补齐。上衣在左上，裤子在左下，外套自动叠在内搭上。</span></span>
            <em>›</em>
          </button>
          <button class="bschoice" data-act="boardMode" data-v="diy">
            <span class="bsnum">02</span>
            <span class="bsbody"><b>我自己搭</b><span>从空画面开始，一件一件放。系统会自动排到该在的位置，不让你自己拖位置。</span></span>
            <em>›</em>
          </button>
          <p class="bsnote">两种都能逐件改。自动配最多 6 件：上装、下装、外套、帽子、配饰、鞋。</p>
        </div>`;
      return;
    }

    box.innerHTML = `
      ${has ? `<div class="boardmodebar"><span><b>${mode === 'diy' ? '自己搭' : '自动配'}</b> · ${pieces.length} 件</span><span style="display:flex;gap:12px"><button data-act="boardEdit">${state.board.edit ? '完成' : '编辑'}</button><button data-act="boardReset">重选方式 ›</button></span></div>` : ''}
      <div class="boardwrap">
        <div class="boardcard" id="boardCanvas">
          <div class="bcardtop"><span>NO. ${state.board.no} · 穿衣顺序</span><span>${has ? pieces.length + ' 件 · 零新买' : '从一件开始'}</span></div>
          ${has ? `<div class="boardlook ${state.board.edit ? 'editing' : ''} ${pieces.some(x => x.cat === '外套') ? 'hasouter' : ''} ${pieces.some(x => x.cat === '帽子') ? 'hashat' : 'nohat'}">${pieces.map(it => `
            <div class="boardpiece ${boardPieceClass(it, pieces)}" style="${cg(it)};${boardAccStyle(it, pieces)}">
              <button class="brx" data-act="boardRemove" data-id="${it.id}" aria-label="拿掉 ${it.n}">×</button>
              <span class="blab">${it.slot==='top' && pieces.some(x=>x.slot==='outer') ? '' : it.short}${it.slot==='outer' && pieces.some(x=>x.slot==='top') ? ' · 内搭' : ''}</span>
            </div>`).join('')}</div>` : `
            <div class="boardempty">
              <div class="boardfig"></div>
              <b>${mode === 'diy' ? '第一件放什么？' : '拖一件进来'}</b>
              <span>${mode === 'diy' ? '从下面的衣橱点一件，或直接拖到画面里。' : '点下面的任意单品，系统会自动补齐其余几件。'}</span>
            </div>`}
        </div>
        ${has ? `<div class="boardcaption"><span><b>${statement({pieces:pieces.map(x=>x.id)})}</b><br>${pieces.some(x=>x.slot==='top') && pieces.some(x=>x.slot==='outer') ? '外套叠在内搭上，不另占位置。' : mode === 'diy' ? '自己搭的，点 × 可以拿掉' : seed ? '从「'+seed.short+'」开始，点下面的单品逐件换' : '点下面的单品逐件换'}</span><span>${pieces.length} 件</span></div>
        <div class="boardacts"><button class="primary" data-act="boardSave">存为今天这套</button><button data-act="boardShare" ${pieces.length < 3 ? 'disabled' : ''}>生成分享图 · 3:4</button></div>
        <div class="boardmodebar" style="margin-top:10px"><span>${pieces.length < 3 ? '至少 3 件才能生成分享图' : '分享图只出现这 ' + pieces.length + ' 件'}</span><button data-act="${mode === 'diy' ? 'boardMode' : 'boardShuffle'}" ${mode === 'diy' ? 'data-v="auto"' : ''}>${mode === 'diy' ? '改成自动配 ›' : '换一套 ›'}</button></div>` : `<div class="boardacts"><button data-act="boardReset">${mode === 'diy' ? '重选方式' : '换成自动配'}</button></div>`}
      </div>
      <div class="label">${mode === 'diy' ? '从衣橱拿一件 · 点一下加进画面' : '从衣橱拿一件 · 点一下自动排到对应位置'}</div>
      <div class="boardtray">
        ${ITEMS.map(it => `<button class="boarditem" draggable="true" data-board-item="${it.id}" aria-label="拖拽 ${it.n}"><div class="btile cut" style="${cg(it)}"></div><span>${it.short}</span></button>`).join('')}
      </div>
      <p class="vprivacy">只用衣橱里的衣服，不推荐新买。最多 ${BOARD_MAX} 件，按穿衣顺序摆好；点右上角 × 可以拿掉。</p>`;
  }

  /* ---------------- board share card ---------------- */
  function cssImageUrl(id){
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--c-' + id).trim();
    const m = raw.match(/url\(["']?([^"')]+)["']?\)/);
    return m ? m[1] : '';
  }

  function loadImage(src){
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function wrapCanvasText(ctx, text, maxWidth){
    const lines = []; let line = '';
    for (const ch of text){
      if (ctx.measureText(line + ch).width > maxWidth && line){ lines.push(line); line = ch; }
      else line += ch;
    }
    if (line) lines.push(line);
    return lines.slice(0, 3);
  }

  async function buildBoardShare(){
    const pieces = (state.board.pieces || []).map(find).filter(Boolean);
    if (!pieces.length) throw new Error('empty');
    const canvas = document.createElement('canvas');
    canvas.width = 1080; canvas.height = 1440;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F4F1E9'; ctx.fillRect(0, 0, 1080, 1440);
    ctx.fillStyle = 'rgba(123,59,51,.12)'; ctx.fillRect(0, 0, 1080, 8);
    ctx.fillStyle = '#565248';
    ctx.font = '20px "PingFang SC","Noto Sans CJK SC",sans-serif';
    ctx.fillText('镜叙 · 今日一套', 64, 82);
    ctx.textAlign = 'right'; ctx.fillText('NO.' + state.board.no, 1016, 82); ctx.textAlign = 'left';

    const title = statement({pieces: pieces.map(x => x.id)});
    ctx.fillStyle = '#1B1A17';
    ctx.font = '600 56px "Songti SC","Noto Serif CJK SC",serif';
    const lines = wrapCanvasText(ctx, title, 936);
    lines.forEach((ln, i) => ctx.fillText(ln, 64, 180 + i * 70));
    ctx.fillStyle = '#8B8577';
    ctx.font = '24px "PingFang SC","Noto Sans CJK SC",sans-serif';
    ctx.fillText(`${pieces.length} 件 · 全部来自我的衣橱 · 不买新衣服`, 66, 180 + lines.length * 70 + 22);

    const srcs = pieces.map(p => cssImageUrl(p.imgId || p.id));
    const imgs = await Promise.all(srcs.map(src => src ? loadImage(src).catch(() => null) : null));

    // 穿衣顺序：左上是内搭/外套，左下是下装；右侧从上到下是帽子、配饰、鞋
    const left = 64, top = 340, totalW = 952, totalH = 790;
    const hasOuter = pieces.some(p => p.slot === 'outer');
    const rect = (x, y, w, h) => ({x:left + totalW * x, y:top + totalH * y, w:totalW * w, h:totalH * h});
    const clsOf = p => boardPieceClass(p, pieces);
    const accs = pieces.filter(p => p.cat === '包袋' || p.cat === '配饰');
    const accRect = p => {
      const n = Math.max(accs.length, 1), i = Math.max(accs.findIndex(x => x.id === p.id), 0);
      const t = .25, b = .63, gap = .015, h = (b - t - gap * (n - 1)) / n;
      return rect(.59, t + i * (h + gap), .41, h);
    };
    const drawOrder = {'bl-dress':0,'bl-bottom':1,'bl-top':2,'bl-outer':3,'bl-hat':4,'bl-acc':5,'bl-shoes':6};
    const items = pieces.map((p, i) => {
      const cls = clsOf(p);
      const r = cls === 'bl-dress' ? rect(0, 0, .56, 1)
        : cls === 'bl-bottom' ? rect(0, .44, .56, .56)
        : cls === 'bl-outer' ? rect(-.01, -.01, .60, .68)
        : cls === 'bl-top' ? (hasOuter ? rect(.02, .02, .54, .52) : rect(0, 0, .56, .56))
        : cls === 'bl-hat' ? rect(.64, .01, .36, .22)
        : cls === 'bl-acc' ? accRect(p)
        : cls === 'bl-shoes' ? rect(.63, .68, .36, .31)
        : rect(.59, .67, .41, .33);
      return {p, cls, r, img:imgs[i], order:drawOrder[cls] == null ? 9 : drawOrder[cls]};
    }).sort((a, b) => a.order - b.order);

    items.forEach(({p, r, img}) => {
      if (img){
        const maxW = r.w - 8, maxH = r.h - 28;
        const scale = Math.min(maxW / img.width, maxH / img.height);
        const w = img.width * scale, h = img.height * scale;
        ctx.save();
        ctx.shadowColor = 'rgba(27,26,23,.18)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 10;
        ctx.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2 - 4, w, h);
        ctx.restore();
      } else {
        ctx.fillStyle = '#8B8577'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(p.short, r.x + r.w / 2, r.y + r.h / 2);
        ctx.textAlign = 'left';
      }
    });
    // 标签最后画；外套覆盖内搭时只标外套，避免两个名称打架
    items.forEach(({p, cls, r}) => {
      if (hasOuter && cls === 'bl-top') return;
      const label = cls === 'bl-outer' && pieces.some(x => x.slot === 'top') ? p.short + ' · 内搭' : p.short;
      ctx.fillStyle = '#8B8577'; ctx.font = '17px "PingFang SC","Noto Sans CJK SC",sans-serif';
      ctx.fillText(label, r.x + 4, (cls === 'bl-outer' || cls === 'bl-top') ? r.y + 20 : r.y + r.h - 4);
    });

    ctx.fillStyle = 'rgba(27,26,23,.14)'; ctx.fillRect(64, 1200, 952, 1);
    ctx.fillStyle = '#1B1A17'; ctx.font = '600 26px "Songti SC","Noto Serif CJK SC",serif';
    ctx.fillText('衣服铺开，才知道哪件该留下。', 64, 1274);
    ctx.fillStyle = '#8B8577'; ctx.font = '19px "PingFang SC","Noto Sans CJK SC",sans-serif';
    ctx.fillText('镜叙 · 只和你的衣橱有关', 64, 1320);
    return canvas.toDataURL('image/png');
  }

  function sheetBoardShare(){
    state.boardShareData = null;
    openSheet(`
      <h2>生成小红书分享卡</h2>
      <p class="shsub">3:4 竖图，按穿衣顺序摆好。只出现这一套的几件，不露出衣橱里的其他衣服。</p>
      <div id="shareSlot" style="margin-top:14px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#F4F1E9;min-height:240px;display:flex;align-items:center;justify-content:center;color:var(--ink3);font-size:11px">正在生成…</div>
      <button class="btn btn-primary" style="margin-top:16px" data-act="saveBoardShare" id="saveShare" disabled>保存图片</button>
      <p class="sub" style="margin-top:12px;color:var(--ink3);font-size:11px">发布时建议标题：今天这套，没买一件新衣服。</p>
    `);
    buildBoardShare().then(url => {
      state.boardShareData = url;
      const slot = $('#shareSlot');
      if (slot){ slot.style.minHeight = '0'; slot.innerHTML = `<img src="${url}" style="width:100%;display:block" alt="镜叙搭配分享卡">`; }
      const btn = $('#saveShare'); if (btn) btn.disabled = false;
    }).catch(() => {
      const slot = $('#shareSlot'); if (slot) slot.textContent = '生成失败，请回到卡片再试一次。';
    });
  }

  function renderArchive(){
    const a = state.archive;
    const box = $('#archiveBody'); if (!box) return;
    const sw = a.colors.map(n => ARCHIVE_COLORS.find(c => c.n === n)).filter(Boolean);
    const m = state.measures;
    const shoulder = 18 + (Number(m.shoulder || 38) - 34) * 0.6;
    const waist = 12 + (Number(m.waist || 68) - 60) * 0.35;
    const hip = 16 + (Number(m.hip || 92) - 84) * 0.5;
    const figure = `<svg viewBox="0 0 100 170" role="img" aria-label="按个人档案生成的模拟身形示意">
      <circle cx="50" cy="22" r="8.5" fill="#D9CDBC"/>
      <path d="M50 31 L${50-shoulder} 45 L${50-waist} 72 L${50-waist} 88 L${50-hip} 94 L${50-hip+3} 146 L${50-4} 146 L${50-2} 100 L${50+2} 100 L${50+4} 146 L${50+hip-3} 146 L${50+hip} 94 L${50+waist} 88 L${50+waist} 72 L${50+shoulder} 45 Z" fill="#B9AA95" opacity=".9"/>
      <path d="M${50-shoulder} 45 L${50-shoulder-9} 88 L${50-shoulder-6} 90 L${50-waist-3} 60" fill="none" stroke="#B9AA95" stroke-width="4" stroke-linecap="round"/>
      <path d="M${50+shoulder} 45 L${50+shoulder+9} 88 L${50+shoulder+6} 90 L${50+waist+3} 60" fill="none" stroke="#B9AA95" stroke-width="4" stroke-linecap="round"/>
      <path d="M50 31 L50 95" stroke="#8F806C" stroke-width=".6" opacity=".35"/>
      <circle cx="50" cy="22" r="8.5" fill="none" stroke="#8F806C" stroke-width=".6" opacity=".3"/>
    </svg>`;
    box.innerHTML = `
      <div class="archcard">
        <div class="aclabel">MIRROR NOTE · 尺码与颜色</div>
        <h2>${a.season === '偏暖' ? '暖调，低饱和。' : a.season === '偏冷' ? '冷调，干净对比。' : '中性，避开高饱和。'}</h2>
        <p class="acs">肩线自然，腰线抬高，裤长落在脚踝。不是规则，是穿得顺手的范围。</p>
        <div class="swatches">${sw.map(c => `<span class="sw" style="background:${c.hex}" title="${c.n}"></span>`).join('')}</div>
        <div class="archcols">
          <div><span>肤色</span><b>${a.season}</b></div>
          <div><span>身型</span><b>${a.shoulder} · ${a.waist}</b></div>
        </div>
      </div>

      <div class="simcard">
        <div class="simfigure">${figure}</div>
        <div class="simbody">
          <div class="simlabel">按你的档案生成 · 仅自己可见</div>
          <h3>${state.profile.name}的模拟档案</h3>
          <p>不是照片，也不是身材评分。它只把肩、腰、臀的比例画出来，帮你判断领口、下装和长度方向。</p>
          <div class="simfacts">
            <span><b>${a.shoulder}</b> 肩线</span>
            <span><b>${a.waist}</b> 腰线</span>
            <span><b>${a.length}</b> 长度</span>
          </div>
          <button class="minilink" data-sheet="measure">查看 / 更新围度 ›</button>
          <p class="simnote">围度数字默认收起。想改就点上面；不想看数字，也可以只用版型建议。</p>
        </div>
      </div>

      <div class="label">颜色</div>
      <div class="archrows">
        <div class="archrow"><span>常穿</span><b>${a.colors.join(' / ')}</b></div>
        <div class="archrow"><span>少碰</span><b>荧光粉 / 正紫</b></div>
        <div class="archrow"><span>提气色</span><b>胭脂、灰绿、牛仔蓝</b></div>
      </div>
      <p class="colororigin">来源：按穿着次数从你的衣橱里提取，不是系统猜的。也可以自己改。<br><button data-act="extractColors">从常穿单品重新提取 ›</button></p>

      <div class="label">版型</div>
      <div class="archrows">
        <div class="archrow"><span>肩线</span><b>${a.shoulder}，不垫肩</b></div>
        <div class="archrow"><span>腰线</span><b>${a.waist}，上衣塞一点</b></div>
        <div class="archrow"><span>裤长 / 裙长</span><b>${a.length}，露脚踝</b></div>
      </div>

      <div class="label">场景配比</div>
      <div class="scenebar"><div class="st"><span>通勤</span><span>55%</span></div><div class="sb"><i style="width:55%"></i></div></div>
      <div class="scenebar"><div class="st"><span>日常</span><span>25%</span></div><div class="sb"><i style="width:25%"></i></div></div>
      <div class="scenebar"><div class="st"><span>约会 / 见朋友</span><span>15%</span></div><div class="sb"><i style="width:15%"></i></div></div>
      <div class="scenebar"><div class="st"><span>正式</span><span>5%</span></div><div class="sb"><i style="width:5%"></i></div></div>

      <div class="rows" style="margin-top:20px">
        <button class="row" data-act="toggleAI"><span class="rl">让 AI 读取这份档案</span><span class="rr"><span class="toggle ${a.useAI ? 'on' : ''}"><i></i></span></span></button>
        <button class="row" data-sheet="editArchive"><span class="rl">编辑档案</span><span class="rr">5 项已填 <i class="chev"></i></span></button>
      </div>
      <button class="btn btn-primary" style="margin-top:18px" data-sheet="editArchive">补充档案</button>
      <p class="vprivacy">档案默认私密。AI 只读取你授权的这几项，不读取照片，也不把你的数据放进广场。</p>`;
  }

  function renderBeauty(){
    const box = $('#beautyBody'); if (!box) return;
    const tab = state.beautyTab;
    const seg = `<div class="seg beautyseg">${[['hair','发型'],['makeup','妆容'],['skin','护肤']].map(([k,n]) => `<button class="${tab===k?'on':''}" data-bty="${k}">${n}</button>`).join('')}</div>`;
    const look = LOOKS[state.look] || LOOKS[0];
    const context = `<div class="beautycontext">
      <span class="bcno">NO.${look.no}</span>
      <div class="bcinfo"><b>${look.temp.replace(' · ',' / ')}</b><span>${statement(look)}</span></div>
      <span class="bcnote">按这套看</span>
    </div>`;
    let content = '';
    if (tab === 'hair'){
      const base = HAIR_MATCH[state.look] || HAIR_MATCH[0];
      const hi = state.hairPick === null ? base.i : state.hairPick;
      const h = HAIR[hi] || HAIR[0];
      const hairList = state.hairCat === 'recommend' ? HAIR.slice(0,6) : (state.hairCat === 'all' ? HAIR : HAIR.filter(x => x.cat === state.hairCat));
      content = `
        <div class="matchcard hero">
          <div class="matchimg portrait" style="background-image:var(--${hairImg(hi)})">
            <span class="matchbadge">按 NO.${LOOKS[state.look].no} 领口匹配 · ${base.score}%</span>
            <span class="matchindex">${String(hi+1).padStart(2,'0')} / ${HAIR.length}</span>
          </div>
          <div class="matchtext">
            <div class="mk">今日发型 · 和这套的领口有关</div>
            <h2>${h.n}</h2>
            <p>${hi === base.i ? `${base.tie}。${base.why}` : `${h.why}${h.fit ? ' · ' + h.fit : ''}`}</p>
            <div class="matchactions">
              <button class="primary" data-act="hairMatch">换一个发型</button>
              <button data-sheet="hair" data-i="${hi}">看打理步骤</button>
            </div>
          </div>
        </div>
        <div class="labelrow" style="margin-top:22px"><span class="label">发型图鉴 · ${HAIR.length} 款 · 每款都有示例</span><span class="mini">不按脸型打分</span></div>
        <div class="chips wrap beautycats" style="padding-top:6px">
          ${HAIR_CATS.map(([k,n]) => `<button class="chip ${state.hairCat===k?'on':''}" data-act="hairCat" data-hcat="${k}">${n}</button>`).join('')}
        </div>
        <div class="hairpickrow">
          ${hairList.map((x,i) => { const idx = HAIR.indexOf(x); return `<button class="hairpick ${hi===idx?'on':''}" data-act="pickHair" data-i="${idx}"><span class="hairph" style="background-image:var(--${hairImg(idx)})"></span><b>${x.n}</b><em>${x.t}</em></button>`; }).join('')}
        </div>
        ${state.hairCat === 'recommend' ? `<button class="btn btn-ghost" style="margin-top:14px" data-act="hairCat" data-hcat="all">查看全部 ${HAIR.length} 款 ›</button>` : ''}
        <div class="hairdetail">
          <span>${h.fit}</span>
          <button class="minilink" data-sheet="hair" data-i="${hi}">看打理步骤</button>
        </div>
        <button class="btn btn-ghost" style="margin-top:14px" data-act="hairRemind">${h.cat === 'ancient' ? '设一个妆造提醒' : h.cat === 'anime' ? '存为漫展参考' : '设一个修剪提醒'}</button>
        <p class="vprivacy">推荐按领口、肩线和今天这套的材质来，不按“脸大脸小”评价。每款都配有正脸／侧后示意，现代、古风、二次元分开看；选中一款后，点「看打理步骤」查看打理方式和沟通话术。</p>`;
    } else if (tab === 'makeup'){
      const base = MAKEUP_MATCH[state.look] || MAKEUP_MATCH[0];
      const mi = state.makeupPick === null ? base.look : state.makeupPick;
      const m = MAKEUP_MATCH[mi] || MAKEUP_MATCH[0];
      content = `
        <div class="matchcard hero">
          <div class="matchimg portrait" style="background-image:var(--${m.img})">
            <span class="matchbadge">按 NO.${LOOKS[state.look].no} 穿搭抓取 · ${m.score}%</span>
            <span class="matchindex">0${mi+1} / 03</span>
          </div>
          <div class="matchtext">
            <div class="mk">今日妆面 · 从这套衣服里抓的</div>
            <h2>${m.title}</h2>
            <p>${m.tie}。${m.summary}</p>
            <div class="matchactions">
              <button class="primary" data-act="makeupMatch">换一个妆面</button>
              <button data-sheet="makeup" data-i="${Math.min(mi, MAKEUP.length-1)}">看场景卡</button>
            </div>
          </div>
        </div>
        <div class="mkpicker">
          ${MAKEUP_MATCH.map((x,i) => `<button class="mkpick ${mi===i?'on':''}" data-act="pickMakeup" data-i="${i}"><span class="mkph" style="background-image:var(--${x.img})"></span><b>${x.title}</b></button>`).join('')}
        </div>
        <div class="makeupdetail">
          <div class="mdt"><b>妆面拆解</b><span>粉底 → 口红 · 9 项</span></div>
          <div class="mdgrid">
            ${m.details.map(([l,v,d]) => `<div class="mdcell"><span>${l}</span><b>${v}</b><em>${d}</em></div>`).join('')}
          </div>
        </div>
        <div class="labelrow" style="margin-top:22px"><span class="label">妆面图鉴 · ${MAKEUP.length} 款 · 每款都有示例</span><span class="mini">现代 / 古风 / 二次元</span></div>
        <div class="chips wrap beautycats" style="padding-top:6px">
          ${MAKEUP_CATS.map(([k,n]) => `<button class="chip ${state.makeupCat===k?'on':''}" data-act="makeupCat" data-mcat="${k}">${n}</button>`).join('')}
        </div>
        <div class="mkpicker full">
          ${MAKEUP.filter(x => state.makeupCat === 'all' || x.cat === state.makeupCat).map((x) => { const idx = MAKEUP.indexOf(x); return `<button class="mkpick" data-sheet="makeup" data-i="${idx}"><span class="mkph" style="background-image:var(--${makeupImg(idx)})"></span><b>${x.n}</b><em>${x.cat} · ${x.t}</em></button>`; }).join('')}
        </div>
        <div class="rows" style="margin-top:18px"><button class="row" data-act="bindBeauty"><span class="rl">和今天的 Look 绑定</span><span class="rr"><span class="toggle ${state.bindBeauty ? 'on' : ''}"><i></i></span></span></button></div>
        <p class="vprivacy">每款都有示例图；现代、古风、二次元分开看。只给色号方向、画法和顺序，不推荐具体产品。古风妆面和发型的步骤用于沟通，不替代专业妆造。</p>`;
    } else {
      const report = SKIN_REPORT;
      content = `
        <div class="scanentry">
          <div class="se">皮肤扫描 · 仅自己可见</div>
          <h3>拍一张，看看皮肤现在需要什么。</h3>
          <p>自然光、无滤镜、不逆光。不是给你打分，是把毛孔、油脂、含水量和泛红分开看。</p>
          <div class="scanface">
            <div class="thumb" style="background-image:var(--skin1)"></div>
            <div class="who"><b>上次扫描 · ${report.date}</b>${report.zones[0].d}；${report.zones[2].d}。</div>
            <button class="minilink" data-act="skinReport">看报告</button>
          </div>
          <button class="btn btn-primary" style="margin-top:14px;height:44px;font-size:12.5px" data-sheet="skinScan">拍一张 / 从相册选</button>
        </div>
        <div class="analysis">
          ${report.zones.map(z => `<div class="azone"><span>${z.n}</span><b>${z.v}</b><em>${z.d}</em><div class="bar"><i style="width:${z.p}%"></i></div></div>`).join('')}
        </div>
        <div class="label">护理方向 · 按成分，不按产品</div>
        ${report.plan.slice(0,2).map(p => `<div class="ingredientb"><b>${p.t} · ${p.ing}</b><p>${p.how}</p></div>`).join('')}
        <button class="btn btn-ghost" style="margin-top:16px" data-act="skinReport">看完整护理方案</button>
        <div class="rows" style="margin-top:22px">
          <button class="row" data-act="skinEmpty"><span class="rl">空瓶记录</span><span class="rr">2 个 · 上个月 <i class="chev"></i></span></button>
        </div>
        <p class="vprivacy">这里不诊断皮肤病。持续泛红、刺痛、爆痘或色块变化，去看皮肤科，不要在 App 里猜。扫描照片只在本机，除非你主动保存报告。</p>`;
    }
    box.innerHTML = context + seg + content;
  }

  function renderBody(){
    const box = $('#bodyBody'); if (!box) return;
    box.innerHTML = `
      <div class="measuregrid">
        <div class="measure"><span>肩宽</span><b>${state.measures.shoulder}</b><em>cm · 11.28 更新</em></div>
        <div class="measure"><span>腰围</span><b>${state.measures.waist}</b><em>cm · 11.28 更新</em></div>
        <div class="measure"><span>臀围</span><b>${state.measures.hip}</b><em>cm · 11.28 更新</em></div>
        <div class="measure"><span>大腿围</span><b>${state.measures.thigh}</b><em>cm · 11.28 更新</em></div>
      </div>
      <button class="btn btn-ghost" style="margin-top:12px" data-sheet="measure">更新围度</button>

      <div class="fitcard">
        <b>你的版型结论</b>
        <p>高腰直筒最稳，裤长落在脚踝。上衣选 V 领或小圆领，肩线不要过宽。半身裙选 A 字，不选包臀。</p>
      </div>

      <div class="label">本周动了</div>
      <div class="btycard" style="margin-top:0">
        <div class="bct"><span>${state.moves ? `${state.moves} 次 · 最近 ${state.moveType} ${state.moveTime}` : '还没记 · 走过就记一次'}</span><span class="hairtime">${state.moves ? '' : '—'}</span></div>
        <div class="moveweek">${['一','二','三','四','五','六','日'].map((d,i) => `<i class="${i < state.moves ? 'on' : ''}">${d}</i>`).join('')}</div>
        <div class="movebtns"><button data-sheet="move">记录一次</button><button data-sheet="move">看记录</button></div>
      </div>

      <div class="label">身体数据</div>
      <div class="rows">
        <button class="row" data-act="bodyPrivacy"><span class="rl">身体数据仅自己可见</span><span class="rr">已开启 <i class="chev"></i></span></button>
        <button class="row" data-sheet="measure"><span class="rl">体重记录</span><span class="rr">不参与推荐 · 不公开 <i class="chev"></i></span></button>
      </div>
      <p class="vprivacy">体重只用于版型参考，不排名、不比较、不提醒“该减了”。如果一项数据让你不舒服，可以随时删掉。</p>`;
  }

  function renderAcademy(){
    const box = $('#academyBody'); if (!box) return;
    const done = Object.values(state.courseDone).filter(Boolean).length;
    const next = Math.min(state.challengeDay + 1, 7);
    box.innerHTML = `
      <div class="lessonhero">
        <div class="lh">今日一课 · 5 分钟</div>
        <h2>领口和下颌线：<br>先看领口，不看脸。</h2>
        <p>同一件黑毛衣，圆领把视线停在脸侧，V 领把它往下带。不是显瘦，是换一条视线路径。</p>
        <button class="lbtn" data-sheet="lesson" data-i="0">开始这一课 ›</button>
      </div>

      <div class="labelrow" style="margin-top:22px"><span class="label">官方视频课 · 4 节</span><span class="mini">内测排期</span></div>
      <div class="vidgrid">
        ${ACADEMY_VIDEOS.map((v,i) => `<button class="vcard" data-sheet="video" data-i="${i}">
          <span class="vcover" style="background-image:var(--${v.cover})"><b>${v.t}</b><em>${v.status}</em></span>
          <span class="vbody"><b>${v.n}</b><span>${v.d}</span></span>
        </button>`).join('')}
      </div>
      <p class="vprivacy">视频内容由镜叙编辑，不卖课、不导流老师。内测期先上线封面与大纲；正式版接入真实视频、字幕和播放进度。</p>

      <div class="progressline">
        <div class="pt"><span>7 天胶囊衣橱</span><span>第 ${state.challengeDay} 天 / 7</span></div>
        <div class="pdots">${Array.from({length:7}, (_,i) => `<i class="${i < state.challengeDay ? 'on' : ''}"></i>`).join('')}</div>
        <button class="btn btn-primary" style="margin-top:14px;height:44px;font-size:13px" data-act="challengeNext">${state.challengeDay >= 7 ? '已完成 · 再看一遍' : `继续第 ${next} 天`}</button>
      </div>

      <div class="label">短课 · 已学 ${done} / ${COURSES.length}</div>
      ${COURSES.map((c,i) => `<button class="course" data-sheet="lesson" data-i="${i}"><span class="cnum">0${i+1}</span><span class="cmain"><b>${c.n}</b><span>${c.d}</span></span>${state.courseDone[i] ? '<span class="cdone">已学</span>' : `<span class="ctime">${c.t}</span>`}</button>`).join('')}
      <p class="vprivacy">课程不卖课、不导流老师。学的是一套能自己复用的判断方法。</p>`;
  }

  function tripDate(){
    const d = new Date(); d.setDate(d.getDate() + 1);
    return `${d.getMonth()+1}.${String(d.getDate()).padStart(2,'0')}`;
  }
  function renderWeekplan(){
    const box = $('#weekplanBody'); if (!box) return;
    const idx = state.planDay;
    const day = WEEKDAYS[idx];
    const look = day.plan !== null ? LOOKS[day.plan] : null;
    box.innerHTML = `
      <div class="weekstrip">${WEEKDAYS.map((w,i) => `<button class="wday ${i===idx?'on':''}" data-weekday="${i}"><span>${w.d}</span><b>${w.date}</b>${w.plan!==null?'<i></i>':''}</button>`).join('')}</div>
      <div class="wplan">
        <div class="wpt"><span>${day.date} · 周${day.d}</span><span>${day.plan!==null ? '已排' : '留白'}</span></div>
        <h2>${day.plan!==null ? day.scene : '这一天还没排'}</h2>
        ${look ? `<p class="wps">${statement(look)} ${look.note}</p><div class="wthumbs">${look.pieces.map(id => tile(find(id))).join('')}</div><button class="btn btn-primary" style="margin-top:16px;height:46px;font-size:13px" data-act="planWear" data-i="${day.plan}">就穿这套</button>` : `<p class="wps">不用每天都有灵感。先把有场合的那几天排掉，剩下的当天再决定。</p><button class="btn btn-primary" style="margin-top:16px;height:46px;font-size:13px" data-act="planFill">用今天这套填上</button>`}
      </div>
      <div class="rows" style="margin-top:14px">
        <button class="row" data-sheet="addPlan"><span class="rl">加一个场合</span><span class="rr">见朋友 / 面试 / 旅行 <i class="chev"></i></span></button>
        <button class="row" data-sheet="packing"><span class="rl">旅行打包</span><span class="rr">${tripDate()} · 深圳 3 天 <i class="chev"></i></span></button>
      </div>
      <p class="vprivacy">日历只排用衣橱里已有的搭配。没有的场合，会先告诉你缺哪一件，再决定要不要买。</p>`;
  }

  /* ---------------- wardrobe ---------------- */
  function visibleItems(){
    const q = ($('#wSearch') && $('#wSearch').value || '').trim();
    let list = ITEMS.slice();
    if (state.cat !== 'all') list = list.filter(i => i.cat === state.cat);
    if (state.sub !== 'all') list = list.filter(i => i.sub === state.sub);
    if (state.tagSel.length) list = list.filter(i => state.tagSel.includes(i.tag));
    if (state.colorSel.length) list = list.filter(i => state.colorSel.includes(i.color));
    if (state.setsel !== 'all') list = list.filter(i => (i.sets || []).includes(state.setsel));
    if (q){
      const toks = q.toLowerCase().split(/\s+/).filter(Boolean);
      list = list.filter(i => {
        const hay = (i.n + i.short + i.cat + i.sub + i.color + i.tag).toLowerCase();
        return toks.every(t => hay.includes(t));
      });
    }
    return list;
  }

  function renderCats(){
    const cats = ['all'].concat(CATS);
    const main = cats.map(c => {
      const n = c === 'all' ? ITEMS.length : ITEMS.filter(i => i.cat === c).length;
      return `<button class="cat ${state.cat === c ? 'on' : ''}" data-cat="${c}">${c === 'all' ? '全部' : c}<b>${n}</b></button>`;
    }).join('');
    const mine = state.customs.map(c => {
      const n = ITEMS.filter(i => (i.sets || []).includes(c.id)).length;
      return `<button class="cat custom ${state.setsel === c.id ? 'on' : ''}" data-set="${c.id}">${c.n}<b>${n}</b></button>`;
    }).join('');
    $('#wCats').innerHTML = main + mine;
    $('#wCats').classList.toggle('wrap', cats.length + state.customs.length > 12);
    if (state.cat === 'all'){
      $('#wSubs').style.display = 'none';
      renderSets();
      return;
    }
    const subs = [...new Set(ITEMS.filter(i => i.cat === state.cat).map(i => i.sub))];
    $('#wSubs').style.display = 'flex';
    $('#wSubs').innerHTML = ['all'].concat(subs).map(v => {
      const n = v === 'all' ? ITEMS.filter(i => i.cat === state.cat).length : ITEMS.filter(i => i.sub === v).length;
      return `<button class="${state.sub === v ? 'on' : ''}" data-sub="${v}">${v === 'all' ? '全部' : v}<b>${n}</b></button>`;
    }).join('');
    renderSets();
  }

  function renderSets(){
    const box = $('#wSets'); if (!box) return;
    box.innerHTML = `<span class="sbl">我的分类</span>` +
      state.customs.map(c => {
        const n = ITEMS.filter(i => (i.sets || []).includes(c.id)).length;
        return `<button class="setchip ${state.setsel === c.id ? 'on' : ''}" data-set="${c.id}">${c.n} ${n}</button>`;
      }).join('') +
      `<button class="setadd" data-sheet="cats">＋ 新建 / 管理</button>`;
  }

  function sortItems(list){
    const arr = list.slice();
    if (state.sort === 'recent') arr.sort((a,b) => b.last.localeCompare(a.last));
    else if (state.sort === 'most') arr.sort((a,b) => b.worn - a.worn);
    else if (state.sort === 'idle') arr.sort((a,b) => a.last.localeCompare(b.last));
    else if (state.sort === 'cost') arr.sort((a,b) => (a.price / Math.max(a.worn,1)) - (b.price / Math.max(b.worn,1)));
    else if (state.sort === 'new') arr.sort((a,b) => ITEMS.indexOf(b) - ITEMS.indexOf(a));
    return arr;
  }

  function renderWardrobe(){
    renderCats();
    const fb = $('#wFilterBtn');
    if (fb) fb.classList.toggle('active', state.tagSel.length > 0 || state.colorSel.length > 0);
    const list = sortItems(visibleItems());
    const totalNow = list.length;
    const nothingFiltered = state.cat === 'all' && state.sub === 'all' && !state.tagSel.length && !state.colorSel.length && state.setsel === 'all' && !(($('#wSearch') && $('#wSearch').value || '').trim());
    const cnt = $('#wCount');
    if (cnt) cnt.textContent = nothingFiltered ? `全部单品 · ${ITEMS.length} 件` : `筛出 ${totalNow} / ${ITEMS.length} 件`;
    const sbtn = $('#wSortBtn');
    if (sbtn){
      const sn = (SORTS.find(x => x.v === state.sort) || {}).n || '按分类';
      sbtn.textContent = '排序 · ' + sn.replace('按', '');
    }
    renderFilterBar(totalNow);
    const flat = state.sort !== 'cat' || state.setsel !== 'all';
    let groups;
    if (flat){
      const label = state.setsel !== 'all'
        ? (state.customs.find(c => c.id === state.setsel) || {}).n || '我的分类'
        : (SORTS.find(x => x.v === state.sort) || {}).n;
      groups = [{ c: label, items: list, flat:true }];
    } else {
      groups = state.cat === 'all'
        ? CATS.map(c => ({ c, items: list.filter(i => i.cat === c) })).filter(g => g.items.length)
        : [{ c: state.cat, items: list }];
    }
    const card = it => `
      <button class="wcard ${state.closetOpen ? 'open' : ''}" data-go="item" data-id="${it.id}">
        <div class="wthumb">${tile(it,'',true)}${it.pub ? '<span class="wtag" style="background:var(--ink);color:#F7F4EC">公开</span>' : it.tag === '闲置' ? '<span class="wtag">闲置</span>' : ''}${it.tag === '新入库' && !it.photo ? '<span class="cutmark">已抠图</span>' : ''}</div>
        <div class="nm"><span>${it.n}</span>${state.closetOpen ? `<i>${it.tag || ''}</i>` : ''}</div>
        <div class="mt">${state.closetOpen ? `${it.cat} · ${it.sub} · ${it.color} · 穿过 ${it.worn} 次` : `${it.sub} · 穿过 ${it.worn} 次`}</div>
        ${state.closetOpen ? '<span class="wgo">详情 <i class="chev"></i></span>' : ''}
      </button>`;
    const head = (c, n, extra, kind) => `<div class="wsec"><span class="wsecno">${extra}</span><svg class="whang" width="14" height="10" viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M12 2a2.2 2.2 0 1 1 3 2l-3 3-8 6h16l-8-6"/></svg><span class="wsecname">${c}</span><span class="wseccount">${kind ? (['上装','外套','连衣裙'].includes(kind) ? '挂' : '叠') + ' · ' : ''}${n} 件</span></div>`;
    const grid = $('#wGrid');
    if (grid) grid.classList.toggle('open', !!state.closetOpen);
    $('#wGrid').innerHTML = groups.map((g, gi) => {
      let h = '';
      if (flat) h = head(`<span style="letter-spacing:.06em">${g.c}</span>`, g.items.length, '↕');
      else if (state.cat === 'all' && g.items.length) h = head(g.c, g.items.length, String(gi + 1).padStart(2, '0'), g.c);
      else if (state.cat !== 'all' && g.items.length) h = head(g.c, g.items.length, '01', g.c);
      return h + g.items.map(card).join('');
    }).join('') || (state.setsel !== 'all'
      ? `<div class="emptybox">${petSvg('sleep','md')}
           <b>这个分类还空着</b>
           <p>在单件详情里把它加进这个分类，或者去加一件新的。</p>
           <button class="btn btn-ghost" data-sheet="add">加一件</button></div>`
      : `<div class="emptybox">${petSvg('sit','md')}
           <b>没有同时符合这些条件的衣服</b>
           <p>少选一两条，或者换一个颜色。衣橱里就那么几件，不用为了筛出结果去凑。</p>
           <button class="minilink" data-act="clearAllFilters">清空所有条件</button></div>`);
    const cm = $('#closetMode');
    if (cm) cm.textContent = state.closetOpen ? '收成网格' : '全部展开';
    const wt = $('#wTitle');
    if (wt) wt.textContent = state.wardrobeName;
    renderSets();
  }

  const PAIR_ORDER = {
    '上装':['下装','外套','鞋履','包袋','配饰','连衣裙'],
    '下装':['上装','外套','鞋履','包袋','配饰'],
    '连衣裙':['外套','鞋履','包袋','配饰'],
    '外套':['上装','下装','鞋履','包袋','配饰'],
    '鞋履':['下装','上装','外套','包袋','配饰'],
    '包袋':['上装','下装','外套','鞋履','配饰'],
    '配饰':['上装','下装','外套','鞋履','包袋','帽子'],
    '帽子':['上装','下装','外套','连衣裙','鞋履','包袋']
  };
  function recPairs(it){
    const order = PAIR_ORDER[it.cat] || CATS;
    const pool = ITEMS.filter(x => x.id !== it.id && !(it.links || []).includes(x.id));
    const ranked = [];
    order.forEach((c, ci) => {
      pool.filter(x => x.cat === c).forEach(x => ranked.push({x, s: ci * 10 + (x.color === it.color ? -1 : 0)}));
    });
    ranked.sort((a,b) => a.s - b.s || ITEMS.indexOf(a.x) - ITEMS.indexOf(b.x));
    const rotated = ranked.slice(state.pairOffset % Math.max(ranked.length,1)).concat(ranked.slice(0, state.pairOffset % Math.max(ranked.length,1)));
    return rotated.slice(0,3).map(r => r.x);
  }

  function renderItem(id){
    const it = find(id);
    if (!it) return;
    state.currentItem = id;
    const pairs = recPairs(it);
    const linked = (it.links || []).map(find).filter(Boolean);
    const unit = it.worn ? Math.round(it.price / it.worn) : null;
    const setNames = (it.sets || []).map(sid => (state.customs.find(c => c.id === sid) || {}).n).filter(Boolean);
    $('#itemBody').innerHTML = `
      <div class="itemimg" style="${bg(it)}"></div>
      <p class="itemname">${it.n}</p>
      <div class="itemmeta">${it.cat} · ${it.sub} · ${it.color} · 购入 ¥${it.price}</div>
      <div class="itemacts">
        <button class="ia" data-sheet="editItem" data-id="${it.id}">编辑详情</button>
        <div class="pubwrap"><span id="pubTxt">${it.pub ? '在广场可见' : '仅自己可见'}</span><button class="toggle ${it.pub ? 'on' : ''}" data-act="pub" data-id="${it.id}"><i></i></button></div>
      </div>
      <div class="rows" style="margin-top:0">
        <button class="row" data-sheet="recat" data-id="${it.id}">
          <span class="rl">类别</span>
          <span class="rr">${it.cat} · ${it.sub} <i class="chev"></i></span>
        </button>
        <button class="row" data-sheet="sets" data-id="${it.id}">
          <span class="rl">我的分类</span>
          <span class="rr">${setNames.length ? setNames.join(' · ') : '未加入'} <i class="chev"></i></span>
        </button>
        <div class="row"><span class="rl">公开范围</span><span class="rr">${it.pub ? '广场上只露单品，不带价格' : '只有你自己看得到'}</span></div>
        ${it.note ? `<div class="row"><span class="rl">备注</span><span class="rr">${it.note}</span></div>` : ''}
      </div>
      <div class="stats">
        <div class="stat"><b>${it.worn}</b><span>穿过</span></div>
        <div class="stat"><b>${it.last}</b><span>最近</span></div>
        <div class="stat"><b>${unit === null ? '—' : '¥'+unit}</b><span>单次成本</span></div>
        <div class="stat"><b>${it.worn ? 6 : 0}</b><span>搭过</span></div>
      </div>
      <div class="labelrow"><span class="label">和它最配</span><button class="mini" data-act="refreshPairs">换一批 ›</button></div>
      <p class="shsub" style="margin:4px 0 0">系统按类别和颜色选的，你也可以自己定。</p>
      <div class="pairs">${pairs.map(p => `<button data-go="item" data-id="${p.id}" style="flex:1">${tile(p)}<span class="prtag">推荐 · ${p.sub}</span></button>`).join('')}</div>
      <div class="labelrow"><span class="label">我关联的配件</span><button class="mini" data-sheet="link" data-id="${it.id}">＋ 手动关联</button></div>
      ${linked.length ? `<div class="linked">${linked.map(p => `<div class="linkeditem"><span style="background-image:var(--t-${p.imgId || p.id})"></span>${p.short}<button data-act="unlink" data-id="${it.id}" data-target="${p.id}">×</button></div>`).join('')}</div>` : `<p class="shsub" style="margin:6px 0 0">还没有手动关联。系统推荐在下面，点「＋ 手动关联」可以自己加。</p>`}
      <div class="label">最近穿过</div>
      <div class="rows">
        <div class="row"><span class="rl">11.28 · 通勤</span><span class="rr">4 星</span></div>
        <div class="row"><span class="rl">11.21 · 见朋友</span><span class="rr">4 星</span></div>
        <div class="row"><span class="rl">11.12 · 出差</span><span class="rr">3 星</span></div>
      </div>
      <div class="dock">
        <button class="btn btn-primary" data-act="wearThis" data-id="${id}">今天穿它</button>
      </div>`;
  }

  /* ---------------- mutual ---------------- */
  function feedPieces(f){
    if (f.pieces) return f.pieces;
    const l = LOOKS.find(x => x.id === f.look);
    return l ? l.pieces : [];
  }

  function feedCover(f){
    if (!f.pieces) return `<div class="feedimg" style="background-image:var(--i${f.look})"></div>`;
    const ids = feedPieces(f).filter(id => find(id)).slice(0,4);
    const extra = feedPieces(f).filter(id => find(id)).length - ids.length;
    return `<div class="feedgallery">${ids.map((id, i) => `<div class="fg ${ids.length === 3 && i === 2 ? 'wide' : ''}" style="${bg(find(id))}"></div>`).join('')}${extra > 0 ? `<span class="fgcount">+${extra}</span>` : ''}</div>`;
  }

  function avaFor(who, letter, mine){
    if (mine){
      const a = avatarDef(state.profile);
      return `<span class="ava" style="background:${a.bg};color:${a.fg}">${a.icon}</span>`;
    }
    return `<span class="ava">${letter}</span>`;
  }

  /* 让她挑两套：不是随机，是按"今天见谁 + 想什么劲"给每套打分。
     分数只来自衣服的类别和件数——她能判断的只有这些，不多假装。 */
  function scoreLook(look, i){
    const ps = (look.pieces || []).map(id => find(id)).filter(Boolean);
    const cat = c => ps.filter(x => x.cat === c).length;
    let s = 0;
    if (state.scene === '客户' || state.scene === '老板') s += cat('外套') * 3 + cat('下装') * 2;
    if (state.scene === '约会') s += cat('连衣裙') * 4 + cat('配饰') * 2;
    if (state.scene === '朋友') s += cat('包袋') * 2 + cat('上装');
    if (state.scene === '独处') s += cat('上装') * 2 - cat('外套');
    if (state.scene === '同事') s += cat('下装') + cat('鞋履');
    if (state.tone === '利落') s += cat('下装') * 2 + cat('外套');
    if (state.tone === '温柔') s += cat('连衣裙') * 3 + cat('配饰');
    if (state.tone === '松弛') s += cat('上装') * 2 - cat('鞋履') * 0 + cat('针织') * 0;
    if (state.tone === '有精神') s += cat('外套') * 2;
    if (i === state.look) s -= 100;
    return s;
  }
  function cwPick(){
    const rank = LOOKS.map((l, i) => [i, scoreLook(l, i)])
      .sort((a, b) => b[1] - a[1] || a[0] - b[0]);
    state.cw = rank.slice(0, 2).map(x => x[0]);
    renderAskPanel();
    const box = $('#cwResult');
    if (box) box.scrollIntoView({behavior:'smooth', block:'center'});
  }
  function renderAskPanel(){
    const box = $('#askPanel'); if (!box) return;
    const R = roleOf();
    const picks = (state.cw || []).filter(i => LOOKS[i]);
    box.innerHTML = `
      <div class="askcw">
        <div class="askcw-h">不知道穿什么，就说一声</div>
        <p class="askcw-p">${R.self}按「今天见谁」和「想什么劲」挑两套，都从你柜子里出。挑完直接穿。</p>
        <div class="askrow"><span>见谁</span>
          <div class="chips mini">${SCENES.map(s => `<button class="chip${s === state.scene ? ' on' : ''}" data-scene="${s}">${s}</button>`).join('')}</div>
        </div>
        <div class="askrow"><span>什么劲</span>
          <div class="chips mini">${MOOD_BASE.concat((state.myMoods || []).filter(m => !MOOD_BASE.includes(m))).map(m => `<button class="chip${m === state.tone ? ' on' : ''}" data-mood="${m}">${m}</button>`).join('')}</div>
        </div>
        <button class="btn btn-primary" data-act="cwPick">让她挑两套</button>
        <div id="cwResult">${picks.map((i, k) => {
          const l = LOOKS[i];
          return `<div class="cwpick">
            <div class="cwpick-top"><span>第 ${k + 1} 套</span><span>${(l.pieces || []).length} 件 · 你的衣橱</span></div>
            <div class="pieces">${(l.pieces || []).map(id => tile(find(id))).join('')}</div>
            <p class="look-statement" style="font-size:20px">${statement(l)}</p>
            <div class="whys">${(l.whys || []).join(' · ')}</div>
            <button class="btn btn-ghost" style="margin-top:10px" data-act="cwWear" data-i="${i}">${R.addr}，就穿这套</button>
          </div>`;
        }).join('')}</div>
      </div>`;
  }
  function renderMutual(){
    renderAskPanel();
    const dot = $('#notifyDot');
    if (dot){ dot.textContent = String(state.notifications.length); dot.style.display = state.notifications.length ? '' : 'none'; }
    const avas = arr => `<span class="avastack">${arr.map(l => `<span class="ava">${l}</span>`).join('')}</span>`;
    if (!["ask","look"].includes(state.sqCat)) state.sqCat = "look";
    REQUESTS = REQUESTS.filter(r => !r.ts || (Date.now() - r.ts) < (r.dur || 24) * 3600000);
    const reqs = REQUESTS.length ? REQUESTS.map(r => `
      <button class="reqcard ${r.open ? '' : 'muted'}" data-go="request" data-id="${r.id}">
        <div class="rt"><span class="who">${r.who === '我' ? '我' : '匿名'} · ${r.sc}</span><span class="cd">${r.cd}</span></div>
        <div class="sc">${r.note}</div>
        <div class="thumbs">${r.items.map(id => tile(find(id))).join('')}</div>
        <div class="rf"><span style="display:flex;align-items:center;gap:8px">${avas(r.people || ['我'])}<span>${r.count} 个方案</span></span><span>${r.open ? (r.who === '我' ? `评论 ${(state.reqComments[r.id]||[]).length} · 查看 ›` : `评论 ${(state.reqComments[r.id]||[]).length} · 去出一套 ›`) : '只读'}</span></div>
        <div class="from" style="margin-top:7px">${r.last || ''}</div>
      </button>`).join('') : `
      <div class="emptybox">
        ${petSvg('sit','md')}
        <b>这里还是空的</b>
        <p>还没有人发求助。你可以做第一个：选 3–6 件愿意露出来的衣服，问一句怎么穿，到点自动过期，只在这台手机上。</p>
        <button class="btn btn-ghost" data-sheet="request">发一个求助</button>
      </div>`;
    const feed = FEED.map(f => {
      const likes = f.save + (state.liked[f.id] ? 1 : 0);
      const copies = f.copy + (state.copied[f.id] ? 1 : 0);
      const cmts = (state.comments[f.id] || []).length;
      return `
        <div class="feedcard">
          <button class="feedmain" data-go="post" data-id="${f.id}">
            ${feedCover(f)}
            <div class="feedbody">
              <div class="feedtop">
                <div class="feedwho">${avaFor(f.mine ? f.who : '匿', f.mine ? f.letter : '匿', f.mine)}<span class="feedname">${f.mine ? f.who + ' · 我发布的' : '匿名 · 内测成员'}</span><span class="anonbadge">${f.mine ? '我' : '匿名'}</span></div>
                <span>${f.t}</span>
              </div>
              <div class="feedwhy">${f.why}</div>
              <div class="feedopen">查看整套 ›</div>
            </div>
          </button>
          <div class="feedacts">
            <button class="${state.liked[f.id] ? 'on' : ''}" data-act="likeFeed" data-id="${f.id}">${state.liked[f.id] ? '已收藏' : '收藏'}</button>
            <button class="${state.copied[f.id] ? 'on' : ''}" data-act="copyFeed" data-id="${f.id}">${state.copied[f.id] ? '已参考' : '参考这套'}</button>
            <button data-act="openComments" data-id="${f.id}">评论${cmts ? ' · ' + cmts : ''}</button>
          </div>
        </div>`;
    }).join('');

    const buddyList = BUDDIES.filter(b => state.buddyCat === 'all' || b.cat === state.buddyCat);
    $('#buddyPane').innerHTML = `
      ${state.buddyBooking ? `<div class="buddybooking"><div class="bbt"><span>内测预约意向 · 仅保存在本机</span><span>${state.buddyBooking.time}</span></div><b>${state.buddyBooking.name} · ${state.buddyBooking.type || '服务'}</b><p class="sub" style="margin-top:6px;color:var(--ink3);font-size:11px">正式版会在这里显示“待确认 / 已确认 / 可改期”。内测不会真的通知服务者，也不会收款。</p><button class="btn btn-ghost" style="margin-top:10px;height:38px" data-act="buddyMessage">发消息 · 内测演示</button></div>` : ''}
      <p class="sub" style="margin-top:14px;color:var(--ink3);font-size:11.5px">${buddyList.length} 位示例服务者 · 内测期只登记意向，不接单、不收款</p>
      <div class="chips wrap" style="padding-top:8px">
        ${BUDDY_CATS.map(([k,n]) => `<button class="chip ${state.buddyCat===k?'on':''}" data-act="buddyCat" data-bcat="${k}">${n}</button>`).join('')}
      </div>
      ${buddyList.map(b => `
      <button class="buddy" data-sheet="buddy" data-i="${b.i}">
        <div class="avatar">${b.letter}</div>
        <div class="binfo"><div class="bn">${b.name} · ${b.role || b.cat}</div><div class="bm">${b.meta}</div></div>
        <div class="bp">${b.price}<span>查看档期 ›</span></div>
      </button>`).join('')}
      ${buddyList.length ? '' : `<p class="sub" style="margin-top:18px;color:var(--ink3);font-size:11.5px">这个分类今天没有空位，换一个分类看看。</p>`}
      <div class="guarantee"><b>内测说明</b><span>下列是示例名录，价格与档期都是占位；不会真实派单，也不会扣款。</span></div>
      <p class="sub" style="margin-top:16px;color:var(--ink3);font-size:11.5px">正式版会在这里做审核与档期；现在点「预约」只在本机留一条意向，用来验证流程。</p>`;

    const askView = `
      ${reqs}
      <p class="sub" style="margin-top:14px;color:var(--ink3);font-size:11.5px">成员只看到你勾选的那几件，不会看到整个衣橱。收起后只读，不进入搜索。</p>
      <button class="quizlink" data-go="quiz">${state.quizPass ? '社区公约 · 已通过 3/3' : '第一次来？先花 1 分钟答三题 ›'}</button>`;

    const lookView = `
      <div class="theme" style="margin-top:4px">
        <div class="tt">本周：通勤不费劲</div>
        <div class="td">示例主题 · 只在这台手机上<br>只用衣橱里已有的，不买新衣服。</div>
        <div class="trow">${avas(['南','栗','M','岚'])}<button class="join ${state.joined ? 'on' : ''}" data-act="joinTheme">${state.joined ? '已参加' : '参加这周'}</button></div>
      </div>
      <div class="feed">${feed}</div>
      <p class="sub" style="margin-top:14px;color:var(--ink3);font-size:11px">以上是示例内容：还没有其他真实成员，看到的就是这四套。</p>`;

    $('#squarePane').innerHTML = `
      <div class="squarehead" style="margin-top:12px"><span class="sl">最新</span><button class="pubbtn" data-sheet="compose">＋ 发布</button></div>
      <div class="sqcats">
        <button class="${state.sqCat === 'ask' ? 'on' : ''}" data-sqcat="ask">匿名声援</button>
        <button class="${state.sqCat === 'look' ? 'on' : ''}" data-sqcat="look">搭配灵感</button>
      </div>
      ${state.sqCat === 'ask' ? askView : lookView}
      <p class="sub" style="margin-top:14px;color:var(--ink3);font-size:11.5px">看搭配思路，不看分数。内测期广场里是示例内容，评论只写在本机。</p>`;

    ['buddy','square'].forEach(k => {
      const p = $('#' + k + 'Pane');
      if (p) p.style.display = (state.seg === k) ? 'block' : 'none';
    });
    $$('#mSeg .segbtn, #mSeg button').forEach(b => b.classList.toggle('on', b.dataset.seg === state.seg));
  }

  function renderRequest(id){
    const r = REQUESTS.find(x => x.id === id) || REQUESTS[0];
    state.currentRequest = r.id;
    const mine = r.who === '我';
    const cmts = state.reqComments[r.id] || [];
    $('#requestBody').innerHTML = `
      <div class="eyebrow" style="margin-top:18px">${r.open ? '正在求助' : '已结束'}</div>
      <h1 style="font-size:24px">${r.who} · ${r.sc}</h1>
      <p class="sub">${r.note}</p>
      <div class="livebar"><span class="pulse"></span><span>${r.open ? `${Math.max((r.people || []).length, 1)} 位姐妹正在看这题 · 平均 18 分钟收到第一套` : '已收回 · 方案只读'}</span></div>
      <div class="todaypage" style="margin-top:18px;padding:16px">
        <div class="lbl">${r.cd}</div>
        <div class="thumbs" style="margin-top:12px">${r.items.map(id => tile(find(id))).join('')}</div>
        <div class="from" style="margin-top:12px">只能用${mine ? '你' : '她'}开放的 ${r.items.length} 件。不能推荐新衣服。</div>
      </div>
      <div class="label">姐妹的方案</div>${solutionCards(r)}
      <div class="labelrow" style="margin-top:22px"><span class="label">评论</span><span style="font-size:10px;color:var(--ink3)">${cmts.length} 条 · 只聊衣服</span></div>
      <div class="cmtlist">${cmts.length ? cmts.map(c => `<div class="cmtrow"><span class="ava">${c.letter || c.who.slice(0,1)}</span><div class="cmtbody"><b>${c.who}</b><p>${c.text}</p></div><span class="cmttime">${c.t || '刚刚'}</span></div>`).join('') : `<p class="sub" style="padding:10px 0;color:var(--ink3)">还没有评论，说第一句。</p>`}</div>
      <textarea class="cmtinput" id="reqCmt" maxlength="120" placeholder="只聊这套衣服，不评价人。"></textarea>
      <button class="btn btn-ghost" style="margin-top:10px;height:40px" data-act="sendReqComment" data-id="${r.id}">发送评论</button>
      ${mine ? `<div class="datacard" style="margin-top:14px"><div class="dt">已发布 · 等成员出方案</div><div class="dd">到时间会自动收回。有人出方案、收藏或评论，会出现在「互动消息」。</div></div>` : `<div class="dock"><button class="btn btn-primary" data-sheet="solve" data-id="${r.id}">我也出一套</button></div>`}`;
  }

  function solutionCards(r){
    if (!r.open) return `<p class="sub" style="color:var(--ink3)">求助已收回，方案只保留缩略图。</p>`;
    const sets = [['knit','trousers','flats'],['dress','flats','bag']];
    return sets.map((s, idx) => `
      <div class="reqcard" style="cursor:default">
        <div class="rt"><span class="who">方案 ${idx+1}</span><span style="font-size:11px;color:var(--ink3)">南风 · 158cm</span></div>
        <div class="thumbs" style="grid-template-columns:repeat(3,1fr)">${s.map(id => tile(find(id))).join('')}</div>
        <div class="rf"><span>${idx === 0 ? '同色系更稳，约会不紧张' : '裙子配平底，走多久都不累'}</span><button class="reqlikes" data-act="likeSolution" data-i="${idx}">♡ ${idx === 0 ? 12 : 8}</button></div>
      </div>`).join('');
  }

  /* ---------------- auth ---------------- */
  /* 登录过（手机验证码）才有「上手引导」；游客进来什么都不弹 */
  function isGuest(){
    try { return localStorage.getItem('jx_auth') === 'guest'; } catch(e){ return false; }
  }
  function isMember(){
    try { return localStorage.getItem('jx_auth') === 'member'; } catch(e){ return false; }
  }

  /* ---------------- 会员 · 本地解锁码 ----------------
     没有后端、没有支付通道，只能靠一次性解锁码：
     码里自带校验位，随手乱敲过不了；但截给别人用是防不住的，这点别对用户吹。
     JX + 4 位序号 + 4 位校验（序号与校验都由同一套 FNV-1a 算出） */
  const FREE_LIMIT = 30;
  const VIP_YEAR = 365 * 86400000;
  function jxHash(s){
    let h = 2166136261;
    for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function jxCheck(serial){
    const h = jxHash('jingxu-2026-' + serial).toString(36).toUpperCase();
    return h.slice(-4).padStart(4, '0');
  }
  function jxVerify(code){
    const c = String(code || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (!/^JX[0-9A-Z]{8}$/.test(c)) return false;
    return jxCheck(c.slice(2, 6)) === c.slice(6);
  }
  function vipState(){
    try {
      const s = JSON.parse(localStorage.getItem('jx_vip') || 'null');
      if (!s || !s.ok) return null;
      if (s.until && Date.now() > s.until) return null;
      return s;
    } catch(e){ return null; }
  }
  function isVip(){ return !!vipState(); }
  function vipUntilText(){
    const s = vipState();
    if (!s || !s.until) return '';
    const d = new Date(s.until);
    return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
  }
  function unlockVip(raw){
    if (!jxVerify(raw)) return false;
    const code = String(raw).toUpperCase().replace(/[^0-9A-Z]/g, '');
    try { localStorage.setItem('jx_vip', JSON.stringify({ ok:true, code, until: Date.now() + VIP_YEAR })); } catch(e){}
    return true;
  }
  let codeTimer = null;
  function renderAuth(){
    const reg = state.authMode === 'reg';
    const rf = $('#roleField');
    if (rf) rf.style.display = reg ? 'block' : 'none';
    const curRole = (reg && !state.rolePicked) ? null : roleOf().id;
    $$('#authRoles button').forEach(b => b.classList.toggle('on', b.dataset.role === curRole));
    const t = $('#authTitle'), sub = $('#authSub'), btn = $('#authSubmit');
    if (t) t.textContent = reg ? '先认识一下' : '欢迎回来';
    if (sub) sub.textContent = reg ? '只用来找回你的衣橱。手机号不会出现在社区里。' : '登录后，你的衣橱还在这里。';
    if (btn) btn.textContent = reg ? '注册并开始' : '登录，回到衣橱';
    const box = $('#agreeBox'); if (box) box.classList.toggle('on', state.agree);
    $$('#authSeg button').forEach(b => b.classList.toggle('on', b.dataset.authmode === state.authMode));
  }

  function sendCode(){
    const p = ($('#authPhone') && $('#authPhone').value || '').trim();
    if (!/^1\d{10}$/.test(p)){ toast('手机号好像是 11 位，检查一下'); return; }
    if (state.codeLeft > 0) return;
    state.codeLeft = 60;
    const b = $('#sendCode');
    const paint = () => { if (!b) return; b.textContent = state.codeLeft > 0 ? `已发送 ${state.codeLeft}s` : '重新发送'; b.classList.toggle('wait', state.codeLeft > 0); };
    paint();
    clearInterval(codeTimer);
    codeTimer = setInterval(() => {
      state.codeLeft -= 1;
      if (state.codeLeft <= 0){ state.codeLeft = 0; clearInterval(codeTimer); }
      paint();
    }, 1000);
    toast('验证码已发送 · 演示码 1234');
  }

  function authSubmit(){
    const p = ($('#authPhone') && $('#authPhone').value || '').trim();
    const c = ($('#authCode') && $('#authCode').value || '').trim();
    if (!/^1\d{10}$/.test(p)){ toast('手机号好像是 11 位，检查一下'); return; }
    if (!/^\d{4}$/.test(c)){ toast('验证码是 4 位数字'); return; }
    if (!state.agree){ toast('先勾选同意《社区公约》，再继续'); return; }
    if (state.authMode === 'reg' && !state.rolePicked){ toast('先选一个身份，青梧照这个称呼您'); return; }
    /* 记住"这个人已经进来过"：下次打开直接回今天，不再从欢迎页开始 */
    try { localStorage.setItem('jx_in', '1'); localStorage.setItem('jx_auth', 'member'); localStorage.setItem('jx_phone', p); } catch(e){}
    if (state.authMode === 'reg'){
      show('home');
      toast('已创建 · 衣橱只有你能看见');
      /* 上手引导已移除：现在由初见测试接住新人 */
    } else {
      show('home');
      toast('欢迎回来');
      if (!ob.finished) setTimeout(() => obOpen(), 520);
    }
  }

  /* ---------------- 上手引导：注册之后，一步一步带着做 ----------------
     每一步要么真的做一件事（加衣服 / 说一句 / 记一笔 / 存备份），要么给一句判断。
     做完自动打勾、自动进下一步；退出后底部留一颗小药丸，点开接着走。 */
  const OB = [
    {k:'door', tag:'先认一下门', t:'五个格子，一个口一件事',
     d:'底部五格是固定的：今天决定穿什么，衣橱放衣服，打理是妆发和版型，服务是广场与手艺人，我是设置。',
     why:['同一个功能不会在三个地方都能点进去','找不到就是没有，不会藏起来'],
     cta:'知道了，下一步'},
    {k:'cloth', tag:'第 1 件要做的事', t:'先放三件你常穿的',
     d:'她的搭配只从你柜子里取。柜子空着，她只能拿示例给你看。三件就够开始：一件上装、一条下装、一双鞋。',
     why:['只在你已有的衣服里挑，不推荐买新','拍的照片只存这台手机，不上传'],
     cta:'去衣橱加一件',
     go(){ show('wardrobe'); setTimeout(() => sheetAdd(), 340); }},
    {k:'talk', tag:'第 2 件要做的事', t:'跟她说第一句',
     d:'回「今天」，输入框里已经替你写好一句。可以改成你自己的：明天要见客户 / 今天有点冷 / 不想想。',
     why:['一句话就够，不用挑风格、不用报身材','她先给结论，再给理由，最后才是图'],
     cta:'去说这一句',
     go(){ show('home'); const i = $('#chatInput'); if (i){ i.value = '明天要见客户，不知道穿什么'; i.focus(); } }},
    {k:'look', tag:'看一眼她怎么搭', t:'一套四件，为什么是这四件',
     d:'她给的是整套：上装、下装、鞋，需要时加一件外套。下面会说明这套在什么场合站得住——说的是衣服和场合，不是你。',
     why:['不合适就点「换一套」，她不会劝你将就','不评价长相和身材，不打分'],
     cta:'去首页换一套',
     go(){ show('home'); }},
    {k:'record', tag:'第 3 件要做的事', t:'穿完记一笔，30 秒',
     d:'穿完回来说一声「穿完了」，选一下今天的感觉：刚刚好 / 有点冷 / 被夸了。只存在这台手机，不公开。',
     why:['不催你记，也没有连续天数','记过才会越搭越准'],
     cta:'现在记一笔',
     go(){ show('home'); setTimeout(() => sheetRecord(), 340); }},
    {k:'backup', tag:'第 4 件要做的事', t:'收好自己的备份码',
     d:'「我 → 备份与恢复」会生成一串 JX1. 开头的码。换手机、清缓存之前，先把它粘进备忘录。',
     why:['数据只在这台手机，没有云端账号','这串码不是加密，等于把衣橱抄了一份，别发群里'],
     cta:'去生成备份码',
     go(){ show('me'); setTimeout(() => bkSheet(), 340); }},
    {k:'rule', tag:'最后一句', t:'这里不做什么',
     d:'不推荐买新衣、不评价长相身材、不排名、不催你记、不变现你的数据。这五条写在使用手册里，随时能翻。',
     why:['广场默认匿名，没有榜、没有热门','能说「今天不合适」，不能说「你不好看」'],
     cta:'开始用',
     final:true}
  ];
  /* 每一步指向哪个页面、哪个元素：暗幕挖洞 + 箭头就是指着它 */
  const OB_AT = {door:'home', cloth:'wardrobe', talk:'home', look:'home', record:'home', backup:'me'};
  function obTargetOf(s){
    if (!s) return null;
    if (s.k === 'door') return $('#tabbar');
    if (s.k === 'cloth') return $('#tabbar [data-go="wardrobe"]') || $('#tabbar');
    if (s.k === 'talk') return $('#chatBar') || $('#chatInput');
    if (s.k === 'look'){
      const a = $('[data-act="reroll"]'); if (a && a.offsetHeight > 4) return a;
      const t = $('#homeToday'); if (t && t.offsetHeight > 4) return t;
      const h = $('#homeAside'); if (h && h.offsetHeight > 4) return h;
      return $('#chatChips');
    }
    if (s.k === 'record') return $('#chatChips') || $('#chatBar');
    if (s.k === 'backup') return $('[data-act="backup"]');
    return null;
  }
  let ob = {on:false, i:0, done:[], finished:false};
  try {
    const s = JSON.parse(localStorage.getItem('jx_ob') || 'null');
    if (s && typeof s === 'object'){
      ob.i = Math.max(0, Math.min(OB.length - 1, s.i | 0));
      ob.done = Array.isArray(s.done) ? s.done : [];
      ob.finished = !!s.finished;
    }
  } catch(e){}
  function obSave(){
    try { localStorage.setItem('jx_ob', JSON.stringify({i:ob.i, done:ob.done, finished:ob.finished})); } catch(e){}
  }
  function obOpen(i){
    if (!isMember()){
      ob.on = false;
      toast('登录后带你走一遍');
      show('auth');
      return;
    }
    ob.on = true;
    if (typeof i === 'number') ob.i = Math.max(0, Math.min(OB.length - 1, i));
    if (!$('#obDesc')) return;
    obPaint();
    const m = $('#obMask');
    m.hidden = false;
    /* 目标不在这页：先把用户带到那一页，箭头才指得着 */
    const s0 = OB[ob.i];
    if (s0 && OB_AT[s0.k] && state.route !== OB_AT[s0.k]) show(OB_AT[s0.k]);
    requestAnimationFrame(() => { m.classList.add('on'); obPlace(); });
  }

  /* 暗幕挖洞 + 气泡 + 箭头：按目标元素的真实位置算，切页/横竖屏都重算 */
  /* 只滚目标所在的内部滚动容器，不碰整页（否则底部五格会跟着跑） */
  function obScrollTo(el){
    let p = el.parentElement;
    while (p && p !== document.body){
      const st = getComputedStyle(p);
      if (/(auto|scroll)/.test(st.overflowY) && p.scrollHeight > p.clientHeight + 4){
        const er = el.getBoundingClientRect(), pr = p.getBoundingClientRect();
        p.scrollTop += (er.top + er.height / 2) - (pr.top + pr.height / 2);
        return;
      }
      p = p.parentElement;
    }
  }
  function obPlace(){
    if (!ob.on) return;
    const spot = $('#obSpot'), card = $('#obCard'), arrow = $('#obArrow');
    if (!spot || !card) return;
    const W = window.innerWidth, H = window.innerHeight;
    const s = OB[ob.i];
    let r = null;
    try {
      const el = obTargetOf(s);
      if (el && el.getBoundingClientRect){
        let b = el.getBoundingClientRect();
        /* 目标在屏幕外（矮屏、长列表）就把它所在的滚动容器滚到中间，不动整页 */
        if (b.height > 4 && (b.top < 8 || b.bottom > H - 8)) obScrollTo(el);
        b = el.getBoundingClientRect();
        if (b.width > 4 && b.height > 4 && b.top > -4 && b.bottom < H + 4) r = b;
      }
    } catch(e){}

    const pad = 6;
    if (r){
      spot.hidden = false;
      spot.style.left = Math.round(r.left - pad) + 'px';
      spot.style.top = Math.round(r.top - pad) + 'px';
      spot.style.width = Math.round(r.width + pad * 2) + 'px';
      spot.style.height = Math.round(r.height + pad * 2) + 'px';
      spot.style.borderRadius = (s && s.k === 'door' ? 18 : 14) + 'px';
    } else {
      /* 找不到目标就不挖洞，整页压暗、卡片居中 */
      spot.hidden = false;
      spot.style.left = '0px'; spot.style.top = '0px';
      spot.style.width = W + 'px'; spot.style.height = H + 'px';
      spot.style.borderRadius = '0px';
    }

    card.style.left = '16px'; card.style.right = '16px';
    const h = card.offsetHeight || 240;
    const gap = 14, arrowH = 22;
    let above = false, top = 0;
    if (r){
      const roomAbove = r.top - pad - gap;
      const roomBelow = H - (r.bottom + pad) - gap;
      above = roomAbove >= h + arrowH || roomAbove >= roomBelow;
      top = above
        ? Math.max(8, Math.round(r.top - pad - gap - arrowH - h))
        : Math.min(H - h - 8, Math.round(r.bottom + pad + gap + arrowH));
    } else {
      top = Math.max(30, Math.round((H - h) / 2));
    }
    card.style.top = top + 'px';
    card.style.transformOrigin = above ? 'bottom center' : 'top center';

    if (arrow){
      if (!r){ arrow.hidden = true; }
      else {
        arrow.hidden = false;
        const cx = Math.max(30, Math.min(W - 30, Math.round(r.left + r.width / 2)));
        arrow.style.left = cx + 'px';
        if (above){
          arrow.style.top = (top + h + 2) + 'px';
          arrow.style.transform = 'translateX(-50%) rotate(180deg)';
        } else {
          arrow.style.top = (top - arrowH - 2) + 'px';
          arrow.style.transform = 'translateX(-50%)';
        }
      }
    }
  }
  function obPaint(){
    const s = OB[ob.i]; if (!s) return;
    $('#obStep').textContent = '上手 · ' + String(ob.i + 1).padStart(2, '0') + ' / ' + String(OB.length).padStart(2, '0');
    $('#obTag').textContent = s.tag;
    $('#obTitle').textContent = s.t;
    $('#obDesc').textContent = s.d;
    $('#obWhy').innerHTML = (s.why || []).map(w => `<li>${w}</li>`).join('');
    $('#obCta').textContent = s.cta;
    $('#obDots').innerHTML = OB.map((x, i) => `<i class="${ob.done.includes(x.k) ? 'ok' : ''}${i === ob.i ? ' cur' : ''}"></i>`).join('');
    $('#obFoot').textContent = ob.done.length
      ? `已完成 ${ob.done.length} / ${OB.length} 步 · 随时能退出`
      : `共 ${OB.length} 步 · 大约 3 分钟 · 随时能退出`;
    $('#obSkipStep').textContent = s.final ? '以后在「我 → 使用手册」里翻' : '这步先跳过';
    obPillPaint();
    if (ob.on) obPlace();
  }
  function obClose(){
    ob.on = false;
    const m = $('#obMask');
    if (m){ m.classList.remove('on'); setTimeout(() => { if (!ob.on) m.hidden = true; }, 260); }
    const tb = $('#tabbar'); if (tb) tb.style.display = TABS.includes(state.route) ? 'flex' : 'none';
    obPillPaint();
  }
  function obPillPaint(){
    const p = $('#obPill'); if (!p) return;
    const vis = isMember() && ob.done.length > 0 && !ob.finished && !ob.on && !['welcome','auth','quiz'].includes(state.route);
    p.hidden = !vis;
    if (vis){
      $('#obPillNum').textContent = '上手 ' + Math.min(ob.done.length + 1, OB.length) + '/' + OB.length;
      /* 首页底部有输入条，药丸要抬到输入条上方，别压住「跟青梧说」 */
      const hb = $('#v-home .homebar');
      if (state.route === 'home' && hb && hb.offsetHeight){
        const top = hb.getBoundingClientRect().top;
        p.style.bottom = Math.max(96, Math.round(window.innerHeight - top + 10)) + 'px';
      } else {
        p.style.bottom = '';
      }
    }
  }
  window.addEventListener('resize', () => { if (ob.on) obPlace(); });
  window.addEventListener('orientationchange', () => setTimeout(() => { if (ob.on) obPlace(); }, 260));

  function obStart(){
    if (!$('#obMask')) return;
    ob.finished = false;
    ob.i = Math.max(0, Math.min(OB.length - 1, ob.done.length));
    obSave();
    obOpen(ob.i);
  }
  function obNext(){
    const cur = OB[ob.i];
    if (cur && !cur.final && !cur.go && !ob.done.includes(cur.k)) ob.done.push(cur.k);
    if (OB[ob.i].final){
      ob.done = OB.map(s => s.k); ob.finished = true; obSave(); obClose();
      toast('都试过了 · 手册在「我 → 使用手册」');
      return;
    }
    ob.i = Math.min(ob.i + 1, OB.length - 1);
    obSave(); obPaint();
    const card = $('#obCard'); if (card) card.scrollTop = 0;
  }
  function obDoStep(){
    const s = OB[ob.i];
    if (s && s.go){ obClose(); s.go(); return; }
    obNext();
  }
  /* 做完一件真事之后调用：打勾，推进，留一句回应 */
  function obMark(k){
    if (ob.finished) return;
    const idx = OB.findIndex(s => s.k === k);
    if (idx < 0) return;
    const first = !ob.done.includes(k);
    if (first) ob.done.push(k);
    if (ob.on && ob.i === idx){
      obSave(); toast('✓ 这步好了');
      setTimeout(obNext, 620);
      return;
    }
    if (!ob.on && ob.i === idx) ob.i = Math.min(idx + 1, OB.length - 1);
    obSave(); obPillPaint();
    if (first && ob.done.length === OB.length - 1) toast('还剩一步 · 看看这里不做什么');
    /* 做完一件真事，把卡片接回来，别让用户自己找下一步 */
    if (first && !ob.on && !ob.finished){
      setTimeout(() => { if (!ob.on && !ob.finished && state.route !== 'auth') obOpen(); }, 1500);
    }
  }

  /* ---------------- 功能导览：底部五格，逐格讲一遍 ---------------- */
  const TOUR = [
    {r:'home', t:'今天 · 说一句就够了',
     d:'跟她说「明天要见客户」「有点冷」就行。她给你一套，四件全从你自己的柜子里出。不用挑风格，也不用报身材。'},
    {r:'wardrobe', t:'衣橱 · 你的衣服都在这',
     d:'加一件、改标签、放走一件。先放几件真的进来，她才搭得准。这个柜子只有你能看见，不排名、不公开。'},
    {r:'image', t:'打理 · 动手的地方',
     d:'妆发图鉴、身材与版型、审美学院都在这。只给做法和版型建议，不给长相打分。'},
    {r:'mutual', t:'服务 · 广场与手艺人',
     d:'匿名发帖问「周五约会穿什么」，也能找搭配师、收纳师、改衣。右上角铃铛是别人回你的消息。'},
    {r:'me', t:'我 · 设置都在这一格',
     d:'身份、皮肤、会员、周报、排期、导出、备份、衣橱出口。想改称呼也只在「我的档案」里改，它不会每天变。'}
  ];
  let tourI = 0;

  function tourPlace(){
    const step = TOUR[tourI]; if (!step) return;
    const tab = document.querySelector('.tab[data-go="' + step.r + '"]');
    const hole = $('#tourHole'), card = $('#tourCard'), phone = $('.phone');
    if (!tab || !hole || !card) return;
    const b = tab.getBoundingClientRect();
    const p = phone ? phone.getBoundingClientRect() : {left:0, top:0, bottom:window.innerHeight};
    const pad = 9;
    hole.style.left = (b.left - p.left - pad) + 'px';
    hole.style.top = (b.top - p.top - pad) + 'px';
    hole.style.width = (b.width + pad * 2) + 'px';
    hole.style.height = (b.height + pad * 2) + 'px';
    card.style.bottom = (p.bottom - b.top + 18) + 'px';
  }

  function tourRender(){
    const step = TOUR[tourI]; if (!step) return;
    const t = $('#tour'); if (!t) return;
    t.hidden = false;
    $('#tourStep').textContent = '功能导览 ' + String(tourI + 1).padStart(2,'0') + ' / ' + String(TOUR.length).padStart(2,'0');
    $('#tourTitle').textContent = step.t;
    $('#tourDesc').textContent = step.d;
    $('#tourNext').textContent = (tourI === TOUR.length - 1) ? '开始用' : '下一步';
    show(step.r);
    requestAnimationFrame(tourPlace);
    setTimeout(tourPlace, 340);
  }

  function tourStart(){ tourI = 0; tourRender(); }
  function tourNext(){
    if (tourI >= TOUR.length - 1){ tourEnd(); return; }
    tourI += 1; tourRender();
  }
  function tourEnd(){
    const t = $('#tour'); if (t) t.hidden = true;
    try { localStorage.setItem('jx_tour', '1'); } catch(e){}
    show('home');
    toast('导览看完了 · 「我 → 功能导览」随时再看');
  }

  /* ---------------- quiz ---------------- */
  function renderQuiz(){
    const body = $('#quizBody');
    if (!body) return;
    const q = QUIZ[state.quizI];
    const pct = state.quizDone ? 100 : (state.quizI / QUIZ.length) * 100;
    const head = `<div class="qtop"><span>${state.quizDone ? '结果' : '第 ' + ['一','二','三'][state.quizI] + ' 题'}</span><span>${state.quizDone ? '已完成' : state.quizI + 1 + ' / ' + QUIZ.length}</span></div><div class="qtrack"><i style="width:${pct}%"></i></div>`;
    if (state.quizDone){
      const pass = state.quizScore === QUIZ.length;
      body.innerHTML = head + `
        <div class="qresult">
          <div class="qscore">${state.quizScore} <small>/ ${QUIZ.length}</small></div>
          <div class="qrmeta">${pass ? '边界清楚了。<br>以后在「服务与灵感」里，按这三条来。' : '还差一题。再看一遍解释，重答一次就好。'}</div>
          ${pass ? '<div class="qbadge">已通过 · 社区守则 03</div>' : ''}
          <div style="margin-top:24px">
            ${pass ? `<button class="btn btn-primary" data-go="mutual">去服务与灵感</button>` : `<button class="btn btn-primary" data-act="quizRestart">再答一次</button>`}
            <button class="btn btn-ghost" style="margin-top:10px" data-sheet="rules">只看三条条款</button>
          </div>
        </div>`;
      return;
    }
    const answered = state.quizSel !== null;
    body.innerHTML = head + `
      <div class="q">
        <h3>${q.q}</h3>
        ${q.opts.map((o, i) => {
          let cls = '';
          if (answered){
            if (i === q.a) cls = 'right';
            if (i === state.quizSel && i !== q.a) cls = 'wrong';
          }
          const mark = answered ? (i === q.a ? '对' : (i === state.quizSel ? '不是这个' : '')) : '';
          return `<button class="qopt ${cls}" data-act="quizSel" data-i="${i}"><b>${'ABC'[i]}</b><span>${o}</span><span class="mark">${mark}</span></button>`;
        }).join('')}
        ${answered ? `<div class="qwhy"><b>为什么</b> · ${q.why}</div>
          <button class="btn btn-primary" style="margin-top:16px" data-act="quizNext">${state.quizI === QUIZ.length - 1 ? '看结果' : '下一题'}</button>` : ''}
      </div>`;
  }

  /* ---------------- me ---------------- */
  /* ---------------- member ---------------- */
  function memberReport(){
    const ws = Array.isArray(state.wears) ? state.wears : [];
    const per = {};
    ws.forEach(w => (w.pieces || []).forEach(id => { per[id] = (per[id] || 0) + 1; }));
    const top = Object.entries(per).sort((a, b) => b[1] - a[1])[0];
    const topItem = top ? find(top[0]) : null;
    const idle = ITEMS.filter(it => it.tag === '闲置');
    return {
      sets: ws.length + (state.userLooks || []).length,
      days: new Set(ws.map(w => w.d)).size,
      used: Object.keys(per).length,
      wardrobe: ITEMS.length,
      topName: topItem ? topItem.n : '',
      topN: top ? top[1] : 0,
      idleN: idle.length,
      idleVal: idle.reduce((n, it) => n + (Number(it.price) || 0), 0)
    };
  }

  function renderMember(){
    const vip = isVip();
    const st = $('#vipStatus');
    if (st) st.innerHTML = vip
      ? `<div class="vipon"><div class="vt">已开通<em>会员</em></div><div class="vd">有效期到 ${vipUntilText()} · 不自动续费</div></div>`
      : `<div class="vipoff"><div class="vt">未开通</div><div class="vd">现在用的是免费版：衣橱 30 件 · 图鉴近 30 天 · 4 枚徽章</div></div>`;
    const r = memberReport();
    const box = $('#vipReport');
    if (box){
      const cell = (v, k) => `<div class="vrrow"><b>${v}</b><span>${k}</span></div>`;
      const cells = cell(r.sets, '套记录') + cell(r.days, '天记过')
        + cell(`${r.used} / ${r.wardrobe}`, '件上过身') + cell(r.idleN, '件闲置');
      const line = vip
        ? (r.topName ? `最常穿的还是 ${r.topName}，一年上身 ${r.topN} 次。闲置的 ${r.idleN} 件，当初一共花了 ¥${r.idleVal}。` : '还没有穿过的记录，记一套就能算了。')
        : '最常穿的是哪一件、闲置那几件值多少钱——会员里才显示。';
      box.innerHTML = `<div class="vipreport grid2${vip ? '' : ' blurnum'}">${cells}</div>
        <p class="vpline">${line}</p>
        <p class="sub" style="font-size:11px;color:var(--ink3)">${vip ? '全部由本机记录现算，没有估算，也没有编造。' : '这四个数一直存在你手机上。输入解锁码后立刻显示，不用重新录。'}</p>`;
    }
  }

  function renderMe(){
    renderPetHome();
    const rv2 = $('#raceRowVal');
    if (rv2){ const rr = (typeof v3Race === 'function') ? v3Race() : null; rv2.textContent = rr ? `${rr.glyph} ${rr.n}` : '没算过'; }
    const pv = $('#petRowVal');
    if (pv){ pv.textContent = (typeof v3PetName === 'function') ? v3PetName() : '狸奴'; }
    const rv = $('#roleRowVal');
    if (rv) rv.textContent = roleOf().n;
    const p = state.profile;
    if ($('#memberBadge')) $('#memberBadge').textContent = isVip() ? '会员' : '免费版';
    if ($('#memberRowVal')) $('#memberRowVal').innerHTML = (isVip() ? `会员 · 到 ${vipUntilText()}` : '免费版 · 30 件') + ' <i class="chev"></i>';
    const av = $('#meAvatar');
    paintAvatar(av, p);
    const skv = $('#skinRowVal');
    if (skv) skv.innerHTML = `${(SKINS.find(k => k.id === state.skin) || SKINS[0]).n} <i class="chev"></i>`;
    const nm = $('#meName'); if (nm) nm.textContent = p.name;
    const meta = $('#meMeta');
    let dayN = 1;
    try {
      let since = localStorage.getItem('jx_since');
      if (!since){ since = String(Date.now()); localStorage.setItem('jx_since', since); }
      dayN = Math.max(1, Math.floor((Date.now() - Number(since)) / 86400000) + 1);
    } catch(e){}
    if (meta) meta.textContent = `${p.age} · ${p.city} · 衣橱 ${ITEMS.length} 件 · 第 ${dayN} 天`;
    const savedN = $('#savedCount');
    if (savedN) savedN.textContent = String(Object.values(state.bookmarked).filter(Boolean).length);
    const notifyN = $('#notifyCount');
    if (notifyN) notifyN.textContent = state.notifications.length ? String(state.notifications.length) : '还没有';
    const atlasN = $('#atlasMeCount');
    if (atlasN) atlasN.textContent = String(wearStats().total);
    const acct = $('#acctRowVal');
    if (acct) acct.textContent = isMember() ? `手机号 · ${(localStorage.getItem('jx_phone') || '').replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2') || '已登录'}` : '游客 · 未登录';
    const rs = $('#rulesState');
    if (rs) rs.innerHTML = state.quizPass ? '已通过 · 守则 03 <i class="chev"></i>' : '3 题 · 约 1 分钟 <i class="chev"></i>';
    const ms = $('#mentorState');
    if (ms) ms.innerHTML = state.mentorApplied ? '审核中 <i class="chev"></i>' : '审核制 <i class="chev"></i>';
  }

  /* ---------------- community detail / saved / notify ---------------- */
  function renderPost(id){
    const f = FEED.find(x => x.id === Number(id));
    if (!f){ $('#postBody').innerHTML = '<p class="sub">这套已经收回或删除了。</p>'; return; }
    state.currentPost = f.id;
    const pieces = feedPieces(f);
    const likes = f.save + (state.liked[f.id] ? 1 : 0);
    const copies = f.copy + (state.copied[f.id] ? 1 : 0);
    const p = state.profile;
    const meta = `${f.city}${f.showH === false ? '' : ' · ' + f.h}`;
    const notes = state.notifications.filter(n => n.post === f.id);
    const mine = !!f.mine;
    const grid = pieces.map(pid => find(pid)).filter(Boolean).map(tile).join('');
    const interactions = notes.length ? notes.map(n => `
      <div class="notifyrow" style="cursor:default">
        <span class="ava">${n.letter}</span>
        <div class="notifytxt"><b>${n.who}</b> ${n.type === 'like' ? '喜欢了你这一套' : '抄了你这套的思路'}</div>
        <span class="notifytime">${n.t}</span>
      </div>`).join('') : '<p class="shsub">刚发出去，还没有人互动。别急。</p>';
    $('#postBody').innerHTML = `
      <div class="postauthor">
        ${avaFor(f.who, f.letter, mine)}
        <div><div class="postwho">${f.who}${mine ? '<span class="minebadge">我发布的</span>' : ''}</div><div class="postmeta">${meta}</div></div>
        <span class="posttime">${f.t}</span>
      </div>
      <div class="postgrid">${grid}</div>
      <p class="postcap">${f.why}</p>
      <p class="postnote">${pieces.length} 件都来自${mine ? '你' : '她'}的衣橱。没有推荐新衣服，也不带购买链接。</p>
      <div class="poststats">
        <div><b>${likes}</b><span>${mine ? '被喜欢' : '喜欢'}</span></div>
        <div><b>${copies}</b><span>${mine ? '被抄' : '被抄'}</span></div>
        <div><b>${pieces.length}</b><span>件单品</span></div>
      </div>
      <div class="postacts">
        <button class="${state.liked[f.id] ? 'on' : ''}" data-act="likePost" data-id="${f.id}">${state.liked[f.id] ? '已喜欢' : '喜欢'} ${likes}</button>
        <button class="${state.bookmarked[f.id] ? 'on' : ''}" data-act="bookmarkPost" data-id="${f.id}">${state.bookmarked[f.id] ? '已收藏' : '收藏'}</button>
        <button class="${state.copied[f.id] ? 'on' : ''}" data-act="copyPost" data-id="${f.id}">${state.copied[f.id] ? '已抄' : '抄这套'} ${copies}</button>
        <button data-act="openComments" data-id="${f.id}">评论 ${(state.comments[f.id] || []).length}</button>
      </div>
      ${(state.comments[f.id] || []).length ? `<div class="postcmtpreview"><div class="label">评论</div>${(state.comments[f.id] || []).slice(-2).map(c => `<div class="pcrow"><b>${c.who}</b><span>${c.text}</span></div>`).join('')}<button class="minilink" style="margin-top:8px" data-act="openComments" data-id="${f.id}">看全部 / 写评论 ›</button></div>` : `<button class="minilink" style="margin-top:14px" data-act="openComments" data-id="${f.id}">还没有评论 · 写第一句 ›</button>`}
      ${mine ? `<div class="interact"><div class="label">谁喜欢了 / 谁抄了</div>${interactions}</div>` : `
        <div class="datacard" style="margin-top:24px"><div class="dt">为什么你能看到这套</div><div class="dd">她主动发布到广场，并放开了这套的 ${pieces.length} 件单品。你只能抄思路，不能看到她的整个衣橱。</div></div>`}
      <div style="height:20px"></div>`;
  }

  function refreshFeedViews(){
    renderMutual();
    if (state.route === 'post') renderPost(state.currentPost);
    if (state.route === 'saved') renderSaved();
    if (state.route === 'notify') renderNotify();
    renderMe();
  }

  function renderSaved(){
    const list = FEED.filter(f => state.bookmarked[f.id]);
    const p = state.profile;
    $('#savedBody').innerHTML = `
      <div class="poststats" style="margin-top:18px"><div><b>${list.length}</b><span>套收藏</span></div><div><b>${list.reduce((n,x) => n + (x.pieces ? x.pieces.length : 4), 0)}</b><span>件被盘活</span></div></div>
      ${list.length ? `<div class="savedlist">${list.map(f => {
        const first = f.pieces ? find(f.pieces[0]) : null;
        const thumb = first ? bg(first) : `background-image:var(--i${f.look})`;
        return `<button class="savedcard" data-go="post" data-id="${f.id}">
          <div class="savedthumb" style="${thumb}"></div>
          <div class="savedinfo">
            <div class="savedname">${f.who} · ${f.city}</div>
            <div class="savedwhy">${f.why}</div>
            <div class="savedmeta">${feedPieces(f).length} 件 · 喜欢 ${f.save} · 抄 ${f.copy}</div>
          </div>
          <i class="chev"></i>
        </button>`;
      }).join('')}</div>` : `<div class="datacard" style="margin-top:20px"><div class="dt">还空着</div><div class="dd">在广场看到想留着的搭配，点「收藏」。它就会出现在这里，不会混进你的衣橱。</div></div>`}
      <button class="btn btn-ghost" style="margin-top:18px" data-go="mutual">去广场看看</button>
      <p class="sub" style="margin-top:16px;color:var(--ink3);font-size:10.5px">收藏只保存思路和单品编号。作者删除后，这里也会同步消失。</p>`;
  }

  function renderNotify(){
    const minePosts = FEED.filter(f => f.mine);
    const likes = minePosts.reduce((n,f) => n + f.save + (state.liked[f.id] ? 1 : 0), 0);
    const copies = minePosts.reduce((n,f) => n + f.copy + (state.copied[f.id] ? 1 : 0), 0);
    const items = state.notifications.slice();
    $('#notifyBody').innerHTML = `
      <div class="poststats" style="margin-top:18px">
        <div><b>${likes}</b><span>累计被喜欢</span></div>
        <div><b>${copies}</b><span>累计被抄</span></div>
        <div><b>${minePosts.length}</b><span>套已发布</span></div>
      </div>
      <div class="label">最近互动</div>
      ${items.length ? items.map(n => {
        const f = FEED.find(x => x.id === n.post) || FEED[0];
        return `<button class="notifyrow" data-go="post" data-id="${n.post}">
          <span class="ava">${n.letter}</span>
          <div class="notifytxt"><b>${n.who}</b> ${n.type === 'like' ? '喜欢了你发布的这套' : '抄了你这套的思路'}<br><span style="color:var(--ink3);font-size:10.5px">${f.why}</span></div>
          <span class="notifytime">${n.t}</span>
        </button>`;
      }).join('') : '<div class="datacard"><div class="dt">还没有互动</div><div class="dd">发布一套到广场，有人喜欢或抄了，就会出现在这里。</div></div>'}
      <button class="btn btn-ghost" style="margin-top:18px" data-go="mutual">去广场发布一套</button>
      <p class="sub" style="margin-top:14px;color:var(--ink3);font-size:10.5px">只展示最近 20 条互动。不展示浏览记录，也不做榜单。</p>`;
  }

  function renderAvatar(){
    const p = state.profile;
    const cur = avatarDef(p);
    const isPhoto = Boolean(p.photo);
    $('#avatarBody').innerHTML = `
      <div class="avatarhero">
        <button class="avatarbig" data-act="uploadAva" aria-label="换头像">
          ${avatarInline(p, 'avatarface', '')}
          <span class="avatarcam">拍照 / 选图</span>
        </button>
        <div class="avatartip">
          <b>${isPhoto ? '你自己的照片' : cur.n}</b>
          <span>点头像，拍照或从相册选一张</span>
          <em>只存在这台设备，换手机就没了</em>
        </div>
      </div>
      <input type="file" id="avaFile" accept="image/*" style="display:none">
      <p class="vprivacy" style="margin-top:14px">照片会缩成 320px 方图存在本机浏览器里，不上传服务器、不做任何识别，也不进入推荐。想撤回，点下面的插画就能换回来。</p>

      <div class="label">或者用插画</div>
      <p class="sub" style="margin:-2px 0 6px">六套，男生女生都画了。不露脸也能用。</p>
      <div class="avatarpick">
        ${AVATARS.map(a => `<button class="apick ${!isPhoto && a.id === p.avatar ? 'on' : ''}" data-act="pickAva" data-a="${a.id}">
          <span class="apic" style="background:url('${a.src}') center/cover no-repeat"></span><b>${a.n}</b></button>`).join('')}
      </div>
      ${isPhoto ? `<button class="btn btn-ghost" style="margin-top:14px" data-act="clearPhoto">换回默认插画</button>` : ''}

      <div class="label">会出现在哪</div>
      <p class="sub" style="margin-top:0;line-height:1.9">只有广场卡片和评论里会显示头像和昵称。衣橱、身材数据、体重永远不公开。</p>`;
  }

  function csvOf(rows){
    return '\ufeff' + rows.map(r => r.map(v => `"${String(v == null ? '' : v).replace(/"/g,'""')}"`).join(',')).join('\r\n');
  }
  function downloadText(text, name, mime){
    try {
      const blob = new Blob([text], {type: mime + ';charset=utf-8'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      return true;
    } catch(err){ return false; }
  }
  function stamp(){
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  /* 导出只导真实存在的东西：本机记过的每一套 + 自己的单品表。
     没有记录就导出空表，不塞三条示例冒充历史。 */
  function exportYearData(){
    if (!isVip()){ sheetVip('导出是会员权益'); return; }
    const rows = [['日期','件数','单品','穿着感受','来源']];
    (state.wears || []).forEach(w => {
      rows.push([w.d, String((w.pieces || []).length),
        (w.pieces || []).map(id => (find(id) || {}).n || '').join('、'), w.feel || '', '今日记录']);
    });
    (state.userLooks || []).forEach(l => {
      rows.push([l.date, String(l.pieces.length),
        l.pieces.map(id => (find(id) || {}).n || '').join('、'), '', '自己搭的']);
    });
    if (rows.length === 1) rows.push(['还没有记录', '0', '', '', '']);
    if (downloadText(csvOf(rows), `镜叙-穿搭记录-${stamp()}.csv`, 'text/csv')){
      toast(rows.length > 2 ? '已导出 CSV · 用 Excel 或表格 App 打开' : '已导出空表 · 记一套之后再来导一次');
    } else toast('这个浏览器不支持下载');
  }

  function exportAllData(){
    if (!isVip()){ sheetVip('导出是会员权益'); return; }
    const items = [['名称','类别','颜色','穿着次数','最近一次','状态']].concat(
      ITEMS.map(it => [it.n, it.cat, it.color, String(it.worn), it.last, it.tag])
    );
    const bundle = {
      导出时间: new Date().toISOString(),
      说明: '镜叙本机数据。没有云端账号，这份文件就是全部。',
      衣橱: ITEMS.map(it => ({名称: it.n, 类别: it.cat, 颜色: it.color, 穿着次数: it.worn, 最近: it.last, 状态: it.tag})),
      穿搭记录: (state.wears || []).map(w => ({日期: w.d, 单品: w.pieces, 感受: w.feel})),
      自己搭的: (state.userLooks || []).map(l => ({日期: l.date, 单品: l.pieces}))
    };
    const a = downloadText(csvOf(items), `镜叙-衣橱-${stamp()}.csv`, 'text/csv');
    const b = downloadText(JSON.stringify(bundle, null, 2), `镜叙-记录-${stamp()}.json`, 'application/json');
    toast(a && b ? '已导出 2 个文件 · 衣橱 CSV + 记录 JSON' : '这个浏览器不支持下载');
  }

  /* 皮肤页：每套给一个真的小样 —— 纸纹、卡角、标题字体、按钮形状都是那套自己的，
     不是一块色卡。点一下就换，换的时候有一次过场 */
  /* ---------- 衣橱出口 ----------
     捐 / 改 / 转 / 收。这里不代收、不代寄、不收集地址：
     衣物捐赠在中国的公开募捐需要资质，我们不做募捐，只帮用户把"不穿的"标记清楚，
     并提醒他去民政部门公示的正规接收点。 */
  const EXITS = {
    donate:  {n:'捐', d:'洗净晾干、装袋写明尺码，送到正规接收点'},
    alter:   {n:'改', d:'改短、改腰、换扣子，一件变两件'},
    resell:  {n:'转', d:'二手平台转出，回一点钱'},
    recycle: {n:'收', d:'织物回收，做再生纤维'}
  };
  const EXIT_KEY = 'jx_exits';
  function exitMap(){
    try { return JSON.parse(localStorage.getItem(EXIT_KEY) || '{}') || {}; } catch(e){ return {}; }
  }
  function saveExitMap(m){ try { localStorage.setItem(EXIT_KEY, JSON.stringify(m)); } catch(e){} }
  /* 出口分享图：这一年你把多少件衣服放走了。
     晒的不是好看，是"我是什么样的人"。 */
  async function makeExitCard(){
    const map = exitMap();
    const marked = ITEMS.filter(it => map[it.id]);
    const cnt = k => marked.filter(it => map[it.id] === k).length;
    const total = marked.length;
    const W = 1080, H = 1920;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const paper = css.getPropertyValue('--paper').trim() || '#F4F1E9';
    const ink = css.getPropertyValue('--ink').trim() || '#1B1A17';
    const soft = css.getPropertyValue('--accent').trim() || '#7B3B33';
    const serif = '"Songti SC","STSong","Noto Serif SC",serif';
    const sans = '-apple-system,"PingFang SC",sans-serif';
    const M = 90;
    x.fillStyle = paper; x.fillRect(0, 0, W, H);
    x.textAlign = 'left'; x.globalAlpha = 1;

    x.fillStyle = ink; x.globalAlpha = .55; x.fillRect(M, 150, 44, 2); x.globalAlpha = 1;
    x.font = '400 26px ' + serif; x.globalAlpha = .62; x.fillStyle = ink;
    x.fillText('衣橱出口 · 年底清点', M + 60, 162); x.globalAlpha = 1;

    x.font = '400 30px ' + serif; x.globalAlpha = .55;
    x.fillText('这一年，我从衣橱里放走了', M, 262); x.globalAlpha = 1;

    x.fillStyle = ink; x.font = '500 190px ' + serif;
    const num = String(total);
    x.fillText(num, M - 6, 448);
    const nw = x.measureText(num).width;
    x.font = '400 52px ' + serif;
    x.fillText('件', M + nw + 16, 446);

    x.font = '400 30px ' + sans; x.globalAlpha = .62; x.fillStyle = ink;
    x.fillText('它们没坏，只是不该再待在柜子里。', M, 514); x.globalAlpha = 1;

    const stat = [['捐', cnt('donate')], ['改', cnt('alter')], ['转', cnt('resell')], ['收', cnt('recycle')]];
    stat.forEach((r, i) => {
      const X = M + i * 224;
      x.fillStyle = ink; x.globalAlpha = .45; x.font = '400 24px ' + serif;
      x.fillText(r[0], X, 606); x.globalAlpha = 1;
      x.font = '400 60px ' + serif; x.fillText(String(r[1]), X + 44, 614);
    });
    x.fillStyle = ink; x.globalAlpha = .12; x.fillRect(M, 660, W - M * 2, 1); x.globalAlpha = 1;

    const pick = marked.slice(0, 6);
    const imgs = await Promise.all(pick.map(it => loadImg(cssUrl('--t-' + (it.imgId || it.id)))));
    const gap = 22, top = 720, bottom = 1330;
    const n = pick.length;
    const cols = n <= 2 ? n : 3;
    let size = Math.floor((W - M * 2 - gap * (cols - 1)) / cols);
    if (cols === 1) size = 520;
    const gridRows = Math.ceil(n / cols);
    const blockH = gridRows * size + (gridRows - 1) * gap;
    const startY = top + Math.max(0, (bottom - top - blockH) / 2);
    pick.forEach((it, i) => {
      const col = i % cols, gr = Math.floor(i / cols);
      const rowN = Math.min(cols, n - gr * cols);
      const rowW = rowN * size + (rowN - 1) * gap;
      const X = (W - rowW) / 2 + col * (size + gap);
      const Y = startY + gr * (size + gap);
      x.fillStyle = '#F2ECE1'; rr(x, X, Y, size, size, 10); x.fill();
      const im = imgs[i];
      if (im){
        const sc = Math.min(size * .78 / im.width, size * .78 / im.height);
        x.drawImage(im, X + (size - im.width * sc) / 2, Y + (size - im.height * sc) / 2, im.width * sc, im.height * sc);
      }
    });

    x.fillStyle = ink; x.font = '400 28px ' + serif; x.globalAlpha = .7;
    x.fillText('不是扔掉。是让它们去还在穿的人那里。', M, 1416);
    x.font = '400 22px ' + sans; x.globalAlpha = .4;
    x.fillText('镜叙不代收、不转寄、不代捐', M, 1458);
    if (total > 6){ x.fillText('另有 ' + (total - 6) + ' 件没放进这张图', M, 1494); }
    x.globalAlpha = 1;

    /* 报名字：图里只有衣服，名字让它有重量 */
    x.font = '400 24px ' + serif; x.fillStyle = ink; x.globalAlpha = .55;
    const names = marked.map(it => it.n).join(' · ');
    const maxW = W - M * 2;
    let line = '', ly = 1560;
    names.split(' · ').forEach((nm, i, arr) => {
      const t = line ? line + ' · ' + nm : nm;
      if (x.measureText(t).width > maxW && line){
        x.fillText(line, M, ly); ly += 40; line = nm;
      } else { line = t; }
    });
    if (line) x.fillText(line, M, ly);
    x.globalAlpha = 1;

    x.fillStyle = ink; x.globalAlpha = .14; x.fillRect(M, H - 250, W - M * 2, 1); x.globalAlpha = 1;
    x.font = '400 40px ' + serif; x.fillStyle = ink;
    x.fillText('镜叙', M, H - 176);
    x.font = '400 20px ' + sans; x.globalAlpha = .5;
    x.fillText('J I N G X U', M + 96, H - 178);
    x.fillText('只用你已有的衣服', M, H - 128);
    x.fillText('xuechi12.github.io/jingxu', M, H - 92);
    x.globalAlpha = 1;
    x.fillStyle = soft; rr(x, W - M - 92, H - 208, 92, 92, 10); x.fill();
    x.fillStyle = paper; x.font = '400 46px ' + serif; x.textAlign = 'center';
    x.fillText('叙', W - M - 46, H - 146); x.textAlign = 'left';
    return c.toDataURL('image/jpeg', .92);
  }

  async function openExitCard(){
    if (!Object.keys(exitMap()).length){ toast('先在下面标几件，图才有东西可写'); return; }
    toast('正在生成…');
    let url;
    try { url = await makeExitCard(); } catch(e){ toast('这张没画出来，再试一次'); return; }
    const d = document.createElement('div');
    d.className = 'sharewrap';
    d.innerHTML = '<div class="sharebox">'
      + '<img src="' + url + '" alt="衣橱出口年度图">'
      + '<div class="shareact">'
      + '<a class="btn btn-primary" download="镜叙-衣橱出口.jpg" href="' + url + '">保存到相册</a>'
      + '<p class="sharehint">手机上是「长按图片 → 存储到相册」。图里没有你的照片，只有你放走的衣服。</p>'
      + '<button class="btn btn-ghost" data-shareclose>先不发了</button>'
      + '</div></div>';
    document.querySelector('.phone').appendChild(d);
    requestAnimationFrame(() => d.classList.add('on'));
    d.addEventListener('click', e => {
      if (e.target === d || e.target.closest('[data-shareclose]')){
        d.classList.remove('on'); setTimeout(() => d.remove(), 280);
      }
    });
  }

  /* ================= 备份码 =================
     数据只在这台设备的 localStorage 里。换手机、清缓存、换浏览器就没了。
     备份码是一串文字，粘进备忘录即可；不带头像照片（体积太大）。
     刻意不做账号：注册要手机号、要服务器、要处理个人信息，这些都超出了这个站该背的东西。 */
  const BK_PREFIX = 'JX1.';
  /* 备份码不带会员状态：码是发给人、不发给整台手机的 */
  const BK_SKIP = ['jx_avatar_photo', 'jx_vip'];
  function bkSnapshot(){
    const d = {};
    Object.keys(localStorage).forEach(k => {
      if (k.indexOf('jx_') !== 0 || BK_SKIP.indexOf(k) >= 0) return;
      d[k.slice(3)] = localStorage.getItem(k);
    });
    return {v:1, t:Date.now(), d};
  }
  function bkEncode(o){
    const json = JSON.stringify(o);
    return BK_PREFIX + btoa(unescape(encodeURIComponent(json))).replace(/=+$/, '');
  }
  function bkDecode(str){
    const raw = String(str || '').trim();
    if (raw.indexOf(BK_PREFIX) !== 0) return null;
    try {
      const b64 = raw.slice(BK_PREFIX.length);
      const json = decodeURIComponent(escape(atob(b64 + '==='.slice((b64.length + 3) % 4))));
      const o = JSON.parse(json);
      if (!o || !o.d || typeof o.d !== 'object') return null;
      return o;
    } catch(e){ return null; }
  }
  function bkCount(o){
    const d = o.d || {};
    const looks = (() => { try { return JSON.parse(d.wears || '[]').length; } catch(e){ return 0; } })();
    const exits = (() => { try { return Object.keys(JSON.parse(d.exits || '{}')).length; } catch(e){ return 0; } })();
    return {keys: Object.keys(d).length, looks, exits};
  }
  function bkSheet(){
    const o = bkSnapshot();
    const code = bkEncode(o);
    const c = bkCount(o);
    openSheet(`
      <h2>备份与恢复</h2>
      <p class="shsub">你的衣橱只存在这台设备上：换手机、清缓存、换个浏览器，都会没有。这串字就是你的全部家当，粘进备忘录或发给自己就行。</p>
      <div class="bkstat">
        <div><b>${c.looks}</b><span>条穿着记录</span></div>
        <div><b>${c.exits}</b><span>件标了出口</span></div>
        <div><b>${code.length}</b><span>个字符</span></div>
      </div>
      <div class="label">你的备份码</div>
      <textarea class="bkbox" id="bkOut" readonly>${code}</textarea>
      <div class="btn-row">
        <button class="btn btn-primary" data-act="bkCopy">复制备份码</button>
        <button class="btn btn-ghost" data-act="bkFile">存成文件</button>
      </div>
      <div class="label" style="margin-top:26px">恢复</div>
      <p class="shsub" style="margin-top:0">把备份码粘下面，或者选之前存的文件。恢复会覆盖这台设备上现有的资料。</p>
      <textarea class="bkbox" id="bkIn" placeholder="JX1.…"></textarea>
      <div class="btn-row">
        <button class="btn btn-ghost" data-act="bkRestore">从备份码恢复</button>
        <button class="btn btn-ghost" data-act="bkPick">选文件</button>
      </div>
      <input type="file" id="bkFileIn" accept=".json,application/json" hidden>
      <p class="vprivacy">备份码里没有头像照片（太大，塞不进一串字），恢复后重新传一张。码里也没有手机号、没有密码——这个站从来没有这些东西。</p>
    `);
    const inp = $('#bkFileIn');
    if (inp) inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const o2 = bkDecode(String(r.result || ''));
        if (!o2){ toast('这个文件不是镜叙的备份'); return; }
        bkApply(o2);
      };
      r.readAsText(f);
    });
  }
  function bkCopy(){
    const t = $('#bkOut'); if (!t) return;
    t.select(); t.setSelectionRange(0, 999999);
    const done = () => { toast('已复制 · 粘到备忘录里'); obMark('backup'); };
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(t.value).then(done, () => {
        try { document.execCommand('copy'); done(); } catch(e){ toast('长按上面的文字手动复制'); }
      });
    } else {
      try { document.execCommand('copy'); done(); } catch(e){ toast('长按上面的文字手动复制'); }
    }
  }
  function bkFile(){
    const o = bkSnapshot();
    try {
      const blob = new Blob([JSON.stringify(o)], {type:'application/json'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '镜叙-备份.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      toast('已存成文件 · 放进网盘或发给自己');
    } catch(e){ toast('这个浏览器不支持下载'); }
  }
  let bkArmed = false;
  function bkRestore(){
    const t = $('#bkIn');
    const o = t && bkDecode(t.value);
    if (!o){ toast('这串码读不出来，检查有没有粘全'); return; }
    if (!bkArmed){
      bkArmed = true;
      const btn = document.querySelector('[data-act="bkRestore"]');
      if (btn) btn.textContent = `再点一次 · 覆盖现有资料`;
      toast('再点一次就会覆盖这台设备的资料');
      setTimeout(() => { bkArmed = false; const b = document.querySelector('[data-act="bkRestore"]'); if (b) b.textContent = '从备份码恢复'; }, 6000);
      return;
    }
    bkApply(o);
  }
  function bkApply(o){
    const d = o.d || {};
    let n = 0;
    Object.keys(d).forEach(k => {
      if (k === 'avatar_photo') return;
      try { localStorage.setItem('jx_' + k, d[k]); n++; } catch(e){}
    });
    toast(`已恢复 ${n} 项 · 正在重新载入`);
    setTimeout(() => location.reload(), 700);
  }

  /* ================= 青梧的记性 =================
     她记得两件事：你答应过要处理的衣服、你上次说今天感觉怎么样。
     存在本机（jx_qw_mem），不联网。她只提，不催。 */
  const QW_KEY = 'jx_qw_mem';
  const QW_VERB = {donate:'捐出去', alter:'拿去改', resell:'转出去', recycle:'送去回收'};
  function qwMem(){
    try { return JSON.parse(localStorage.getItem(QW_KEY) || '{}') || {}; } catch(e){ return {}; }
  }
  function qwSave(m){ try { localStorage.setItem(QW_KEY, JSON.stringify(m)); } catch(e){} }
  function qwDays(t){ return Math.max(0, Math.floor((Date.now() - t) / 86400000)); }
  function qwPromise(id, to){
    const m = qwMem();
    m.promises = (m.promises || []).filter(p => p.id !== id);
    if (to) m.promises.push({id, to, t: Date.now()});
    m.promises = m.promises.slice(-12);
    qwSave(m);
  }
  function qwMood(feel, mood){
    const m = qwMem();
    if (!feel) return;
    const last = m.lastFeels || [];
    const prev = last[last.length - 1];
    m.lastFeels = last.concat([{f: feel, m: mood || '', t: Date.now()}]).slice(-8);
    m.feelRepeat = (prev && prev.f === feel && qwDays(prev.t) >= 3) ? {f: feel, d: qwDays(prev.t)} : null;
    qwSave(m);
  }
  function qwCallback(){
    const m = qwMem();
    const ps = (m.promises || []).filter(p => qwDays(p.t) >= 1);
    if (!ps.length) return '';
    ps.sort((a, b) => a.t - b.t);
    const p = ps[0], it = find(p.id);
    if (!it) return '';
    const d = qwDays(p.t) + 1;
    if (d <= 2) return `上回你说要把${it.short}${QW_VERB[p.to] || '处理掉'}，出门的时候带上它。`;
    return `上回你说要把${it.short}${QW_VERB[p.to] || '处理掉'}，第 ${d} 天了。它还在柜子里，我不催。`;
  }
  function qwFeels(){
    const m = qwMem();
    if (m.feelRepeat && m.feelRepeat.d >= 3){
      return `上次你也是「${m.feelRepeat.f}」。${m.feelRepeat.d} 天前的事。`;
    }
    return '';
  }
  /* 旧的浮条（同名的 qwSay 会让身份模板整段失效，改名后各归各位） */
  function qwNote(text){
    if (!personaOn()) return;
    const d = new Date();
    const box = document.createElement('div');
    box.className = 'pnote';
    box.innerHTML =
      '<div class="pnote-card">' +
      '<div class="pnote-from">' + roleOf().t + ' · ' + PERSONA.n + ' 记下了</div>' +
      '<p class="pnote-line">' + text + '</p>' +
      '<div class="pnote-foot"><span>' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日</span><span class="pnote-seal">青</span></div>' +
      '<button class="pnote-x" data-pnoteclose>收下</button>' +
      '</div>';
    document.querySelector('.phone').appendChild(box);
    requestAnimationFrame(() => box.classList.add('on'));
    const close = () => { box.classList.remove('on'); setTimeout(() => box.remove(), 280); };
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-pnoteclose]')) close(); });
    setTimeout(close, 4600);
  }
  function qwForget(){
    try { localStorage.removeItem(QW_KEY); } catch(e){}
    closeSheet();
    setTimeout(() => toast('青梧什么都没记住 · 下次重新开始'), 120);
  }

  /* ================= 每周来信 =================
     一周一封，打开时才出现，不推送（没有后端就没有推送）。
     数据全部来自本机记录，没有记录就直说没记录，不编。 */
  const LETTER_KEY = 'jx_letter';
  let letterShown = false, letterTried = false;
  function weekKey(d){
    const t = new Date(d);
    const jan1 = new Date(t.getFullYear(), 0, 1);
    const w = Math.ceil((((t - jan1) / 86400000) + jan1.getDay() + 1) / 7);
    return t.getFullYear() + '-W' + w;
  }
  function weekRange(){
    const d = new Date();
    const day = (d.getDay() + 6) % 7;
    const mon = new Date(d); mon.setDate(d.getDate() - day); mon.setHours(0,0,0,0);
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    return [mon, sun];
  }
  const mdOf = dt => (dt.getMonth() + 1) + '.' + String(dt.getDate()).padStart(2, '0');
  function mdToDate(s){
    const parts = String(s || '').split('.').map(Number);
    if (parts.length < 2 || !parts[0] || !parts[1]) return null;
    const now = new Date();
    const dt = new Date(now.getFullYear(), parts[0] - 1, parts[1]);
    if (dt - now > 86400000) dt.setFullYear(now.getFullYear() - 1);
    return dt;
  }
  function weekData(){
    const [mon, sun] = weekRange();
    const looks = state.wears.filter(l => { const dt = mdToDate(l.d); return dt && dt >= mon && dt <= sun; });
    const cntMap = {};
    looks.forEach(l => (l.pieces || []).forEach(id => { cntMap[id] = (cntMap[id] || 0) + 1; }));
    const ids = Object.keys(cntMap);
    const top = ids.sort((a, b) => cntMap[b] - cntMap[a])[0];
    const cats = {};
    ids.forEach(id => { const it = find(id); if (!it) return; cats[it.cat] = (cats[it.cat] || 0) + cntMap[id]; });
    const cost = ids.length
      ? Math.round(ids.reduce((s, id) => s + ((find(id) || {}).price || 0) / Math.max(1, (find(id) || {}).worn || 1), 0) / ids.length)
      : 0;
    const idle = ITEMS.filter(it => it.worn <= 6).length;
    const exits = Object.keys(exitMap()).length;
    return {mon, sun, n: looks.length, ids, top, cntMap, cats, cost, idle, exits,
      week: weekKey(new Date())};
  }
  function weekBars(cats){
    const max = Math.max(1, ...Object.values(cats));
    return Object.keys(cats).slice(0, 4).map(k =>
      `<div class="bar"><span class="bl">${k}</span><div class="btrack"><div class="bfill" data-w="${Math.round(cats[k] / max * 100)}%"></div></div><span class="bv">${cats[k]}</span></div>`
    ).join('');
  }
  function letterText(){
    const w = weekData();
    const L = [];
    if (!w.n){
      L.push('这周您没有记一笔。也许忙，也许忘了——都没关系，衣服还在。');
      L.push(`柜里有 ${w.idle} 件已经很久没动了。下周挑一件穿上，比买一件划算。`);
      return {w, lines: L};
    }
    L.push(`这周您记了 ${w.n} 笔，动了 ${w.ids.length} 件衣服。`);
    if (w.top) L.push(`最常穿的是${(find(w.top) || {}).n || ''}，${w.cntMap[w.top]} 次。它已经值回价钱了。`);
    L.push(`柜子里还有 ${w.idle} 件在吃灰。它们通常不是不好看，只是没有对的场合——下周给它找一个。`);
    if (w.exits) L.push(`另有 ${w.exits} 件您已经标了出口，出门时顺手带上，不用专门跑一趟。`);
    return {w, lines: L};
  }
  function showLetter(){
    const {w, lines} = letterText();
    letterShown = true;
    openSheet(`
      <div class="letter">
        <div class="letter-h">衣橱来信 · ${mdOf(w.mon)} – ${mdOf(w.sun)}</div>
        ${lines.map(l => `<p>${l}</p>`).join('')}
        <div class="letter-sign">${roleOf().sign}</div>
      </div>
      <button class="btn btn-ghost" style="margin-top:16px" data-act="letterOk">收下，这周就这样</button>
      <p class="vprivacy">一周一封，打开时才出现。没有推送，也不会在半夜响。</p>`);
    try { localStorage.setItem(LETTER_KEY, w.week); } catch(e){}
  }
  function letterDue(){
    try { return localStorage.getItem(LETTER_KEY) !== weekKey(new Date()); } catch(e){ return false; }
  }
  function renderWeekly(){
    const box = $('#weeklyBody'); if (!box) return;
    const w = weekData();
    const {lines} = letterText();
    const stat = [
      [w.top ? ((find(w.top) || {}).short || '') : '—', w.top ? `最常穿 · ${w.cntMap[w.top]} 次` : '这周还没记'],
      [String(w.idle), '仍在闲置'],
      [w.cost ? '¥' + w.cost : '—', '平均单次成本']
    ];
    box.innerHTML = `
      <div class="eyebrow" style="margin-top:18px">${mdOf(w.mon)} – ${mdOf(w.sun)}</div>
      <h1>这周<br>动过的衣服</h1>
      <div class="bignum">${w.ids.length}<small>件</small></div>
      <div class="stat3">
        ${stat.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}
      </div>
      ${w.ids.length ? `<div class="bars">${weekBars(w.cats)}</div>` : ''}
      <div class="letter">
        <div class="letter-h">衣橱来信</div>
        ${lines.map(l => `<p>${l}</p>`).join('')}
        <div class="letter-sign">${roleOf().sign}</div>
      </div>`;
    animateBars();
  }

  function renderExit(){
    const box = $('#exitBody'); if (!box) return;
    const map = exitMap();
    const idle = ITEMS.filter(it => it.worn <= 6);
    const count = k => ITEMS.filter(it => map[it.id] === k).length;
    const donated = count('donate'), recycled = count('recycle'), altered = count('alter'), resold = count('resell');
    box.innerHTML = `
      <div class="exitnum">
        <div><b>${donated + recycled}</b><span>件要去别处</span></div>
        <div><b>${altered}</b><span>件准备改</span></div>
        <div><b>${resold}</b><span>件转出</span></div>
      </div>

      <div class="label">四条出口</div>
      <div class="exitkind">
        ${Object.keys(EXITS).map(k => `<div class="exitk"><b>${EXITS[k].n}</b><span>${EXITS[k].d}</span></div>`).join('')}
      </div>

      <div class="label">这些很久没穿了 · 挑一挑</div>
      <div class="exitlist">
        ${idle.map(it => `
          <div class="exititem">
            <span class="exitthumb" style="${bg(it)}"></span>
            <span class="exitmeta"><b>${it.n}</b><em>上次穿 ${it.last} · 共 ${it.worn} 次</em></span>
            <span class="exitbtns">
              ${Object.keys(EXITS).map(k => `<button class="exk ${map[it.id] === k ? 'on' : ''}" data-act="exitMark" data-id="${it.id}" data-to="${k}">${EXITS[k].n}</button>`).join('')}
            </span>
          </div>`).join('')}
      </div>

      <div class="label">捐之前，三件事</div>
      <ol class="exitsteps">
        <li>洗净晾干。<b>没洗的衣服，接收点会直接退回来。</b></li>
        <li>只送当季、无破损的。内衣袜子和旧鞋，多数点不收。</li>
        <li>装袋，外面写清尺码和件数。别写「给需要的孩子」，写具体。</li>
      </ol>

      <div class="label">去哪儿捐</div>
      <div class="exitch">
        <p><b>正规渠道长什么样：</b>民政部门或街道办设立的捐赠接收点、慈善超市、红十字会公示的接收站。这类点通常有固定地址和开放时间，会给你一张接收单。</p>
        <p><b>要小心的：</b>小区里没有单位名称的旧衣回收箱、只在群里收件不留凭证的「爱心团」。多数商业旧衣回收做的是分拣再生或出口，不等于送到孩子手上——问清去向再递。</p>
        <p><b>我们的位置：</b>镜叙不代收、不转寄、不代捐，也不收集你的地址和衣服照片。你在这里标记、出门、回来记一笔，就够了。</p>
      </div>

      <button class="btn btn-ghost" style="margin-top:18px" data-act="exitCard">生成「这一年放走了几件」</button>
      <p class="vprivacy">标记只存在这台设备上。我们不记录你捐给了谁，因为你不需要向我们证明。</p>`;
  }

  function renderSkin(){
    const box = $('#skinBody'); if (!box) return;
    box.innerHTML = `
      <div class="skinpick">
        ${SKINS.map(k => `<button class="skincard ${state.skin === k.id ? 'on' : ''}" data-act="pickSkin" data-s="${k.id}">
          <span class="skprev skprev-${k.id}" style="background-color:${k.bg}">
            <span class="skprev-card" style="background:${k.card};border-radius:${k.rad}">
              <i style="background:${k.deco}"></i>
              <b style="font-family:${k.head[0]};font-weight:${k.head[1]};letter-spacing:${k.head[2]}">今日</b>
              <u style="background:${k.rule}"></u>
              <u style="background:${k.rule};width:62%"></u>
            </span>
            <span class="skprev-btn" style="background:${k.ink};border-radius:${k.btnr}"></span>
          </span>
          <span class="skmeta">
            <b>${k.n}</b><em>${k.d}</em>
            ${state.skin === k.id ? '<span class="skon">正在用</span>' : ''}
          </span>
        </button>`).join('')}
      </div>
      <div class="label">说明</div>
      <p class="sub" style="margin-top:0;line-height:1.9">皮肤换的不只是颜色：纸纹、卡片圆角、标题字体、分隔线的样子都跟着变。衣橱里的衣服照片、水印和你的数据一律不动。皮肤一直免费，不进会员。</p>
      <p class="vprivacy">换皮肤不会上传任何东西，选择存在这台设备上。</p>`;
  }

  function renderProfile(){
    const p = state.profile;
    const cur = avatarDef(p);
    const hOpt = HEIGHTS.map(n => `<option value="${n}cm" ${p.height === n+'cm' ? 'selected' : ''}>${n} cm</option>`).join('');
    const wOpt = WEIGHTS.map(n => `<option value="${n}kg" ${p.weight === n+'kg' ? 'selected' : ''}>${n} kg</option>`).join('');
    $('#profileBody').innerHTML = `
      <div class="profilehero">
        <button class="avatarsm" data-act="uploadAva">${avatarInline(p, 'avatarface', '')}</button>
        <div style="flex:1">
          <div class="label" style="margin:0">当前头像</div>
          <div style="font-family:var(--serif);font-size:17px;margin-top:6px">${p.photo ? '你自己的照片' : cur.n}</div>
          <p class="shsub" style="margin:6px 0 0">点头像可以拍照或选照片，也可以换成插画。</p>
        </div>
        <button class="minilink" style="margin-left:auto" data-go="avatar">更多</button>
      </div>
      <div class="profileform">
        <div class="formfield"><label>昵称</label><input id="pfName" value="${p.name}" maxlength="12"></div>
        <div class="twofield">
          <div class="formfield"><label>生日</label><input type="date" id="pfBirth" value="${p.birth || ''}" max="${new Date().toISOString().slice(0,10)}"></div>
          <div class="formfield"><label>年龄 · 自动算</label><div class="pflock" id="pfAgeVal">${ageFrom(p.birth) || p.age} 岁</div></div>
        </div>
        <div class="formfield"><label>城市</label>
          <button class="pfrow" data-sheet="city"><span>${p.city}</span><i class="chev"></i></button>
        </div>
        <div class="twofield">
          <div class="formfield"><label>身高</label><select id="pfHeight">${hOpt}</select></div>
          <div class="formfield"><label>体重</label><select id="pfWeight">${wOpt}</select></div>
        </div>
        <div class="formfield"><label>风格关键词</label><input id="pfTags" value="${p.tags}" placeholder="通勤、松弛"></div>
        <div class="row" style="margin-top:6px">
          <span class="rl">在广场显示身高</span>
          <button class="toggle ${p.showHeight ? 'on' : ''}" data-act="showHeight"><i></i></button>
        </div>
        <button class="btn btn-primary" style="margin-top:20px" data-act="saveProfile">保存资料</button>
        <p class="vprivacy">年龄由生日自动算出，不用手填。体重只用于推荐版型，不会出现在广场；身高可以关掉。</p>
      </div>`;
  }

  /* ---------------- 城市选择 ---------------- */
  function paintCity(kw){
    const box = $('#cityList'); if (!box) return;
    const q = (kw || '').trim().toLowerCase();
    const groups = Object.keys(CITIES).map(g => {
      const list = CITIES[g].filter(c => !q || c.toLowerCase().includes(q));
      if (!list.length) return '';
      return `<div class="label" style="margin-top:14px">${g}</div>
        <div class="citygrid">${list.map(c => `<button class="citychip ${c === state.profile.city ? 'on' : ''}" data-act="pickCity" data-city="${c}">${c}</button>`).join('')}</div>`;
    }).join('');
    box.innerHTML = groups || `<p class="shsub" style="margin-top:16px">没搜到「${kw}」。可以换个说法，比如只打一个字。</p>`;
  }
  function sheetCity(){
    openSheet(`
      <h2>你在哪个城市</h2>
      <p class="shsub">只用来给天气和穿衣建议，别人看不到你的位置。</p>
      <input class="sheetq" id="cityQ" placeholder="搜城市，中文就行">
      <div id="cityList"></div>`);
    paintCity('');
    const q = $('#cityQ'); if (q) setTimeout(() => q.focus(), 80);
  }

  /* ---------------- publish ---------------- */
  function pubOptions(){
    const opts = [{name:'今天这套', meta:'今天 · ' + LOOKS[state.look].temp, pieces:LOOKS[state.look].pieces.slice()}];
    if (state.board.pieces.length >= 3 && state.board.pieces.join() !== LOOKS[state.look].pieces.join()){
      opts.unshift({name:'刚搭的这套', meta:'搭配卡片 · NO.' + state.board.no, pieces:state.board.pieces.slice()});
    }
    state.userLooks.forEach((l, i) => opts.push({name:'我搭的第 ' + (i + 1) + ' 套', meta:l.date + ' · 自己搭', pieces:l.pieces.slice()}));
    return opts;
  }

  function sheetPublish(){
    const opts = pubOptions();
    if (state.pubChoice >= opts.length) state.pubChoice = 0;
    openSheet(`
      <h2>分享一套搭配</h2>
      <p class="shsub">从今天这套、刚搭的这套，或你存过的搭配里选。只用你衣橱里已有的，不出现购买链接。</p>
      <div class="pubchoices">
        ${opts.map((o, i) => `<button class="pubchoice ${state.pubChoice === i ? 'on' : ''}" data-act="pickPublish" data-i="${i}">
          <div class="pubthumb">${o.pieces.slice(0,4).map(id => `<div style="${bg(find(id))}"></div>`).join('')}</div>
          <div class="pubname">${o.name}</div>
        </button>`).join('')}
      </div>
      <div class="label" style="margin-top:20px">说一句</div>
      <textarea class="pubcap" id="pubCap" maxlength="140" placeholder="为什么这样搭？比如：开会不想太正式，鞋换成平底。">${state.lastPubCap || ''}</textarea>
      <p class="shsub" style="margin-top:10px">会显示昵称、城市${state.profile.showHeight ? '、身高' : ''}；不显示体重、价格和真实姓名。</p>
      <button class="btn btn-primary" style="margin-top:16px" data-act="publishPost">发布到广场</button>
      <p class="vprivacy">发布后，其他成员可以收藏、评论或参考这套思路。你可以在「互动消息」里看到互动。</p>
    `);
  }

  /* ---------------- atlas ---------------- */
  function renderAtlas(){
    const st = wearStats();
    const total = $('#atlasTotal');
    if (total) total.textContent = String(st.total);

    const stats = $('#atlasStats');
    if (stats) stats.innerHTML = `
      <div><b>${st.days}</b><span>记录天数</span></div>
      <div><b>${st.used}</b><span>上身件数</span></div>
      <div><b>${st.monthCount}</b><span>本月套数</span></div>`;

    const grid = $('#atlasGrid');
    if (!grid) return;

    /* 只画真的记下来的：本机 wears（倒序） + 自己搭的 */
    const looks = (state.userLooks || []).map((l, i) => ({
      date: l.date, pieces: l.pieces, own: true, i
    })).concat((state.wears || []).map(w => ({
      date: w.d, pieces: w.pieces || [], own: false
    }))).sort((a, b) => (mdToDate(b.date) || 0) - (mdToDate(a.date) || 0));

    /* 免费版只看近 30 天：数据不删，只是不给你翻更早的 */
    const cutoff = Date.now() - 30 * 86400000;
    const shown = isVip() ? looks : looks.filter(l => {
      const d = mdToDate(l.date);
      return d && d.getTime() >= cutoff;
    });
    const hiddenN = looks.length - shown.length;

    if (!looks.length){
      grid.innerHTML = `
        <div class="emptybox" style="grid-column:1 / -1;margin-top:0">
          ${petSvg('sleep','md')}
          <b>还没有记过一套</b>
          <p>今天穿了什么，在首页点「就这套」记一下，它就会出现在这里。记录只留在这台手机。</p>
          <button class="btn btn-ghost" data-go="home">去记今天</button>
        </div>`;
    } else if (!shown.length){
      grid.innerHTML = `
        <div class="emptybox" style="grid-column:1 / -1;margin-top:0">
          ${petSvg('sit','md')}
          <b>近 30 天还没记过</b>
          <p>更早的 ${hiddenN} 套还在，会员可以往下翻。今天穿的那套，记一笔就会出现在这里。</p>
        </div>`;
    } else {
      grid.innerHTML = shown.slice(0, 12).map(l => {
        const first = find(l.pieces[0]);
        const names = l.pieces.map(id => (find(id) || {}).short).filter(Boolean).join('，');
        return `<div class="acard">
          <div class="ph" style="background-image:var(--t-${first ? (first.imgId || first.id) : ''})"></div>
          <div class="ad"><span>${l.date}${l.own ? ' · 我搭的' : ''}</span><span>${l.pieces.length} 件</span></div>
          <div class="st">${names}。</div>
        </div>`;
      }).join('');
    }

    const earlier = $('#atlasEarlier');
    if (earlier){
      if (!isVip() && hiddenN > 0){
        earlier.innerHTML = `
          <div class="vipwall-card">
            <div class="vt">还有 ${hiddenN} 套在 30 天之前</div>
            <div class="vd">记录一条都没删，一直在你手机上。会员能把整年翻完，也能看哪几件一直没上身。</div>
            <button class="btn btn-ghost" data-go="member">¥99 / 年 · 输入解锁码</button>
          </div>`;
      } else {
        earlier.innerHTML = shown.length > 12
          ? `<div class="label">更早</div><p class="sub" style="color:var(--ink3);font-size:11.5px">还有 ${shown.length - 12} 套，按时间往下排。</p>`
          : '';
      }
    }
  }

  function animateBars(){
    setTimeout(() => {
      $$('#v-weekly .bfill').forEach(b => { b.style.width = b.dataset.w; });
    }, 260);
  }

  /* ---------------- sheets ---------------- */
  const sheet = $('#sheet'), scrim = $('#scrim'), sheetBody = $('#sheetBody');

  function sheetEditArchive(){
    const a = state.archive;
    const chip = (k, v) => `<button class="chip ${a[k] === v ? 'on' : ''}" data-act="pickArch" data-k="${k}" data-v="${v}">${v}</button>`;
    openSheet(`
      <h2>编辑个人档案</h2>
      <p class="shsub">只填影响推荐的那几项。以后可以随时改，不需要一次填完。</p>
      <div class="label">肤色倾向</div>
      <div class="chips">${['偏暖','偏冷','中性'].map(v => chip('season', v)).join('')}</div>
      <div class="label">常穿颜色</div>
      <div class="chips">${ARCHIVE_COLORS.map(c => `<button class="chip ${a.colors.includes(c.n) ? 'on' : ''}" data-act="archColor" data-v="${c.n}">${c.n}</button>`).join('')}</div>
      <p class="shsub" style="margin-top:8px">至少留两个。选太多，推荐会没有重点。</p>
      <div class="label">肩线</div>
      <div class="chips">${['自然肩','落肩','垫肩'].map(v => chip('shoulder', v)).join('')}</div>
      <div class="label">腰线</div>
      <div class="chips">${['高腰','中腰','低腰'].map(v => chip('waist', v)).join('')}</div>
      <div class="label">裤长 / 裙长</div>
      <div class="chips">${['及踝','九分','拖地'].map(v => chip('length', v)).join('')}</div>
      <button class="btn btn-primary" style="margin-top:22px" data-act="saveArchive">保存档案</button>
      <p class="vprivacy">这些信息只用于推荐和版型判断，不会出现在广场，也不会给其他用户看。</p>
    `);
  }

  function sheetHair(i){
    const h = HAIR[i]; if (!h) return;
    openSheet(`
      <div class="eyebrow">发型 · ${String(i+1).padStart(2,'0')}</div>
      <h2>${h.n}</h2>
      <div class="hairshot" style="background-image:var(--${hairImg(i)})"></div>
      <p class="shsub">${h.fit} · 打理 ${h.t}</p>
      <p class="sub" style="margin-top:16px;line-height:1.9">${h.why}</p>
      <div class="label">${h.cat === 'ancient' ? '和妆造怎么说' : '和理发师怎么说'}</div>
      <p class="sub" style="margin-top:0;line-height:1.9">${h.how}</p>
      <button class="btn btn-primary" style="margin-top:20px" data-act="hairRemind">${h.cat === 'ancient' ? '设一个妆造提醒' : '设一个修剪提醒'}</button>
      <button class="btn btn-text" style="margin:12px auto 0;display:block" data-close>先不设</button>
    `);
  }

  function sheetMakeup(i){
    const m = MAKEUP[i]; if (!m) return;
    openSheet(`
      <div class="eyebrow">妆容 · ${m.t}</div>
      <h2>${m.n}</h2>
      <p class="shsub">${m.note}</p>
      <div class="makeupshot" style="background-image:var(--${makeupImg(i)})"></div>
      <div class="label">步骤</div>
      ${m.steps.map((x, idx) => `<div class="stepcard"><b>0${idx+1}</b><p>${x}</p></div>`).join('')}
      <button class="btn btn-primary" style="margin-top:22px" data-act="bindMakeup">存为今天的妆</button>
      <button class="btn btn-text" style="margin:12px auto 0;display:block" data-close>只看步骤</button>
    `);
  }

  function sheetSkinScan(){
    openSheet(`
      <div class="eyebrow">皮肤扫描 · 1 / 2</div>
      <h2>拍一张，做一次扫描</h2>
      <p class="shsub">自然光、无滤镜、不逆光。把脸放在画面中间；照片只在本机预览。</p>
      <label class="uploadbox" for="skinPhoto">
        <input id="skinPhoto" type="file" accept="image/*" capture="environment">
        <b>拍照 / 从相册选</b>
        <span>我们不会上传原图，也不会把你的照片放进广场。</span>
      </label>
      <button class="btn btn-ghost" style="margin-top:14px" data-act="skinDemo">用示例照片先看一遍</button>
      <p class="vprivacy">示例报告用于演示流程，不代表真实诊断。真实产品需要皮肤科医生或合规算法复核。</p>
    `);
  }

  function sheetSkinScanning(){
    const run = (state.skinRun || 0) + 1;
    state.skinRun = run;
    openSheet(`
      <div class="eyebrow">皮肤扫描 · 2 / 2</div>
      <h2>正在读取皮肤状态</h2>
      <p class="shsub">分区看毛孔、油脂、含水量和泛红。不是给长相打分。</p>
      <div class="cutscanning">
        <div class="cspin"></div>
        <b>分区扫描中</b>
        <span>额头 · 鼻翼 · 两颊 · 下颌</span>
      </div>
      <div class="cutbar"><i id="skinBar"></i></div>
      <p class="vprivacy">这张照片只在你的设备上处理。完成后你可以选择保存或丢弃。</p>
    `);
    setTimeout(() => { const b = $('#skinBar'); if (b) b.style.width = '100%'; }, 120);
    setTimeout(() => {
      if (state.skinRun !== run) return;
      const sh = $('#sheet');
      if (!sh || !sh.classList.contains('on')) return;
      state.skinChecked = true; sheetSkinResult();
    }, 1800);
  }

  function sheetSkinResult(){
    const photo = state.skinPhoto ? `url(${state.skinPhoto})` : 'var(--skin1)';
    const r = SKIN_REPORT;
    openSheet(`
      <div class="eyebrow">皮肤报告 · 仅自己可见</div>
      <div class="skinphoto" style="background-image:${photo}">
        <span class="zl zl1">T 区 · 毛孔</span>
        <span class="zl zl2">左颊 · 干</span>
        <span class="zl zl3">右颊 · 泛红</span>
        <span class="zl zl4">鼻翼 · 黑头</span>
      </div>
      <div class="scanresult">
        <div class="sr">STATE OF SKIN · ${state.skinChecked ? '今天的扫描' : '上次记录'}</div>
        <h3>先处理黑头，<br>再把两颊的水补回来。</h3>
        <p class="scansum">T 区油脂偏旺，鼻翼有氧化脂质；两颊洗完脸会紧。泛红是轻度的，先不做酸类叠加。</p>
        <div class="scanline"><span>照片不代表诊断</span><b>仅用于护理方向</b></div>
      </div>
      <div class="analysis">
        ${r.zones.map(z => `<div class="azone"><span>${z.n}</span><b>${z.v}</b><em>${z.d}</em><div class="bar"><i style="width:${z.p}%"></i></div></div>`).join('')}
      </div>
      <div class="label">护理方案 · 成分与用法</div>
      ${r.plan.map(p => `<div class="ingredientb"><b>${p.t} · ${p.ing}</b><p>${p.how}</p></div>`).join('')}
      <p class="vprivacy">不推荐具体产品，也不保证效果。成分方向需要按耐受调整；持续刺痛、爆痘或色块变化，去看皮肤科。</p>
      <button class="btn btn-primary" style="margin-top:18px" data-act="saveSkin">保存这次报告</button>
      <button class="btn btn-text" style="margin:12px auto 0;display:block" data-close>不保存，丢掉照片</button>
    `);
  }

  function sheetMeasure(){
    const m = state.measures;
    openSheet(`
      <h2>更新围度</h2>
      <p class="shsub">一个月量一次就够。数据只用于版型判断，不公开。</p>
      <div class="twofield" style="margin-top:16px">
        <div class="formfield"><label>肩宽 cm</label><input id="msShoulder" inputmode="decimal" value="${m.shoulder}"></div>
        <div class="formfield"><label>腰围 cm</label><input id="msWaist" inputmode="decimal" value="${m.waist}"></div>
        <div class="formfield"><label>臀围 cm</label><input id="msHip" inputmode="decimal" value="${m.hip}"></div>
        <div class="formfield"><label>大腿围 cm</label><input id="msThigh" inputmode="decimal" value="${m.thigh}"></div>
      </div>
      <button class="btn btn-primary" style="margin-top:20px" data-act="saveMeasure">保存</button>
    `);
  }

  function sheetMove(){
    openSheet(`
      <h2>记录一次</h2>
      <p class="shsub">只记类型和时长。不折算卡路里，也不和任何人比。</p>
      <div class="label">今天做了什么</div>
      <div class="chips" id="moveTypes">${['跳舞','走路','拉伸','力量'].map(v => `<button class="chip ${state.moveType===v?'on':''}" data-act="pickMove" data-v="${v}">${v}</button>`).join('')}</div>
      <div class="label">时长</div>
      <div class="chips">${['20 分钟','40 分钟','1 小时'].map((v,i) => `<button class="chip ${i===1?'on':''}" data-act="pickMoveTime">${v}</button>`).join('')}</div>
      <button class="btn btn-primary" style="margin-top:20px" data-act="saveMove">记下来</button>
    `);
  }

  function sheetVideo(i){
    const v = ACADEMY_VIDEOS[i]; if (!v) return;
    openSheet(`
      <div class="eyebrow">官方视频课 · 内测内容位</div>
      <div class="makeupshot" style="background-image:var(--${v.cover});margin-top:12px"></div>
      <h2 style="margin-top:16px">${v.n}</h2>
      <p class="shsub">${v.d} · ${v.t}</p>
      <div class="guarantee" style="margin-top:14px"><b>${v.status}</b><span>真实视频、字幕与播放进度会在正式版接入。现在先看课程大纲。</span></div>
      <div class="label">这一节会讲</div>
      ${v.outline.map((x,idx) => `<div class="stepcard"><b>0${idx+1}</b><p>${x}</p></div>`).join('')}
      <button class="btn btn-ghost" style="margin-top:18px" data-sheet="lesson" data-i="${i}">先看图文版 ›</button>
      <p class="vprivacy">不伪造播放量，也不做“已看 10 万人”的假数据。</p>
    `);
  }

  function sheetLesson(i){
    const c = COURSES[i]; if (!c) return;
    openSheet(`
      <div class="eyebrow">短课 · ${c.t}</div>
      <h2>${c.n}</h2>
      <p class="sub" style="margin-top:12px;line-height:1.9">${c.d}</p>
      <div class="guarantee" style="margin-top:14px"><b>图文版</b><span>视频版在内测排期中。先看文字，正式版会补上演示画面和字幕。</span></div>
      <div class="fitcard" style="margin-top:16px">
        <b>今天先记一句</b>
        <p>衣服的领口、肩线和长度，改的是视线顺序。先改一处，再看整体。</p>
      </div>
      <div class="label">练习</div>
      <p class="sub" style="margin-top:0;line-height:1.9">从衣橱里选一件你最常穿的，拍一张正面。明天换一个领口，再拍一张。只比较领口，不比较脸。</p>
      <button class="btn btn-primary" style="margin-top:18px" data-act="courseDone" data-i="${i}">${state.courseDone[i] ? '已学完 · 再看一次' : '标记学完'}</button>
    `);
  }

  function sheetAddPlan(){
    openSheet(`
      <h2>加一个场合</h2>
      <p class="shsub">先写场合，镜叙只会用你衣橱里已有的单品来排。</p>
      <div class="formfield" style="margin-top:16px"><label>场合</label><input id="planScene" placeholder="比如：周五见朋友"></div>
      <div class="chips" style="margin-top:12px">${['见朋友','面试','汇报','旅行','拍照'].map(v => `<button class="chip" data-act="pickPlanScene">${v}</button>`).join('')}</div>
      <button class="btn btn-primary" style="margin-top:20px" data-act="savePlan">排进这一天</button>
    `);
  }

  function sheetPacking(){
    openSheet(`
      <h2>旅行打包 · 深圳 3 天</h2>
      <p class="shsub">按 12.12 的天气和两个场合排。只列衣橱里有的，缺的会单独标出来。</p>
      <div class="packlist">
        ${['灰针织 ×1 · 通勤','黑西裤 ×1 · 通勤','白衬衫 ×1 · 见朋友','驼色大衣 ×1 · 晚上','白帆布 ×1 · 走路','丝巾 ×1 · 备用'].map(x => `<label><input type="checkbox" checked>${x}</label>`).join('')}
        <label style="color:var(--accent)"><input type="checkbox">缺一件薄打底 · 先不买</label>
      </div>
      <button class="btn btn-primary" style="margin-top:18px" data-close>收好这份清单</button>
    `);
  }

  function sheetService(){
    openSheet(`
      <h2>衣橱服务</h2>
      <p class="shsub">改衣、洗护、修补。先做预约，不卖新衣服。</p>
      <div class="rows" style="margin-top:14px">
        <div class="row"><span class="rl">改裤长</span><span class="rr">¥30 起 · 3 天</span></div>
        <div class="row"><span class="rl">换拉链 / 补扣</span><span class="rr">¥40 起 · 5 天</span></div>
        <div class="row"><span class="rl">羊毛洗护</span><span class="rr">¥25 起 · 2 天</span></div>
      </div>
      <button class="btn btn-primary" style="margin-top:18px" data-act="serviceWait">开放时通知我</button>
      <p class="vprivacy">服务由本地合作店承接，镜叙只负责预约和评价。价格会写在订单里，不加暗项。</p>
    `);
  }

  function sheetEmpty(){
    openSheet(`
      <h2>空瓶记录</h2>
      <p class="shsub">只记用完的，不记“该买什么”。</p>
      <div class="rows" style="margin-top:14px">
        <div class="row"><span class="rl">保湿霜</span><span class="rr">11.02 空瓶</span></div>
        <div class="row"><span class="rl">防晒</span><span class="rr">10.18 空瓶</span></div>
      </div>
      <button class="btn btn-ghost" style="margin-top:18px" data-act="emptyAdd">记一个空瓶</button>
    `);
  }

  function openSheet(html){
    sheetBody.innerHTML = html;
    sheet.classList.add('on');
    scrim.classList.add('on');
    const t = $('#toast'); if (t) t.classList.remove('on');
  }
  function closeSheet(){
    sheet.classList.remove('on');
    scrim.classList.remove('on');
  }

  /* ---------------- 狸奴的日常：一天一次，够了 ----------------
     没有推送、没有掉血、没有「再不回来它就死」。饿只是它缩着。 */
  function petSheet(){
    const h = petHunger(), t = petTier(), p = petState();
    const today = dayIdx(Date.now());
    const fedToday = (p.fed || 0) >= today;
    const combedToday = (p.comb || 0) >= today;
    const satToday = (p.sat || 0) >= today;
    openSheet(`
      <div class="petsh">
        ${petSvg(h.mood === 'hungry' ? 'hungry' : 'sit', 'big', {tier: t.i, badge: true})}
        <div class="petsh-t">
          <div class="eyebrow" style="margin:0">狸奴</div>
          <h2>${t.n}</h2>
          <p>${t.d}</p>
        </div>
      </div>
      <p class="sub petsline" style="margin-top:14px">${h.line}</p>
      <p class="petsaid" id="petsaid"></p>
      <div class="petnums">
        <span><i>亲近</i><b>${petAff()}</b></span>
        <span><i>陪你</i><b>${petDays()} 天</b></span>
        <span><i>你记的</i><b>${t.sets} 套</b></span>
        ${t.next ? `<span><i>再到「${t.next.n}」</i><b>差 ${Math.max(0, t.next.need - t.score)}</b></span>` : `<span><i>下一级</i><b>没有了</b></span>`}
      </div>
      <div class="petbtns">
        <button data-act="petFeed"${fedToday ? ' disabled' : ''}>${fedToday ? '今天喂过了' : '喂一条小鱼干'}</button>
        <button data-act="petComb"${combedToday ? ' disabled' : ''}>${combedToday ? '今天梳过了' : '梳一次毛'}</button>
        <button data-act="petSat"${satToday ? ' disabled' : ''}>${satToday ? '今天陪过了' : '陪它坐一会'}</button>
      </div>
      <p class="vprivacy">一天一次就够。它不会饿死，也不会催你——你久不来，它只是缩在角落。<br>它好不好看，看的是你有没有在穿、有没有记：套数和连续天数，就这些。</p>
    `);
  }
  /* 第一次打开：先说清它是什么，再进常规状态页 */
  function petSheetIntro(){
    if (!$('#petsaid')) return;
    const ln = $('#petsaid');
    if (petState().care) return;
    ln.textContent = '它叫狸奴，住在这台手机里。喂它、梳毛、陪它坐，一天一次就够；你记的套数越多，它越好看。';
    requestAnimationFrame(() => ln.classList.add('on'));
    setTimeout(() => ln.classList.remove('on'), 6000);
  }
  function petDo(kind){
    const p = petState();
    const today = dayIdx(Date.now());
    const key = kind === 'feed' ? 'fed' : kind === 'comb' ? 'comb' : 'sat';
    if ((p[key] || 0) >= today){ toast('今天已经做过了'); return; }
    p[key] = today; p.care = (p.care || 0) + ((typeof v3AffStep === 'function') ? v3AffStep() : 1); p.last = Date.now();
    savePet(p);
    const said = kind === 'feed' ? '吃完了。它舔了舔爪子，把下巴搁在你手背上。'
      : kind === 'comb' ? '梳下来一小团毛。它尾巴翘起来，绕着你转半圈。'
      : '它靠着你坐了一会，没出声。';
    /* 先重画（弹层会被整段替换），再让猫睁眼、再提示，顺序反了就都看不见 */
    renderPetHome(); renderMe(); petSheet();
    document.querySelectorAll('.pet').forEach(el => {
      el.classList.add('happy');
      setTimeout(() => el.classList.remove('happy'), 2600);
    });
    const ln = $('#petsaid');
    if (ln){ ln.textContent = said; requestAnimationFrame(() => ln.classList.add('on')); setTimeout(() => ln.classList.remove('on'), 4200); }
    else toast(said);
  }

  function sheetLook(){
    openSheet(`
      <h2>换一套</h2>
      <p class="shsub">都是从你现有的 ${ITEMS.length} 件里拼的。没有一件需要新买。</p>
      ${LOOKS.map((l,i) => `
        <div class="opt" style="align-items:flex-start;flex-direction:column;gap:0">
          <div style="display:flex;justify-content:space-between;width:100%;align-items:baseline">
            <span style="font-size:10.5px;letter-spacing:.06em;color:var(--ink3);white-space:nowrap">NO. ${l.no} · ${l.temp}</span>
            <button class="btn btn-text" data-act="pickLook" data-i="${i}" style="font-size:12px">选这套</button>
          </div>
          <div class="minilook">${l.pieces.map(id => tile(find(id))).join('')}</div>
          <div class="mini-title">${statement(l)}</div>
          <div class="od" style="margin-top:8px">${l.whys.join(' · ')}</div>
        </div>`).join('')}
    `);
  }

  function sheetSwap(){
    const look = LOOKS[state.look];
    const rest = ITEMS.filter(it => !look.pieces.includes(it.id));
    openSheet(`
      <h2>换一件</h2>
      <p class="shsub">点一件，换进今天这套。仍是四件，不新增。</p>
      ${rest.map(it => `
        <button class="opt" data-act="swapTo" data-id="${it.id}">
          ${tile(it)}
          <div class="oi"><div class="on2">${it.n}</div><div class="od">${it.cat} · 穿过 ${it.worn} 次 · 单次 ¥${Math.round(it.price/Math.max(it.worn,1))}</div></div>
          <div class="oa">替换 ›</div>
        </button>`).join('')}
    `);
  }

  function syncFilterLive(){
    const el = $('#filterLive');
    if (el) el.textContent = `${visibleItems().length} 件符合 · 衣橱共 ${ITEMS.length} 件`;
    const btn = $('#sheetBody [data-act="closeFilter"]');
    if (btn) btn.textContent = `看这 ${visibleItems().length} 件`;
  }

  /* 当前筛了什么，直接摆在衣橱上方：每条都能点掉，也可以一次清空 */
  function renderFilterBar(n){
    const box = $('#wActive'); if (!box) return;
    const q = ($('#wSearch') && $('#wSearch').value || '').trim();
    const chips = [];
    if (state.cat !== 'all') chips.push(['cat', state.cat]);
    if (state.sub !== 'all') chips.push(['sub', state.sub]);
    state.tagSel.forEach(v => chips.push(['tag', v]));
    state.colorSel.forEach(v => chips.push(['color', v]));
    if (state.setsel !== 'all'){
      const c = state.customs.find(x => x.id === state.setsel);
      if (c) chips.push(['set', c.n]);
    }
    if (q) chips.push(['q', '“' + q + '”']);
    if (!chips.length){ box.style.display = 'none'; box.innerHTML = ''; return; }
    box.style.display = 'flex';
    box.innerHTML = chips.map(([k, v]) => `<button class="fchip" data-fclear="${k}|${v}">${v}<i>×</i></button>`).join('') +
      `<button class="fclearall" data-act="clearAllFilters">清空</button>`;
    const cnt = $('#wCount');
    if (cnt) cnt.textContent = `筛出 ${n} / ${ITEMS.length} 件`;
  }

  function sheetFilter(){
    const tags = ['常穿','闲置','新入库'].filter(t => ITEMS.some(i => i.tag === t));
    const colorCount = {};
    ITEMS.forEach(i => { if (i.color) colorCount[i.color] = (colorCount[i.color] || 0) + 1; });
    const colors = Object.keys(colorCount).sort((a, b) => colorCount[b] - colorCount[a]);
    const n = visibleItems().length;
    openSheet(`
      <h2>筛选</h2>
      <p class="shsub">可以多选：选两个颜色就是"这两个颜色都看"。再点一下取消。</p>
      <div class="label" style="margin-top:18px">穿用频率</div>
      <div class="chips wrap" style="padding-top:10px">
        ${tags.map(t => `<button class="chip ${state.tagSel.includes(t) ? 'on' : ''}" data-ftag="${t}">${t}<b>${ITEMS.filter(i => i.tag === t).length}</b></button>`).join('') || '<span class="shsub">还没有打过标记的单品</span>'}
      </div>
      <div class="label" style="margin-top:16px">颜色 <span style="color:var(--ink3);font-weight:400;letter-spacing:0">来自你的衣橱</span></div>
      <div class="chips wrap" style="padding-top:10px">
        ${colors.map(c => `<button class="chip ${state.colorSel.includes(c) ? 'on' : ''}" data-fcolor="${c}">${c}<b>${colorCount[c]}</b></button>`).join('')}
      </div>
      <div class="filterlive" id="filterLive">${n} 件符合 · 衣橱共 ${ITEMS.length} 件</div>
      <button class="btn btn-primary" style="margin-top:16px" data-act="closeFilter">看这 ${n} 件</button>
      <button class="btn btn-ghost" style="margin-top:8px" data-act="clearFilter">清空筛选</button>
    `);
  }

  function sheetTaxonomy(){
    const rows = CATS.map(c => {
      const its = ITEMS.filter(i => i.cat === c);
      const subs = [...new Set(its.map(i => i.sub))];
      return `<div class="taxrow">
        <div class="tl3">${c}<b>${its.length}</b></div>
        <div class="taxsub">${subs.map(su => `<span>${su} ${its.filter(i => i.sub === su).length}</span>`).join('')}</div>
      </div>`;
    }).join('');
    openSheet(`
      <h2>自动分类</h2>
      <p class="shsub">按品类、版型、颜色归位。你只需要确认，不用自己建文件夹。</p>
      <div style="margin-top:8px">${rows}</div>
      <div class="taxrow" style="border:0;padding-bottom:0">
        <div class="tl3" style="color:var(--ink3);width:auto;font-size:11.5px">${CATS.length} 大类 · ${new Set(ITEMS.map(i => i.sub)).size} 细类 · ${ITEMS.length} 件已归档</div>
        <div style="font-size:11.5px;color:var(--accent)">置信 96%</div>
      </div>
      <button class="btn btn-primary" style="margin-top:18px" data-act="reclass">重新识别这 ${ITEMS.length} 件</button>
      <p class="shsub" style="margin-top:12px;margin-bottom:0">识别不准的，点进单品详情可以手动改类。改过的那件会记住你的习惯。</p>
    `);
  }

  function sheetRules(){
    openSheet(`<h2>社区公约</h2><p class="shsub">三条，够了。</p>
      <div class="tips" style="margin-top:8px">
        <div class="tip"><i>01</i><span>不评价身体，只讨论搭配。不出现"显胖""腿粗"这类词。</span></div>
        <div class="tip"><i>02</i><span>不推荐新衣服。求助里只能用楼主给的单品。</span></div>
        <div class="tip"><i>03</i><span>不截图外传。求助 24 小时收回，方案图带水印。</span></div>
      </div>
      <button class="btn btn-ghost" style="margin-top:16px" data-act="rulesQuiz">去做那三题 ›</button>
    `);
  }

  function sheetRecat(id){
    const it = find(id); if (!it) return;
    state.editId = id;
    if (!state.editCat) { state.editCat = it.cat; state.editSub = it.sub; }
    const subs = SUBS[state.editCat] || [];
    openSheet(`
      <h2>改类别</h2>
      <p class="shsub">自动识别会记错版型。你改一次，这件以后就按你的叫法归位。</p>
      <div class="label" style="margin-top:16px">大类</div>
      <div class="chips wrap" style="padding-top:10px">
        ${CATS.map(c => `<button class="chip ${state.editCat === c ? 'on' : ''}" data-ecat="${c}">${c}</button>`).join('')}
      </div>
      <div class="label" style="margin-top:14px">细分</div>
      <div class="chips wrap" style="padding-top:10px">
        ${subs.map(v => `<button class="chip ${state.editSub === v ? 'on' : ''}" data-esub="${v}">${v}</button>`).join('')}
      </div>
      <button class="btn btn-primary" style="margin-top:20px" data-act="applyRecat" data-id="${id}">就按这个归类</button>
    `);
  }

  function sheetVip(reason){
    openSheet(`
      <div class="vipwall-head">${petSvg('sit','md')}<div class="eyebrow" style="margin:0">会员</div></div>
      <h2>${reason || '这一步要会员'}</h2>
      <p class="shsub">¥99 / 年，一次付清，不自动续费。免费版可以一直用：每天记一套、看近 30 天的图鉴。</p>
      <div class="viplist">
        <li>衣橱不限件数<em>免费版 30 件</em></li>
        <li>图鉴看全部历史<em>免费版只看近 30 天</em></li>
        <li>你这一年：记了多少套、最常穿哪几件、闲置共值多少</li>
        <li>8 枚徽章全开<em>免费版 4 枚</em></li>
        <li>导出 CSV / JSON<em>备份码永远免费</em></li>
      </div>
      <button class="btn btn-primary" style="margin-top:16px" data-go="member">看会员 · 输入解锁码</button>
      <button class="btn btn-text" style="margin:10px auto 0;display:block" data-close>先这样</button>
    `);
  }

  function sheetAdd(){
    if (!isVip() && ITEMS.length >= FREE_LIMIT){
      sheetVip(`免费衣橱装 30 件，已经满了`);
      return;
    }
    openSheet(`
      <h2>添加衣物</h2>
      <p class="shsub">拍一张，起个名字就进衣橱。照片不出这台手机，也不上传。</p>
      <label class="uploadbox" for="addPhoto">
        <input id="addPhoto" type="file" accept="image/*" capture="environment" multiple>
        <b>拍照 / 从相册导入</b>
        <span>一次可以选好几张，每张自己起名字、选类别。</span>
      </label>
      <button class="btn btn-ghost" style="margin-top:12px" data-act="demoCutout">用示例照片看一遍</button>
      <div class="label">也可以从这些地方进来</div>
      <button class="opt" data-act="addMethod" data-m="camera">
        ${tile(find('shirt'),'shot')}
        <div class="oi"><div class="on2">连着拍</div><div class="od">一件一件拍，边拍边自动分类</div></div><div class="oa">›</div>
      </button>
      <button class="opt" data-act="addMethod" data-m="album">
        ${tile(find('sneakers'),'shot')}
        <div class="oi"><div class="on2">从相册批量导入</div><div class="od">一次最多 30 张，识别后统一确认</div></div><div class="oa">›</div>
      </button>
      <button class="opt" data-act="addMethod" data-m="order">
        ${tile(find('bag'),'shot')}
        <div class="oi"><div class="on2">从订单截图导入</div><div class="od">淘宝、抖音的订单截图都认</div></div><div class="oa">›</div>
      </button>
      <p class="sub" style="margin-top:16px;color:var(--ink3);font-size:11px">照片只留在你的设备上，不会上传，也不会被我们看到。</p>
    `);
  }

  function beginCutout(){
    /* 带照片进来：直接进命名，不摆一段假的“AI 正在处理” */
    if (state.addPhotos && state.addPhotos.length){ cutoutPreview(); return; }
    openSheet(`
      <div class="eyebrow">示例 · 演示</div>
      <h2>这里本来该是你的衣服。</h2>
      <p class="shsub">你用的是示例图，所以下一步放进去的也是示例，不是你的东西。想用自己的，点「重拍」拍一张。</p>
      <div class="cutbar"><i id="cutBar"></i></div>
    `);
    setTimeout(() => { const b = $('#cutBar'); if (b) b.style.width = '100%'; }, 150);
    setTimeout(() => { if ($('#sheet') && $('#sheet').classList.contains('on')) cutoutPreview(); }, 1200);
  }

  function cutoutPreview(){
    if (!state.addPhotos) state.addPhotos = state.addPhoto ? [state.addPhoto] : [];
    const photos = state.addPhotos.slice(0, 9);
    if (photos.length){
      openSheet(`
        <div class="eyebrow">入库 · ${photos.length} 件</div>
        <h2>给它们起个名字。</h2>
        <p class="shsub">照片只存在这台手机。名字写你自己认得的那种——「灰针织」「妈妈给的丝巾」，不用写成商品名。</p>
        <div class="cutlist">
          ${photos.map((src, i) => `
            <div class="cutrow">
              <span class="cutthumb" style="background-image:url(${src})"></span>
              <div class="cutfields">
                <input class="cutname" data-i="${i}" value="新入库 ${i + 1}" maxlength="14" aria-label="第 ${i + 1} 件名称">
                <div class="cutchips">
                  ${CATS.map(c => `<button class="cutchip2 ${c === '上装' ? 'on' : ''}" data-act="cutcat" data-i="${i}" data-cutcat="${c}">${c}</button>`).join('')}
                </div>
              </div>
            </div>`).join('')}
        </div>
        <p class="vprivacy" style="margin-top:14px">照片按你拍的原样存，不去背景、不修图——这台设备上不做这些。要更干净，就在台灯下铺块白布重拍一张。</p>
        <button class="btn btn-primary" style="margin-top:18px" data-act="confirmCut">确认入库 · ${photos.length} 件</button>
        <button class="btn btn-text" style="margin:12px auto 0;display:block" data-close>重拍</button>
      `);
      return;
    }
    /* 没带照片（用示例看一遍）：仍然是演示，明说了 */
    const picks = [
      {it:find('shirt'), n:'白衬衫', label:'白衬衫'},
      {it:find('sneakers'), n:'白帆布', label:'白帆布'},
      {it:find('knit'), n:'灰针织', label:'灰针织'}
    ];
    openSheet(`
      <div class="eyebrow">示例 · 3 件</div>
      <h2>这是一段演示。</h2>
      <p class="shsub">你还没拍照片，所以下面放的是示例图，不是你的衣服。拍一件真的，走的就是同一条路。</p>
      <div class="cutgrid">
        ${picks.map(p => `<div class="cutcard"><div class="cutimg">${tile(p.it,'',true)}</div><span>${p.label}</span></div>`).join('')}
      </div>
      <button class="btn btn-primary" style="margin-top:18px" data-act="confirmCut">把示例放进去 · 3 件</button>
      <button class="btn btn-text" style="margin:12px auto 0;display:block" data-close>我去拍真的</button>
    `);
  }

  function sheetRecord(itemId){
    const look = LOOKS[state.look];
    const pieces = itemId ? [find(itemId)] : look.pieces.map(find);
    state.tempRating = state.rating || 0;
    state.tempFeel = state.feel || '刚刚好';
    openSheet(`
      <h2>${itemId ? '今天穿它' : '今天穿这套'}</h2>
      <p class="shsub">穿完回来，记一笔。30 秒，给下次推荐一点依据。</p>
      <div class="minilook" style="grid-template-columns:repeat(${Math.min(pieces.length,4)},1fr)">
        ${pieces.map(p => tile(p)).join('')}
      </div>
      <div class="mini-title">${itemId ? find(itemId).n : statement(look)}</div>
      <div class="label" style="margin-top:18px">今天感觉</div>
      <div class="stars" id="stars">
        ${[1,2,3,4,5].map(i => `<button class="star" data-act="star" data-i="${i}">★</button>`).join('')}
      </div>
      <div class="chips" style="padding-top:12px" id="feelChips">
        ${['刚刚好','有点冷','想再换','被夸了'].map(f => `<button class="chip ${state.tempFeel===f?'on':''}" data-act="pickFeel" data-f="${f}">${f}</button>`).join('')}
      </div>
      <div class="bottomdock" style="margin-top:20px">
        <button class="btn btn-primary" data-act="saveRecord">记下今天这套</button>
      </div>
      <p class="vprivacy">只影响下一次推荐。不公开，也不会提醒你买新衣服。</p>
    `);
    paintStars();
  }

  function paintStars(){
    $$('#stars .star').forEach(s => s.classList.toggle('on', Number(s.dataset.i) <= state.tempRating));
  }

  function sheetRequest(){
    state.reqItems = [];
    openSheet(`
      <h2>发起求助</h2>
      <p class="shsub">只开放你勾选的单品。到点自动从这台手机上过期消失，不用手动删。</p>
      <div class="label">一句话说清楚</div>
      <textarea id="reqNote" maxlength="60" placeholder="比如：想看起来温柔一点，但别太用力。" style="width:100%;min-height:74px;border:1px solid var(--line);border-radius:10px;background:#FBF8F0;padding:11px 12px;font:inherit;font-size:12px;line-height:1.7;resize:none;color:var(--ink)"></textarea>
      <div class="label">去哪儿</div>
      <div class="chips" id="reqScene" style="padding-top:4px">
        ${['约会','通勤','见家长','旅行','拍照'].map((s,i) => `<button class="chip ${i===0?'on':''}" data-act="pickScene">${s}</button>`).join('')}
      </div>
      <div class="label">开放哪几件 · 最多 6 件</div>
      <div class="wgrid" style="grid-template-columns:repeat(3,1fr);gap:10px" id="reqPick">
        ${ITEMS.slice(0,9).map(it => `
          <button class="wcard" data-act="toggleReq" data-id="${it.id}">
            ${tile(it)}
            <div class="mt" style="margin-top:6px">${it.short}</div>
          </button>`).join('')}
      </div>
      <div class="label">保留多久</div>
      <div class="chips" id="reqDuration" style="padding-top:4px">
        ${[[6,'6 小时'],[24,'24 小时'],[48,'48 小时']].map(([v,n]) => `<button class="chip ${v===24?'on':''}" data-act="pickDate" data-v="${v}">${n}</button>`).join('')}
      </div>
      <div class="bottomdock" style="margin-top:22px">
        <button class="btn btn-primary" data-act="publish">发布 · <span id="reqDurLabel">24 小时</span></button>
      </div>
      <p class="sub" style="margin-top:14px;color:var(--ink3);font-size:11px">发布后，你的名字只显示为“匿名成员”。到时间自动收回，方案只读。</p>
    `);
  }

  function sheetSolve(id){
    state.reqItems = [];
    const r = REQUESTS.find(x => x.id === id);
    if (!r){ toast('这个求助已经收回或删掉了'); return; }
    openSheet(`
      <h2>出一套</h2>
      <p class="shsub">从她开放的 6 件里选 3 件。不能加别的衣服。</p>
      <div class="wgrid" style="grid-template-columns:repeat(3,1fr);gap:10px" id="solvePick">
        ${r.items.map(id => `
          <button class="wcard" data-act="toggleReq" data-id="${id}">
            ${tile(find(id))}
            <div class="mt" style="margin-top:6px">${find(id).short}</div>
          </button>`).join('')}
      </div>
      <div class="bottomdock" style="margin-top:22px">
        <button class="btn btn-primary" data-act="submitSolve">提交方案</button>
      </div>
      <p class="sub" style="margin-top:14px;color:var(--ink3);font-size:11px">她只会看到方案，看不到你的衣橱。</p>
    `);
  }

  function sheetCompose(){
    openSheet(`
      <h2>发布到广场</h2>
      <p class="shsub">一个入口，两种发布。求助会让内测成员匿名出方案；搭配会进入作品流。</p>
      <button class="composeopt" data-sheet="request">
        <span class="co-no">01</span>
        <div><b>发起求助</b><span>说清楚场合，让姐妹从你公开的单品里出方案。6 / 24 / 48 小时后自动收回。</span></div>
        <em>›</em>
      </button>
      <button class="composeopt" data-sheet="publish">
        <span class="co-no">02</span>
        <div><b>分享一套搭配</b><span>从今天这套或你存过的搭配里选，写一句思路，发到广场。</span></div>
        <em>›</em>
      </button>
      <p class="vprivacy">只出现你愿意公开的单品，不露整个衣橱。内测空间默认匿名，不做打分和排行榜。</p>
    `);
  }

  function sheetMentor(){
    openSheet(`
      <h2>申请成为服务者</h2>
      <p class="shsub">把你的专业，变成可预约的服务。搭配、收纳、妆发、改衣、洗护都可以。不是带货，也不是陪购。</p>
      <div class="mentorhero">
        <div class="mh-eyebrow">MIRROR MENTOR</div>
        <h3>帮别人，把已有的衣服穿好。</h3>
        <p>审核制。通过后出现在「找服务」，自己定时间、定价格。</p>
      </div>
      <div class="label">成为达人后</div>
      <div class="mentorrow"><span class="mn">01</span><div class="mb"><b>接单收入</b><span>自己定价，按次或按小时。平台不收押金，服务完成后结算。</span></div></div>
      <div class="mentorrow"><span class="mn">02</span><div class="mb"><b>主页与标识</b><span>作品进入图鉴，头像旁显示「已审核服务者」标识，可以被同城用户找到。</span></div></div>
      <div class="mentorrow"><span class="mn">03</span><div class="mb"><b>工具</b><span>客户需求单、衣橱诊断模板、三套方案的固定格式，不用从零写。</span></div></div>
      <div class="mentorrow"><span class="mn">04</span><div class="mb"><b>优先参与</b><span>主题搭配、线下衣橱开放日和品牌合作，先向达人开放。</span></div></div>
      <div class="label">申请条件</div>
      <div class="mentorrow"><span class="mn">01</span><div class="mb"><b>完成实名认证</b><span>年龄 18 岁以上，所在城市可服务。</span></div></div>
      <div class="mentorrow"><span class="mn">02</span><div class="mb"><b>至少 20 套公开搭配</b><span>自己搭的，不是搬运。能看出你的思路，不要求精修图。</span></div></div>
      <div class="mentorrow"><span class="mn">03</span><div class="mb"><b>通过审美与沟通测试</b><span>20 分钟线上题，考的是版型、颜色和不评价身材的沟通方式。</span></div></div>
      <div class="mentorrow"><span class="mn">04</span><div class="mb"><b>没有带货和骚扰记录</b><span>不推销、不导流、不私下收款；每月至少接 2 单，连续 3 个月可暂停。</span></div></div>
      <div class="bottomdock" style="margin-top:20px">
        ${state.mentorApplied
          ? `<div class="datacard" style="margin:0"><div class="dt">审核中</div><div class="dd">已提交。3 个工作日内会通过站内消息告诉你结果；没通过可以补充作品后再申请。</div></div>`
          : `<button class="btn btn-primary" data-act="applyMentor">提交申请</button>`}
      </div>
      <p class="vprivacy">不要求露脸，不要求身材数据。只用你的搭配作品和沟通方式来判断。</p>
    `);
  }

  function sheetComments(id){
    const f = FEED.find(x => x.id === Number(id)) || FEED[0];
    const list = state.comments[f.id] || [];
    openSheet(`
      <h2>评论 · ${f.who} 的这套</h2>
      <p class="shsub">${list.length ? list.length + ' 条 · ' : ''}只聊搭配，不评价身材。</p>
      <div class="cmtlist">
        ${list.length ? list.map(c => `<div class="cmtrow"><span class="ava">${c.letter || c.who.slice(0,1)}</span><div class="cmtbody"><b>${c.who}</b><p>${c.text}</p></div><span class="cmttime">${c.t || '刚刚'}</span></div>`).join('') : `<div class="cmtrow"><div class="cmtbody"><p>还没有评论，说第一句。</p></div></div>`}
      </div>
      <textarea class="cmtinput" id="cmtText" maxlength="120" placeholder="比如：鞋换成乐福，开会也能穿。"></textarea>
      <button class="btn btn-primary" style="margin-top:12px" data-act="sendComment" data-id="${f.id}">发送评论</button>
      <p class="vprivacy">评论会公开显示昵称和头像。作者删除这套后，评论一起消失。</p>
    `);
  }

  function sheetBuddy(i){
    const b = BUDDIES[i];
    openSheet(`
      <h2>${b.name}</h2>
      <p class="shsub">${b.role || b.cat} · 审核通过 · ${b.mode || '先站内联系'}</p>
      <div style="display:flex;gap:14px;align-items:center;margin-top:16px">
        <div class="avatar" style="width:56px;height:56px;font-size:19px">${b.letter}</div>
        <div><div style="font-size:12.5px">${b.meta}</div><div style="font-family:var(--serif);font-size:16px;margin-top:6px">${b.price}</div></div>
      </div>
      <div class="label">这几天可以</div>
      <div class="chips" style="padding-top:4px" id="buddyTime">
        ${['周三 19:00','周六 14:00','周日 10:00'].map((s,i) => `<button class="chip ${i===0?'on':''}" data-act="pickBuddyTime">${s}</button>`).join('')}
      </div>
      <div class="datacard" style="margin-top:20px">
        <div class="dt">服务内容</div>
        <div class="dd">${b.service || '先看你的衣橱，再按“今天想看起来怎样”出三套。线上或线下都可以，不推销、不带货、不拍照。'}</div>
      </div>
      <div class="datacard" style="margin-top:10px">
        <div class="dt">预约后怎么联系</div>
        <div class="dd">先在这里发站内消息，确认服务方式、时长和费用。线上先看衣橱，线下再约地点。双方确认后，再由她发联系方式；平台保留聊天记录，爽约可投诉。</div>
      </div>
      <div class="guarantee" style="margin-top:10px"><b>平台担保</b><span>价格透明 · 服务完成后结算 · 改期提前 12 小时 · 不满意可申诉</span></div>
      <div class="bottomdock" style="margin-top:20px">
        <button class="btn btn-primary" data-act="book" data-i="${b.i}">提交预约意向（内测演示）</button>
      </div>
      <p class="vprivacy">内测阶段只保存预约意向，不会真的通知服务者，也不会收款。正式版接入担保交易和档期。</p>
    `);
  }

  function sheetCard(i){
    const cards = [
      {img:'A',d:'11.30',s:'灰针织，黑西裤。',note:'那天风大，加了丝巾。',st:4},
      {img:'B',d:'11.24',s:'白衬衫，黑西裤。',note:'开会，鞋换成了平底。',st:4},
      {img:'C',d:'11.18',s:'黑针织裙，驼色大衣。',note:'晚上和朋友吃饭，被夸了。',st:5}
    ];
    const c = cards[i] || cards[0];
    openSheet(`
      <h2 style="margin-top:8px">${c.d}</h2>
      <div style="margin-top:14px;border-radius:18px;overflow:hidden;border:1px solid var(--line)">
        <div style="aspect-ratio:4/5;background-image:var(--i${c.img});background-size:cover;background-position:center"></div>
      </div>
      <div class="mini-title">${c.s}</div>
      <div class="od" style="margin-top:6px">${c.note}</div>
      <div class="stars" style="margin-top:14px">${'★'.repeat(c.st)}${'☆'.repeat(5-c.st)}</div>
      <div class="bottomdock" style="margin-top:18px">
        <button class="btn btn-ghost" data-act="copyLook">抄这套的思路</button>
      </div>
    `);
  }

  function sheetPage(){
    openSheet(`
      <h2>今日记录 · 036</h2>
      <p class="quote" style="font-family:var(--serif);font-size:18px;line-height:1.95;margin-top:16px">衣橱里 13 件。<br>今天用了 4 件。<br>还有 3 件，一个月没出门。</p>
      <div class="from" style="font-size:11.5px;color:var(--ink3);margin-top:14px">— 你的衣橱记录</div>
      <p class="sub" style="margin-top:18px">每天一页，不推送，不弹窗。想起来了再翻。</p>
    `);
  }

  /* ---------------- toast ---------------- */
  let toastTimer = null;
  function toast(msg){
    const t = $('#toast');
    /* 首页底部有固定的输入条，提示不能压在快捷话上 */
    const onHome = document.querySelector('#v-home.active');
    t.style.bottom = onHome ? '232px' : '';
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2200);
  }

  /* ---------------- events ---------------- */
  /* ---------------- new sheets & flows ---------------- */
  function sheetEdit(id){
    const it = find(id); if (!it) return;
    openSheet(`
      <h2>编辑详情</h2>
      <p class="shsub">名字、价格、颜色随时能改。改完衣橱里立刻同步。</p>
      <div class="formfield"><label>名称</label><input id="editName" value="${it.n}"></div>
      <div class="formfield"><label>颜色</label><input id="editColor" value="${it.color}"></div>
      <div class="formfield"><label>购入价（元）</label><input id="editPrice" inputmode="numeric" value="${it.price}"></div>
      <div class="formfield"><label>备注</label><input id="editNote" value="${it.note || ''}" placeholder="面料、尺码，或为什么买它"></div>
      <button class="btn btn-primary" style="margin-top:22px" data-act="saveEdit" data-id="${it.id}">保存</button>
      <p class="shsub" style="margin-top:12px;margin-bottom:0">类别和公开范围在详情页单独改，不和这里混在一起。</p>
    `);
  }

  function sheetSets(id){
    const it = find(id); if (!it) return;
    openSheet(`
      <h2>放进我的分类</h2>
      <p class="shsub">一件可以进多个分类。系统分类照旧保留，这里只是你自己的叫法。</p>
      <div class="linked" style="margin-top:14px">
        ${state.customs.map(c => `<button class="chip ${(it.sets||[]).includes(c.id) ? 'on' : ''}" data-act="togSet" data-id="${it.id}" data-set="${c.id}">${c.n}</button>`).join('') || '<span class="shsub">还没有自定义分类</span>'}
      </div>
      <div class="newcat"><input id="setNewName" placeholder="新建一个，比如「出差」「约会」"><button data-act="addSet" data-id="${it.id}">新建并加入</button></div>
      <button class="btn btn-ghost" style="margin-top:20px" data-act="closeX">完成</button>
    `);
  }

  function sheetCats(){
    const auto = CATS.map(c => {
      const n = ITEMS.filter(i => i.cat === c).length;
      return `<div class="catmanage"><span class="cn">${c}</span><span class="cc">${n} 件 · 自动</span></div>`;
    }).join('');
    const mine = state.customs.map(c => {
      const n = ITEMS.filter(i => (i.sets||[]).includes(c.id)).length;
      return `<div class="catmanage"><span class="cn">${c.n}</span><span class="cc">${n} 件</span><button class="cd" data-act="delCat" data-set="${c.id}">删除</button></div>`;
    }).join('') || '<p class="shsub" style="margin-top:10px">还没有。建一个，把衣服放进去。</p>';
    openSheet(`
      <h2>分类管理</h2>
      <p class="shsub">系统自动分好 7 大类，你也可以按自己的用法再分一层。两边不冲突。</p>
      <div class="label" style="margin-top:16px">自动分类 · 系统维护</div>
      <div class="catlist">${auto}</div>
      <div class="label" style="margin-top:22px">我的分类 · 你自己定</div>
      <div class="catlist">${mine}</div>
      <div class="newcat"><input id="catNewName" placeholder="比如「上班」「旅行」「待改」"><button data-act="addCat">新建</button></div>
      <p class="shsub" style="margin-top:12px">在单件详情里点「我的分类」，就能把衣服放进来。</p>
      <button class="btn btn-ghost" style="margin-top:16px" data-act="closeX">完成</button>
    `);
  }

  function sheetSort(){
    const active = (SORTS.find(x => x.v === state.sort) || {}).n || '按分类';
    openSheet(`
      <h2>排序</h2>
      <p class="shsub">现在是「${active}」。选一个，关掉面板就按它排。</p>
      <div class="sortlist" style="margin-top:12px">
        ${SORTS.map(o => `<button class="sortrow ${state.sort === o.v ? 'on' : ''}" data-act="setSort" data-v="${o.v}">
          <span class="srn">${o.n}</span>
          <span class="srd">${SORT_HINT[o.v] || ''}</span>
          <span class="srk">${state.sort === o.v ? '✓' : ''}</span>
        </button>`).join('')}
      </div>
      <p class="shsub" style="margin-top:14px">排序只改顺序，不藏衣服。想少看几件，用上面的筛选。</p>
    `);
  }

  const SORT_HINT = {
    cat:'按上装、下装、外套分开，最接近衣柜的样子',
    recent:'最近穿过的排前面，先想得起它',
    most:'穿得最多的排前面，顺手的那几件',
    idle:'最久没穿的排前面，提醒你还有它',
    cost:'单次穿着成本最低的排前面',
    new:'最近加进来的排前面'
  };

  function sheetRename(){
    openSheet(`
      <h2>给衣橱改个名字</h2>
      <p class="shsub">只有你自己看得到。可以按季节、用途，或者只是一句你喜欢的。</p>
      <div class="formfield" style="margin-top:16px">
        <label>衣橱名字</label>
        <input id="wNameInput" maxlength="12" placeholder="比如：日常衣橱" autocomplete="off">
      </div>
      <p class="shsub" style="margin-top:8px">最多 12 个字。以后衣服多了，也不用改标题数字。</p>
      <button class="btn btn-primary" style="margin-top:16px" data-act="saveWardrobeName">保存名字</button>
    `);
    const inp = $('#wNameInput');
    if (inp){
      inp.value = state.wardrobeName;
      setTimeout(() => { inp.focus(); inp.select(); }, 220);
    }
  }

  function sheetLink(id){
    const it = find(id); if (!it) return;
    openSheet(`
      <h2>手动关联</h2>
      <p class="shsub">挑几件你觉得和它配的。系统推荐不会因此消失，两套都在。</p>
      <div class="rows" style="margin-top:12px">
        ${ITEMS.filter(x => x.id !== it.id).map(x => `
          <button class="row" data-act="togLink" data-id="${it.id}" data-target="${x.id}">
            <span class="rl" style="display:flex;align-items:center;gap:9px"><span style="width:26px;height:26px;border-radius:50%;background-image:var(--t-${x.imgId||x.id});background-size:cover;background-position:center;border:1px solid var(--line)"></span>${x.short}</span>
            <span class="rr">${(it.links||[]).includes(x.id) ? '已关联' : '＋'}</span>
          </button>`).join('')}
      </div>
      <button class="btn btn-ghost" style="margin-top:18px" data-act="closeX">完成</button>
    `);
  }

  function sheetWeather(){
    openSheet(`
      <h2>今天 22°</h2>
      <p class="shsub">深圳 · 12 月 1 日 · 多云，湿度 61%。</p>
      <div class="rows" style="margin-top:12px">
        <div class="row"><span class="rl">早上出门</span><span class="rr">19° · 一件薄外套</span></div>
        <div class="row"><span class="rl">中午</span><span class="rr">22° · 单穿刚好</span></div>
        <div class="row"><span class="rl">晚上回家</span><span class="rr">18° · 风大，加围巾</span></div>
      </div>
      <p class="shsub" style="margin-top:14px;margin-bottom:0">今天这套是按「通勤 + 早晚温差」配的，不是按最高温。</p>
    `);
  }

  function sheetLuck(){
    openSheet(`
      <h2>今日幸运色 · 雾灰</h2>
      <p class="shsub">不是玄学，是给今天一个颜色上的小由头。</p>
      <div style="display:flex;align-items:center;gap:14px;margin-top:16px">
        <div style="width:64px;height:64px;border-radius:50%;background:#A9A79E;border:1px solid rgba(27,26,23,.12)"></div>
        <p style="font-size:12.5px;line-height:1.8;color:var(--ink2)">雾灰放在靠近脸的位置最稳。你衣橱里那件灰针织刚好，今天穿它，脸色会更稳。</p>
      </div>
      <div class="rows" style="margin-top:14px">
        <div class="row"><span class="rl">怎么用</span><span class="rr">上装 / 围巾 / 包</span></div>
        <div class="row"><span class="rl">避开</span><span class="rr">大面积高饱和</span></div>
      </div>
      <button class="btn btn-primary" style="margin-top:18px" data-act="findLucky">从衣橱里找雾灰</button>
      <button class="btn btn-ghost" style="margin-top:8px" data-act="luckNext">今天不想按它来</button>
    `);
  }

  function toggleBuild(id){
    const it = find(id); if (!it) return;
    const gi = state.build.indexOf(id);
    if (gi >= 0){ state.build.splice(gi,1); renderBuilder(); return; }
    const group = it.cat === '包袋' || it.cat === '配饰' ? 'acc' : it.cat;
    state.build = state.build.filter(x => {
      const p = find(x); if (!p) return false;
      return (p.cat === '包袋' || p.cat === '配饰' ? 'acc' : p.cat) !== group;
    });
    if (it.cat === '连衣裙') state.build = state.build.filter(x => !['上装','下装'].includes(find(x).cat));
    if (it.cat === '上装' || it.cat === '下装') state.build = state.build.filter(x => find(x).cat !== '连衣裙');
    state.build.push(id);
    renderBuilder();
  }

  function renderBuilder(){
    const rows = BUILD_ROWS.map(r => {
      const list = ITEMS.filter(i => (r.k === 'acc' ? (i.cat === '包袋' || i.cat === '配饰') : r.k === 'dress' ? i.cat === '连衣裙' : i.cat === r.n));
      return `<div class="brow"><div class="bl"><span>${r.n}</span><span>${list.length} 件</span></div>
        <div class="bscroll">${list.map(i => `<button class="bitem ${state.build.includes(i.id) ? 'on' : ''}" data-act="buildPick" data-id="${i.id}"><div class="btile" style="${bg(i)}"></div><div class="bn">${i.short}</div></button>`).join('')}</div>
      </div>`;
    }).join('');
    $('#buildBody').innerHTML = `<div class="buildhead"><b>已选 ${state.build.length} 件</b><span>${state.build.length ? state.build.map(id => find(id).short).join(' · ') : '还没选'}</span></div>${rows}<div style="height:78px"></div>`;
    const go = $('#buildGo');
    if (go) go.textContent = `生成 Look 卡 · ${state.build.length} 件`;
  }

  function renderLookCard(){
    const l = state.cardLook;
    if (!l || !l.pieces || !l.pieces.length){ $('#lookCardBody').innerHTML = '<p class="sub">还没有选衣服。</p>'; return; }
    const ps = l.pieces.map(find).filter(Boolean);
    const title = ps.slice(0,4).map(p => p.short).join('，') + '。';
    $('#lookCardBody').innerHTML = `
      <div class="lookpaper">
        <div class="lp-top"><span class="lp-no">NO. ${l.no}</span><span>JINGXU · LOOK CARD</span></div>
        <h2>${title}</h2>
        <div class="lp-meta">${l.date} · ${l.temp} · 自己搭</div>
        <div class="lp-grid">${ps.slice(0,6).map(p => tile(p)).join('')}${ps.length % 2 ? `<div class="lp-empty"><b>${ps.length}</b><span>件 · 都在你的衣橱里</span></div>` : ''}</div>
        <div class="lp-note">${ps.length} 件都来自你的衣橱。温度适配是系统算的，好不好看你自己定。</div>
        <div class="lp-foot"><span>镜叙 / 私人衣橱</span><span>${l.date}</span></div>
        
      </div>`;
    const save = $('#saveLookBtn');
    if (save){ save.textContent = l.saved ? '已存进图鉴 ✓' : '存进图鉴'; save.style.opacity = l.saved ? .55 : 1; }
  }

  document.addEventListener('click', e => {
    const bk = e.target.closest('[data-back]');
    if (bk){
      let prev = state.nav.pop();
      if (!prev || prev === state.route) prev = 'me';
      show(prev, {back:true});
      return;
    }

    const go = e.target.closest('[data-go]');
    if (go){
      const id = go.dataset.id;
      if (go.dataset.go === 'auth') state.authFrom = state.route === 'auth' ? 'welcome' : state.route;
      /* 封面按下「开始」就算见过封面了，之后不再重复 */
      if (go.dataset.go === 'test') { try { localStorage.setItem('jx_cover', '1'); } catch(e){} }
      if (go.dataset.go === 'item' && id) renderItem(id);
      if (go.dataset.go === 'request') renderRequest(id ? Number(id) : 1);
      if (go.dataset.go === 'post' && id) state.currentPost = Number(id);
      show(go.dataset.go);
      return;
    }

    const sheetEl = e.target.closest('[data-sheet]');
    if (sheetEl){
      const s = sheetEl.dataset.sheet;
      if (s === 'look') sheetLook();
      if (s === 'sceneSheet') sheetScene();
      if (s === 'feelSheet') sheetFeel();
      if (s === 'swap') sheetSwap();
      if (s === 'add') sheetAdd();
      if (s === 'filter') sheetFilter();
      if (s === 'taxonomy' || s === 'cats') sheetCats();
      if (s === 'rules') sheetRules();
      if (s === 'recat') { state.editCat = null; state.editSub = null; sheetRecat(sheetEl.dataset.id); }
      if (s === 'record') sheetRecord();
      if (s === 'compose') sheetCompose();
      if (s === 'mentor') sheetMentor();
      if (s === 'request') { if (sheetEl.dataset.id) sheetSolve(Number(sheetEl.dataset.id)); else sheetRequest(); }
      if (s === 'solve') sheetSolve(Number(sheetEl.dataset.id));
      if (s === 'buddy') sheetBuddy(Number(sheetEl.dataset.i));
      if (s === 'card') sheetCard(Number(sheetEl.dataset.i));
      if (s === 'editItem') sheetEdit(sheetEl.dataset.id);
      if (s === 'sets') sheetSets(sheetEl.dataset.id);
      if (s === 'sort') sheetSort();
      if (s === 'rename') sheetRename();
      if (s === 'link') sheetLink(sheetEl.dataset.id);
      if (s === 'weather') sheetWeather();
      if (s === 'luck') sheetLuck();
      if (s === 'city') sheetCity();
      if (s === 'publish') sheetPublish();
      if (s === 'editArchive') sheetEditArchive();
      if (s === 'skinScan') sheetSkinScan();
      if (s === 'hair') sheetHair(Number(sheetEl.dataset.i));
      if (s === 'makeup') sheetMakeup(Number(sheetEl.dataset.i));
      if (s === 'measure') sheetMeasure();
      if (s === 'move') sheetMove();
      if (s === 'lesson') sheetLesson(Number(sheetEl.dataset.i));
      if (s === 'video') sheetVideo(Number(sheetEl.dataset.i));
      if (s === 'addPlan') sheetAddPlan();
      if (s === 'packing') sheetPacking();
      if (s === 'service') sheetService();
      if (s === 'empty') sheetEmpty();
      return;
    }

    if (e.target.closest('[data-close]') || e.target.closest('#scrim')){
      closeSheet();
      return;
    }

    const mood = e.target.closest('[data-mood]');
    if (mood){
      state.tone = mood.dataset.mood;
      state.moodOpen = false;
      state.toneOpen = false;
      state.look = TONE2LOOK[state.tone] !== undefined ? TONE2LOOK[state.tone] : state.look;
      renderHome();
      if (mood.closest('#sheetBody')) closeSheet();
      return;
    }

    const scEl = e.target.closest('[data-scene]');
    if (scEl){
      const s = scEl.dataset.scene;
      state.scene = state.scene === s ? '' : s;
      renderHome();
      if (scEl.closest('#sheetBody')) closeSheet();
      return;
    }

    const chipEl = e.target.closest('.chip');
    if (chipEl && !chipEl.dataset.mood){
      const group = chipEl.parentElement;
      $$('.chip', group).forEach(c => c.classList.toggle('on', c === chipEl));
    }

    const tone = e.target.closest('[data-tone]');
    if (tone){
      state.tone = tone.dataset.tone;
      $$('#toneGrid .tone').forEach(t => t.classList.toggle('on', t === tone));
      return;
    }

    const bty = e.target.closest('[data-bty]');
    if (bty){
      state.beautyTab = bty.dataset.bty;
      renderBeauty();
      return;
    }

    const wd = e.target.closest('[data-weekday]');
    if (wd){
      state.planDay = Number(wd.dataset.weekday);
      renderWeekplan();
      return;
    }

    const am = e.target.closest('[data-authmode]');
    if (am){
      state.authMode = am.dataset.authmode;
      renderAuth();
      return;
    }

    const setEl = e.target.closest('[data-set]');
    if (setEl && !setEl.dataset.act){
      const id = setEl.dataset.set;
      state.setsel = state.setsel === id ? 'all' : id;
      state.cat = 'all'; state.sub = 'all';
      renderWardrobe();
      return;
    }

    const cat = e.target.closest('[data-cat]');
    if (cat){
      const v = cat.dataset.cat;
      state.cat = (v === 'all' || state.cat === v) ? 'all' : v;
      state.sub = 'all'; state.setsel = 'all';
      renderWardrobe();
      return;
    }

    const sub = e.target.closest('[data-sub]');
    if (sub){
      state.sub = sub.dataset.sub;
      renderWardrobe();
      return;
    }

    const ecat = e.target.closest('[data-ecat]');
    if (ecat){
      state.editCat = ecat.dataset.ecat;
      state.editSub = (SUBS[state.editCat] || [''])[0];
      sheetRecat(state.editId);
      return;
    }

    const esub = e.target.closest('[data-esub]');
    if (esub){
      state.editSub = esub.dataset.esub;
      sheetRecat(state.editId);
      return;
    }

    const ftag = e.target.closest('[data-ftag]');
    if (ftag){
      const v = ftag.dataset.ftag;
      const i = state.tagSel.indexOf(v);
      if (i >= 0) state.tagSel.splice(i, 1); else state.tagSel.push(v);
      ftag.classList.toggle('on', state.tagSel.includes(v));
      renderWardrobe(); syncFilterLive();
      return;
    }

    const fcolor = e.target.closest('[data-fcolor]');
    if (fcolor){
      const v = fcolor.dataset.fcolor;
      const i = state.colorSel.indexOf(v);
      if (i >= 0) state.colorSel.splice(i, 1); else state.colorSel.push(v);
      fcolor.classList.toggle('on', state.colorSel.includes(v));
      renderWardrobe(); syncFilterLive();
      return;
    }

    /* 从「已选条件」里点掉一条 */
    const fclear = e.target.closest('[data-fclear]');
    if (fclear){
      const [k, v] = fclear.dataset.fclear.split('|');
      if (k === 'tag') state.tagSel = state.tagSel.filter(x => x !== v);
      else if (k === 'color') state.colorSel = state.colorSel.filter(x => x !== v);
      else if (k === 'sub') state.sub = 'all';
      else if (k === 'set') state.setsel = 'all';
      else if (k === 'cat'){ state.cat = 'all'; state.sub = 'all'; }
      else if (k === 'q'){ const q = $('#wSearch'); if (q) q.value = ''; }
      renderWardrobe();
      return;
    }

    const actEl = e.target.closest('[data-act]');
    if (actEl){
      const a = actEl.dataset.act;
      if (a === 'closeX'){ closeSheet(); if (state.route === 'item' && state.currentItem) renderItem(state.currentItem); return; }
      if (a === 'pub'){
        const it = find(actEl.dataset.id);
        if (it){ it.pub = !it.pub; renderItem(it.id); renderWardrobe(); toast(it.pub ? '已公开这件 · 广场只露单品，不带价格' : '已收回 · 只有你自己看得到'); }
        return;
      }
      if (a === 'refreshPairs'){ state.pairOffset += 3; renderItem(state.currentItem); toast('换了一批 · 还是从你衣橱里选的'); return; }
      if (a === 'unlink'){
        const it = find(actEl.dataset.id);
        if (it){ it.links = (it.links||[]).filter(x => x !== actEl.dataset.target); renderItem(it.id); toast('已取消关联'); }
        return;
      }
      if (a === 'saveEdit'){
        const it = find(actEl.dataset.id);
        if (it){
          const n = ($('#editName') && $('#editName').value || '').trim();
          const c = ($('#editColor') && $('#editColor').value || '').trim();
          const pr = Number(($('#editPrice') && $('#editPrice').value) || 0);
          if (!n) { toast('名字不能空着'); return; }
          const note = ($('#editNote') && $('#editNote').value || '').trim();
          it.n = n; it.color = c || it.color; it.price = Math.max(0, pr || it.price); it.note = note;
          closeSheet(); renderItem(it.id); renderWardrobe(); toast('已保存 · 衣橱同步了');
        }
        return;
      }
      if (a === 'togSet'){
        const it = find(actEl.dataset.id);
        if (!it) return;
        const sid = actEl.dataset.set;
        it.sets = it.sets || [];
        it.sets = it.sets.includes(sid) ? it.sets.filter(x => x !== sid) : it.sets.concat(sid);
        sheetSets(it.id); renderItem(it.id); renderWardrobe();
        return;
      }
      if (a === 'addSet'){
        const it = find(actEl.dataset.id); if (!it) return;
        const name = ($('#setNewName') && $('#setNewName').value || '').trim();
        if (!name){ toast('先给它起个名字'); return; }
        let id = 'c' + (state.customs.length + 1);
        while (state.customs.some(c => c.id === id)) id += 'x';
        state.customs.push({id, n:name});
        it.sets = (it.sets||[]).concat(id);
        sheetSets(it.id); renderItem(it.id); renderWardrobe(); toast(`已新建「${name}」并放进去了`);
        return;
      }
      if (a === 'addCat'){
        const name = ($('#catNewName') && $('#catNewName').value || '').trim();
        if (!name){ toast('先起个名字'); return; }
        if (state.customs.some(c => c.n === name)){ toast('这个分类已经有了'); return; }
        let id = 'c' + (state.customs.length + 1);
        while (state.customs.some(c => c.id === id)) id += 'x';
        state.customs.push({id, n:name});
        sheetCats(); renderWardrobe(); toast(`已新建「${name}」`);
        return;
      }
      if (a === 'delCat'){
        const sid = actEl.dataset.set;
        const c = state.customs.find(x => x.id === sid);
        state.customs = state.customs.filter(x => x.id !== sid);
        ITEMS.forEach(i => { i.sets = (i.sets||[]).filter(x => x !== sid); });
        if (state.setsel === sid) state.setsel = 'all';
        sheetCats(); renderWardrobe(); if (state.route === 'item' && state.currentItem) renderItem(state.currentItem); toast(`已删除「${c ? c.n : '分类'}」`);
        return;
      }
      if (a === 'setSort'){
        state.sort = actEl.dataset.v;
        closeSheet(); renderWardrobe();
        toast(`已按「${(SORTS.find(x => x.v === state.sort)||{}).n}」排`);
        return;
      }
      if (a === 'togLink'){
        const it = find(actEl.dataset.id); const t = actEl.dataset.target;
        if (!it) return;
        it.links = it.links || [];
        it.links = it.links.includes(t) ? it.links.filter(x => x !== t) : it.links.concat(t);
        sheetLink(it.id); renderItem(it.id);
        return;
      }
      if (a === 'findLucky'){
        state.cat = 'all'; state.sub = 'all'; state.setsel = 'all'; state.tagSel = []; state.colorSel = ['灰']; state.sort = 'cat';
        closeSheet(); show('wardrobe'); toast('筛出了衣橱里的灰 · 一共 ' + ITEMS.filter(i => i.color === '灰').length + ' 件');
        return;
      }
      if (a === 'luckNext'){ closeSheet(); toast('那今天就按你自己的想法来'); return; }
      if (a === 'buildPick'){ toggleBuild(actEl.dataset.id); return; }
      if (a === 'buildClear'){ state.build = []; renderBuilder(); return; }
      if (a === 'buildMake'){
        if (state.build.length < 3){ toast('至少选三件 · 现在 ' + state.build.length + ' 件'); return; }
        state.cardLook = {no:String(274 + state.userLooks.length), date:'12.01', temp:'22° · 多云', pieces:state.build.slice(), saved:false};
        show('lookcard');
        return;
      }
      if (a === 'saveLook'){
        const l = state.cardLook;
        if (!l || !l.pieces.length) return;
        if (l.saved){ toast('这套已经在图鉴里了'); return; }
        l.saved = true; l.no = String(274 + state.userLooks.length);
        state.userLooks.unshift({...l, pieces:l.pieces.slice()});
        renderLookCard(); renderAtlas(); toast('已存进图鉴 · 这个月又多一套');
        return;
      }
      if (a === 'editLook'){
        if (state.cardLook) state.build = state.cardLook.pieces.slice();
        show('builder');
        return;
      }
      if (a === 'openUserLook'){
        const l = state.userLooks[Number(actEl.dataset.i)];
        if (l){ state.cardLook = l; show('lookcard'); }
        return;
      }
      if (a === 'pickPublish'){
        state.lastPubCap = ($('#pubCap') && $('#pubCap').value) || state.lastPubCap || '';
        state.pubChoice = Number(actEl.dataset.i);
        sheetPublish();
        return;
      }
      if (a === 'publishPost'){
        const opts = pubOptions();
        const o = opts[state.pubChoice] || opts[0];
        const cap = ($('#pubCap') && $('#pubCap').value || '').trim();
        if (!o || !o.pieces.length){ toast('这套没有单品，换一套'); return; }
        state.lastPubCap = cap;
        const p = state.profile;
        const f = {
          id: Math.max(0, ...FEED.map(x => x.id)) + 1,
          who: p.name, letter: p.name.slice(0,1), city: p.city,
          h: p.height, showH: p.showHeight, t: '刚刚', pieces: o.pieces.slice(),
          why: cap || '今天这套，直接从衣橱穿出门。', save: 0, copy: 0, mine: true
        };
        FEED.unshift(f);
        closeSheet();
        state.seg = 'square'; state.currentPost = f.id;
        show('post');
        toast('已发布 · 等第一位姐妹来看');
        return;
      }
      if (a === 'pickAva'){
        const p = state.profile;
        p.avatar = actEl.dataset.a;
        p.photo = '';
        try {
          localStorage.setItem('jx_avatar', JSON.stringify({id:p.avatar}));
          localStorage.removeItem('jx_avatar_photo');
        } catch(err){}
        if (state.route === 'avatar') renderAvatar(); else renderProfile();
        renderMe();
        toast(`头像已换成「${avatarDef(p).n}」`);
        return;
      }
      if (a === 'uploadAva'){
        const inp = $('#avaFile');
        if (!inp){ toast('这个浏览器暂时选不了图片'); return; }
        inp.click();
        return;
      }
      if (a === 'clearPhoto'){
        state.profile.photo = '';
        try { localStorage.removeItem('jx_avatar_photo'); } catch(err){}
        renderAvatar(); renderMe();
        toast('已换回默认插画');
        return;
      }
      if (a === 'pickSkin'){
        applySkin(actEl.dataset.s);
        try { localStorage.setItem('jx_skin', state.skin); } catch(err){}
        renderSkin(); renderProfile();
        return;
      }
      if (a === 'exitCard'){ openExitCard(); return; }
      if (a === 'guideSkip'){ try { localStorage.setItem('jx_tour','1'); } catch(e){} show('home'); return; }
      if (a === 'tourStart'){ tourStart(); return; }
      if (a === 'tourNext'){ tourNext(); return; }
      if (a === 'tourSkip'){ tourEnd(); return; }
      if (a === 'homeRole'){ setRole(actEl.dataset.role); return; }
      if (a === 'openRecord'){ sheetRecord(); return; }
      if (a === 'chatSend'){
        const inp = $('#chatInput');
        if (inp){ chatSay(inp.value); inp.value = ''; }
        return;
      }
      if (a === 'chatPick'){ chatSay(actEl.dataset.q); return; }
      if (a === 'roleSheet'){ roleSheet(); return; }
      if (a === 'cwPick'){ cwPick(); return; }
      if (a === 'cwWear'){
        state.look = Number(actEl.dataset.i);
        show('home');
        setTimeout(() => toast(`${roleOf().addr}，这套穿出去就行`), 260);
        return;
      }
      if (a === 'regRole'){
        state.rolePicked = true;
        const id = actEl.dataset.role;
        try { localStorage.setItem('jx_role', id); localStorage.removeItem('jx_qw_hi'); } catch(e){}
        state.chat = [];   /* 注册时换身份，开场白要按新身份重说一遍，不能留着公主那句 */
        $$('#authRoles button').forEach(b => b.classList.toggle('on', b.dataset.role === id));
        return;
      }
      if (a === 'pickRole'){ setRole(actEl.dataset.role); return; }
      if (a === 'roleDress'){
        const n = (state.look + 1 + Math.floor(Math.random() * (LOOKS.length - 1))) % LOOKS.length;
        state.look = n;
        renderHome();
        setTimeout(() => qwNote(dressLine(n)), 380);
        return;
      }
      if (a === 'backup'){ bkSheet(); return; }
      if (a === 'bkCopy'){ bkCopy(); return; }
      if (a === 'bkFile'){ bkFile(); return; }
      if (a === 'bkRestore'){ bkRestore(); return; }
      if (a === 'letterOk'){ closeSheet(); return; }
      if (a === 'qwForget'){ qwForget(); return; }
      if (a === 'exitMark'){
        const map = exitMap(), id = actEl.dataset.id, to = actEl.dataset.to;
        const off = map[id] === to;
        if (off) delete map[id]; else map[id] = to;
        saveExitMap(map); renderExit();
        qwPromise(id, off ? null : to);
        if (!off){
          const it = find(id);
          if (it) setTimeout(() => qwNote(`${roleOf().addr}，${roleOf().self}记下了。${it.short}要${QW_VERB[to] || '处理'}，出门顺手带上，不用专门跑一趟。`), 260);
        }
        return;
      }
      if (a === 'personaSheet'){
        personaSheet();
        return;
      }
      if (a === 'personaOff'){
        try { localStorage.setItem(PERSONA_KEY, '0'); } catch(err){}
        closeSheet(); renderPersona(); toast('青梧不再出现了');
        return;
      }
      if (a === 'shareCard'){
        openShareCard();
        return;
      }
      if (a === 'exportYear'){
        exportYearData();
        return;
      }
      if (a === 'showHeight'){
        state.profile.showHeight = !state.profile.showHeight;
        FEED.filter(f => f.mine).forEach(f => { f.showH = state.profile.showHeight; });
        renderProfile(); renderMe(); renderMutual();
        toast(state.profile.showHeight ? '广场会显示身高' : '广场不再显示身高');
        return;
      }
      if (a === 'saveWardrobeName'){
        const inp = $('#wNameInput');
        const name = ((inp && inp.value) || '').trim().slice(0, 12);
        if (!name){ toast('衣橱名不能空着'); return; }
        state.wardrobeName = name;
        try { localStorage.setItem('jx_wardrobe_name', name); } catch(err){}
        closeSheet();
        renderWardrobe();
        toast('衣橱名字已更新');
        return;
      }
      if (a === 'pickCity'){
        state.profile.city = actEl.dataset.city;
        try { localStorage.setItem('jx_city', state.profile.city); } catch(err){}
        closeSheet();
        renderProfile(); renderMe();
        toast(`城市改成「${state.profile.city}」`);
        return;
      }
      if (a === 'saveProfile'){
        const p = state.profile;
        const name = (($('#pfName') && $('#pfName').value) || '').trim();
        if (!name){ toast('昵称不能空着'); return; }
        p.name = name;
        const birth = ($('#pfBirth') && $('#pfBirth').value) || '';
        if (birth){
          p.birth = birth;
          p.age = ageFrom(birth) || p.age;
          try { localStorage.setItem('jx_birth', birth); } catch(err){}
        }
        p.height = ($('#pfHeight') && $('#pfHeight').value) || p.height;
        p.weight = ($('#pfWeight') && $('#pfWeight').value) || p.weight;
        p.tags = (($('#pfTags') && $('#pfTags').value) || '').trim();
        FEED.filter(f => f.mine).forEach(f => {
          f.who = p.name; f.letter = p.name.slice(0,1);
          f.city = p.city; f.h = p.height || '—'; f.showH = p.showHeight;
        });
        renderMe(); renderProfile();
        toast(`资料已保存 · ${p.age} 岁 · ${p.city}`);
        return;
      }
      if (a === 'pickArch'){
        state.archive[actEl.dataset.k] = actEl.dataset.v;
        sheetEditArchive(); renderArchive();
        return;
      }
      if (a === 'archColor'){
        const v = actEl.dataset.v;
        const cols = state.archive.colors.slice();
        if (cols.includes(v)) {
          if (cols.length <= 2){ toast('至少留两个常穿颜色'); return; }
          state.archive.colors = cols.filter(x => x !== v);
        } else {
          if (cols.length >= 5){ toast('最多选五个，推荐才有重点'); return; }
          state.archive.colors = cols.concat(v);
        }
        sheetEditArchive(); renderArchive();
        return;
      }
      if (a === 'extractColors'){
        const counts = {};
        ITEMS.forEach(it => { counts[it.color] = (counts[it.color] || 0) + (it.worn || 1); });
        const alias = {'黑':'墨黑','灰':'雾灰','白':'白','棕':'棕','米':'米','驼':'驼','浅蓝':'浅蓝','灰绿':'灰绿'};
        const top = Object.keys(counts).sort((x, y) => counts[y] - counts[x]).slice(0, 4).map(n => alias[n] || n);
        const valid = top.filter(n => ARCHIVE_COLORS.some(c => c.n === n));
        state.archive.colors = valid.length >= 2 ? valid : ['墨黑','棕','白','雾灰'];
        renderArchive(); renderImage();
        toast('已按常穿次数重新提取 · 也可以手动改');
        return;
      }
      if (a === 'saveArchive'){
        closeSheet(); renderArchive(); renderImage();
        toast('档案已保存 · 下次推荐会按它来');
        return;
      }
      if (a === 'toggleAI'){
        state.archive.useAI = !state.archive.useAI;
        renderArchive();
        toast(state.archive.useAI ? 'AI 会读取这份档案' : 'AI 不再读取档案');
        return;
      }
      if (a === 'hairMatch'){
        const base = HAIR_MATCH[state.look] || HAIR_MATCH[0];
        const cur = state.hairPick === null ? base.i : state.hairPick;
        const pool = state.hairCat === 'recommend' ? HAIR.slice(0,3) : HAIR.filter(h => h.cat === state.hairCat);
        const pos = pool.findIndex(h => HAIR.indexOf(h) === cur);
        const next = pool[(pos + 1 + pool.length) % pool.length] || pool[0] || HAIR[0];
        state.hairPick = HAIR.indexOf(next);
        renderBeauty();
        toast(`换发型 · ${next.n}，还是按今天这套的领口选`);
        return;
      }
      if (a === 'buddyCat'){
        state.buddyCat = actEl.dataset.bcat;
        renderMutual();
        return;
      }
      if (a === 'hairCat'){
        state.hairCat = actEl.dataset.hcat;
        renderBeauty();
        return;
      }
      if (a === 'makeupCat'){
        state.makeupCat = actEl.dataset.mcat;
        renderBeauty();
        return;
      }
      if (a === 'pickHair'){
        state.hairPick = Number(actEl.dataset.i);
        renderBeauty();
        toast(`已切到「${HAIR[state.hairPick].n}」`);
        return;
      }
      if (a === 'makeupMatch'){
        const base = MAKEUP_MATCH[state.look] || MAKEUP_MATCH[0];
        const cur = state.makeupPick === null ? base.look : state.makeupPick;
        state.makeupPick = (cur + 1) % MAKEUP_MATCH.length;
        renderBeauty();
        toast(`换妆面 · ${MAKEUP_MATCH[state.makeupPick].title}，色号按今天这套抓的`);
        return;
      }
      if (a === 'pickMakeup'){
        state.makeupPick = Number(actEl.dataset.i);
        renderBeauty();
        toast(`已切到「${MAKEUP_MATCH[state.makeupPick].title}」`);
        return;
      }
      if (a === 'skinReport'){ sheetSkinResult(); return; }
      if (a === 'skinDemo'){ state.skinPhoto = null; sheetSkinScanning(); return; }
      if (a === 'saveSkin'){
        closeSheet(); state.skinChecked = true; renderBeauty();
        toast('皮肤报告已存 · 31 天后可以回来对比');
        return;
      }
      if (a === 'hairRemind'){
        closeSheet(); toast('已设提醒 · 12.20 前一周通知你');
        return;
      }
      if (a === 'bindMakeup'){
        state.bindBeauty = true; closeSheet(); renderBeauty();
        toast('已存为今天的妆 · 和这套 Look 放在一起');
        return;
      }
      if (a === 'bindBeauty'){
        state.bindBeauty = !state.bindBeauty;
        renderBeauty();
        toast(state.bindBeauty ? '已和今天的 Look 绑定' : '已取消绑定');
        return;
      }
      if (a === 'skinDone'){
        const k = actEl.dataset.k;
        state.skinDone[k] = !state.skinDone[k];
        renderBeauty();
        return;
      }
      if (a === 'skinEmpty'){ sheetEmpty(); return; }
      if (a === 'emptyAdd'){ closeSheet(); toast('空瓶 +1 · 只记录，不推荐购买'); return; }
      if (a === 'saveMeasure'){
        const get = id => Number(($('#'+id) && $('#'+id).value) || 0);
        const vals = {shoulder:get('msShoulder'), waist:get('msWaist'), hip:get('msHip'), thigh:get('msThigh')};
        if (Object.values(vals).some(v => !v || v < 30 || v > 200)){ toast('填一个正常的厘米数'); return; }
        state.measures = vals;
        closeSheet(); renderBody();
        toast('围度已更新 · 版型建议同步了');
        return;
      }
      if (a === 'pickMove'){
        state.moveType = actEl.dataset.v;
        $$('#moveTypes .chip').forEach(c => c.classList.toggle('on', c.dataset.v === state.moveType));
        return;
      }
      if (a === 'pickMoveTime'){
        state.moveTime = actEl.textContent.trim();
        const group = actEl.parentElement;
        $$('.chip', group).forEach(c => c.classList.toggle('on', c === actEl));
        return;
      }
      if (a === 'saveMove'){
        state.moves += 1;
        closeSheet(); renderBody();
        toast(`已记录 · ${state.moveType} ${state.moveTime}`);
        return;
      }
      if (a === 'challengeNext'){
        if (state.challengeDay >= 7){ toast('7 天已经走完 · 可以重新开始'); return; }
        state.challengeDay += 1;
        renderAcademy();
        toast(`第 ${state.challengeDay} 天 · 从衣橱里选一件，明天换一种穿法`);
        return;
      }
      if (a === 'courseDone'){
        state.courseDone[Number(actEl.dataset.i)] = true;
        closeSheet(); renderAcademy();
        toast('已学完 · 这门课会留在你的记录里');
        return;
      }
      if (a === 'planWear'){
        state.look = Number(actEl.dataset.i);
        if (MOOD_BASE.includes(state.tone)) state.tone = LOOKS[state.look].tone;
        state.hairPick = null; state.makeupPick = null;
        show('home');
        toast(`今天穿 NO.${LOOKS[state.look].no} · ${statement(LOOKS[state.look])}`);
        return;
      }
      if (a === 'planFill'){
        const day = WEEKDAYS[state.planDay];
        day.plan = state.look; day.scene = '今天这套';
        renderWeekplan();
        toast('已填上 · 这天先用你今天的搭配');
        return;
      }
      if (a === 'pickPlanScene'){
        const inp = $('#planScene'); if (inp) inp.value = actEl.textContent.trim();
        const group = actEl.parentElement;
        $$('.chip', group).forEach(c => c.classList.toggle('on', c === actEl));
        return;
      }
      if (a === 'savePlan'){
        const scene = (($('#planScene') && $('#planScene').value) || '').trim();
        if (!scene){ toast('先写一个场合'); return; }
        const day = WEEKDAYS[state.planDay];
        day.scene = scene; day.plan = state.look;
        closeSheet(); renderWeekplan();
        toast(`已排进 ${day.date} · 用衣橱里已有的`);
        return;
      }
      if (a === 'serviceWait'){
        closeSheet(); toast('已记下 · 开放预约时先通知你');
        return;
      }
      if (a === 'bodyPrivacy'){
        toast('身体数据只在本机 · 不进广场，也不给服务者看');
        return;
      }
      if (a === 'closeFilter'){ closeSheet(); renderWardrobe(); return; }
      if (a === 'clearFilter'){ state.tagSel = []; state.colorSel = []; state.sub = 'all'; state.setsel = 'all'; const q = $('#wSearch'); if (q) q.value = ''; renderWardrobe(); sheetFilter(); return; }
      if (a === 'clearAllFilters'){ state.tagSel = []; state.colorSel = []; state.sub = 'all'; state.setsel = 'all'; state.cat = 'all'; const q2 = $('#wSearch'); if (q2) q2.value = ''; renderWardrobe(); return; }
      if (a === 'reclass'){ closeSheet(); toast(`已重新识别 · ${ITEMS.length} 件归位，0 件待确认`); return; }
      if (a === 'sendCode'){ sendCode(); return; }
      if (a === 'agree'){
        state.agree = !state.agree;
        const box = $('#agreeBox'); if (box) box.classList.toggle('on', state.agree);
        return;
      }
      if (a === 'authSubmit'){ authSubmit(); return; }
      if (a === 'authBack'){ show(state.authFrom || 'welcome'); return; }
      if (a === 'authSkip'){
        try { localStorage.setItem('jx_auth', 'guest'); localStorage.removeItem('jx_in'); } catch(e){}
        show('home'); renderHome();
        toast('游客模式 · 记录不会保存，登录后才留得住');
        return;
      }
      if (a === 'obDo'){ obDoStep(); return; }
      if (a === 'obLater'){ obClose(); toast('随时点「继续上手」接着走'); return; }
      if (a === 'obSkipStep'){ if (OB[ob.i] && OB[ob.i].final){ obNext(); } else { ob.i = Math.min(ob.i + 1, OB.length - 1); obSave(); obPaint(); } return; }
      if (a === 'obResume'){ obOpen(); return; }
      if (a === 'badgeSheet'){
        const i = Number(actEl.dataset.i) || 0;
        const b = outfitBadges()[i];
        if (!b) return;
        if (!isVip() && i >= 4){ sheetVip('这一枚在会员里'); return; }
        openSheet(`
          <div class="badgeshow">${badgeSVG(b, i)}</div>
          <h2 style="text-align:center">${b.n}</h2>
          <p class="shsub" style="text-align:center">${b.done ? b.note : '还差一点。' + b.note}</p>
          <div class="badgemetas">
            <div><span>进度</span><b>${b.v}</b></div>
            <div><span>来源</span><b>本机穿着记录</b></div>
            <div><span>状态</span><b>${b.done ? '已获得' : '未解锁'}</b></div>
          </div>
          <p class="vprivacy">徽章只认真实穿过的搭配：不看购买、不看打卡、不看连续登录。想凑数买新衣，这里不会给。</p>
          <button class="btn btn-ghost" style="margin-top:14px" data-close>收好</button>
        `);
        return;
      }
      if (a === 'obRestart'){ ob.done = []; ob.i = 0; ob.finished = false; obSave(); obOpen(0); return; }
      if (a === 'openLogin'){ state.authMode = 'login'; state.authFrom = state.route === 'auth' ? 'welcome' : state.route; show('auth'); renderAuth(); return; }
      if (a === 'quizSel'){
        if (state.quizSel !== null) return;
        const i = Number(actEl.dataset.i);
        state.quizSel = i;
        if (i === QUIZ[state.quizI].a) state.quizScore += 1;
        renderQuiz();
        return;
      }
      if (a === 'quizNext'){
        if (state.quizI >= QUIZ.length - 1){
          state.quizDone = true;
          state.quizPass = state.quizScore === QUIZ.length;
          renderQuiz(); renderMe();
        } else {
          state.quizI += 1;
          state.quizSel = null;
          renderQuiz();
        }
        return;
      }
      if (a === 'quizRestart'){
        state.quizI = 0; state.quizSel = null; state.quizScore = 0; state.quizDone = false;
        renderQuiz();
        return;
      }
      if (a === 'applyRecat'){
        const it = find(state.editId);
        if (it){ it.cat = state.editCat; it.sub = state.editSub; }
        closeSheet(); renderItem(state.editId); renderWardrobe();
        toast('已改类 · 以后按你的叫法归位');
        return;
      }
      if (a === 'openComments'){
        sheetComments(actEl.dataset.id);
        return;
      }
      if (a === 'sendReqComment'){
        const id = Number(actEl.dataset.id);
        const text = ($('#reqCmt') && $('#reqCmt').value || '').trim();
        if (!text){ toast('先写一句，再发送'); return; }
        if (!state.reqComments[id]) state.reqComments[id] = [];
        state.reqComments[id].push({who: state.profile.name, letter: state.profile.name.slice(0,1), text, t: '刚刚'});
        renderRequest(id);
        renderMutual();
        toast('评论已发出 · 只聊衣服');
        return;
      }
      if (a === 'sendComment'){
        const id = Number(actEl.dataset.id);
        const text = ($('#cmtText') && $('#cmtText').value || '').trim();
        if (!text){ toast('先写一句，再发送'); return; }
        if (!state.comments[id]) state.comments[id] = [];
        state.comments[id].push({who: state.profile.name, letter: state.profile.name.slice(0,1), text, t: '刚刚'});
        refreshFeedViews();
        sheetComments(id);
        toast('评论已发出 · 只聊搭配');
        return;
      }
      if (a === 'applyMentor'){
        state.mentorApplied = true;
        renderMe();
        sheetMentor();
        toast('申请已提交 · 3 个工作日内出结果');
        return;
      }
      if (a === 'likeFeed' || a === 'likePost'){
        const id = Number(actEl.dataset.id);
        state.liked[id] = !state.liked[id];
        refreshFeedViews();
        toast(state.liked[id] ? '已喜欢这套 · 作者收得到' : '已取消喜欢');
        return;
      }
      if (a === 'bookmarkFeed' || a === 'bookmarkPost'){
        const id = Number(actEl.dataset.id);
        state.bookmarked[id] = !state.bookmarked[id];
        refreshFeedViews();
        toast(state.bookmarked[id] ? '已放进收藏夹 · 在我的收藏里' : '已从收藏夹移除');
        return;
      }
      if (a === 'copyFeed' || a === 'copyPost'){
        const id = Number(actEl.dataset.id);
        state.copied[id] = !state.copied[id];
        refreshFeedViews();
        toast(state.copied[id] ? '已存进「待穿」· 明早打开今天页就能看到' : '已从「待穿」移除');
        return;
      }
      if (a === 'joinTheme'){
        state.joined = !state.joined;
        renderMutual();
        toast(state.joined ? '已参加本周主题 · 周四晚来看大家的' : '已退出本周主题');
        return;
      }
      if (a === 'moreFeed'){
        toast('剩下的 96 套明天这个时候再开 · 一天只看 3 套，不让你刷');
        return;
      }
    }

    const sqcat = e.target.closest('[data-sqcat]');
    if (sqcat){
      state.sqCat = sqcat.dataset.sqcat;
      renderMutual();
      return;
    }

    const seg = e.target.closest('[data-seg]');
    if (seg){
      state.seg = seg.dataset.seg;
      renderMutual();
      return;
    }

    const plan = e.target.closest('[data-plan]');
    if (plan){
      state.plan = plan.dataset.plan;
      $$('#plans .plan').forEach(p => p.classList.toggle('on', p === plan));
      return;
    }

    const tog = e.target.closest('[data-tog]');
    if (tog){ tog.classList.toggle('on'); return; }

    const star = e.target.closest('[data-act="star"]');
    if (star){ state.tempRating = Number(star.dataset.i); paintStars(); return; }

    const act = e.target.closest('[data-act]');
    if (!act) return;
    const a = act.dataset.act;

    if (a === 'toneToggle'){
      state.toneOpen = !state.toneOpen;
      if (!state.toneOpen) state.moodOpen = false;
      renderHome();
      return;
    }

    if (a === 'moodOther'){
      state.moodOpen = true;
      state.toneOpen = true;
      renderHome();
      const inp = $('#moodCustom');
      if (inp) setTimeout(() => inp.focus(), 30);
      return;
    }

    if (a === 'saveMood'){
      const inp = $('#moodCustom');
      const v = ((inp && inp.value) || '').trim().slice(0, 8);
      if (!v){ toast('先写一个词，比如「不想被注意」'); return; }
      state.myMoods = (state.myMoods || []).filter(m => m !== v).concat(v).slice(-6);
      try { localStorage.setItem('jx_mymoods', JSON.stringify(state.myMoods)); } catch(err){}
      state.tone = v;
      state.moodOpen = false;
      state.toneOpen = false;
      renderHome();
      toast(`记下了「${v}」· 以后直接点它`);
      return;
    }

    if (a === 'hideBar'){
      const bar = $('#betabar');
      if (bar) bar.style.display = 'none';
      try { localStorage.setItem('jx_bar', '1'); } catch(err){}
      return;
    }

    if (a === 'fillSlots'){
      const slots = $('#slots');
      slots.innerHTML = ITEMS.slice(0,10).map(it => `<div class="slot filled">${tile(it)}</div>`).join('');
      act.textContent = '已导入 10 件，可以换了';
      act.style.opacity = .6;
      toast('十件已入库 · 明早会给你一套');
      return;
    }

    if (a === 'wear'){
      sheetRecord();
      return;
    }

    if (a === 'wearThis'){
      sheetRecord(act.dataset.id);
      return;
    }

    if (a === 'saveRecord'){
      state.worn = true;
      state.rating = state.tempRating || 4;
      state.feel = state.tempFeel || '刚刚好';
      qwMood(state.feel, state.scene);
      (LOOKS[state.look].pieces || []).forEach(pid => qwPromise(pid, null));
      const now = new Date();
      state.wears.push({d: (now.getMonth() + 1) + '.' + String(now.getDate()).padStart(2, '0'),
        pieces: (LOOKS[state.look].pieces || []).slice(), feel: state.feel, t: Date.now()});
      try { localStorage.setItem('jx_wears', JSON.stringify(state.wears.slice(-400))); } catch(e){}
      closeSheet();
      const R = roleOf();
      chatPush('qw', `${R.addr}，这身记下了。${state.feel}——${R.self}记着了。`);
      renderHome();
      toast(`已记下：今天这套 · ${state.feel}`);
      obMark('record');
      setTimeout(() => personaNote('worn'), 520);
      return;
    }

    if (a === 'pickFeel'){
      state.tempFeel = act.dataset.f;
      $$('#feelChips .chip').forEach(c => c.classList.toggle('on', c.dataset.f === state.tempFeel));
      return;
    }

    if (a === 'toggleCloset'){
      state.closetOpen = !state.closetOpen;
      renderWardrobe();
      toast(state.closetOpen ? '衣橱已全部展开' : '已收成两列网格');
      return;
    }
    if (a === 'boardEdit'){
      state.board.edit = !state.board.edit;
      renderBoard();
      toast(state.board.edit ? '编辑状态 · 点右上角 × 可以拿掉' : '完成编辑');
      return;
    }
    if (a === 'boardMode'){
      if (act.dataset.v === 'diy'){
        state.board = {pieces:[], seed:null, no:String(274 + state.boardSeq++), mode:'diy'};
        renderBoard();
        toast('已进入自己搭 · 一件一件放');
      } else {
        boardAuto(state.board.seed || LOOKS[state.look].pieces[0]);
      }
      return;
    }
    if (a === 'boardShuffle'){
      const seed = ITEMS[Math.floor(Math.random() * ITEMS.length)];
      boardAuto(seed.id);
      return;
    }
    if (a === 'boardSave'){
      if (state.board.pieces.length < 3){ toast('至少 3 件才能存为今天这套'); return; }
      const pieces = state.board.pieces.slice();
      const nl = {id:'board' + Date.now(), no:state.board.no, temp:'22° · 自搭', pieces,
        whys:['从你衣橱里拖出来的','上装下装按颜色补齐','不用买新的'],
        note:'这套是你在搭配卡片里自己拖出来的，先穿一天看看。', tone:'自定'};
      LOOKS.push(nl);
      state.look = LOOKS.length - 1;
      state.hairPick = null; state.makeupPick = null;
      state.worn = false; state.rating = 0;
      show('home');
      toast(`已存为今天 · NO.${nl.no}，试试看`);
      return;
    }
    if (a === 'boardRemove'){
      boardRemove(act.dataset.id);
      return;
    }
    if (a === 'boardShare'){
      if (state.board.pieces.length < 3){ toast('至少 3 件才能生成分享图'); return; }
      sheetBoardShare();
      return;
    }
    if (a === 'saveBoardShare'){
      if (!state.boardShareData){ toast('分享卡还在生成'); return; }
      const dl = document.createElement('a');
      dl.href = state.boardShareData;
      dl.download = `镜叙-搭配-${state.board.no}.png`;
      document.body.appendChild(dl); dl.click(); dl.remove();
      toast('已保存 · 去小红书发布吧');
      return;
    }
    if (a === 'boardReset'){
      state.board = {pieces:[], seed:null, no:String(274 + state.boardSeq++), mode:null};
      renderBoard();
      return;
    }

    if (a === 'reroll'){
      obMark('look');
      /* 她只在被换烦了的时候才吭声：每换第三次说一句 */
      try {
        const c = Number(localStorage.getItem('jx_rr') || 0) + 1;
        localStorage.setItem('jx_rr', String(c));
        if (c % 3 === 0 && personaOn()) setTimeout(() => personaNote('reroll'), 620);
      } catch(err){}
      const prev = state.look;
      if (LOOKS.length > 1){
        const offset = 1 + Math.floor(Math.random() * (LOOKS.length - 1));
        state.look = (prev + offset) % LOOKS.length;
      }
      if (MOOD_BASE.includes(state.tone)) state.tone = LOOKS[state.look].tone;
      state.hairPick = null; state.makeupPick = null;
      state.worn = false;
      state.rating = 0;
      state.feel = '刚刚好';
      state.tempFeel = null;
      renderHome();
      toast(`换了一套 · NO.${LOOKS[state.look].no}，还是你衣橱里的 ${LOOKS[state.look].pieces.length} 件`);
      return;
    }

    if (a === 'pickLook'){
      state.look = Number(act.dataset.i);
      if (MOOD_BASE.includes(state.tone)) state.tone = LOOKS[state.look].tone;
      state.hairPick = null; state.makeupPick = null;
      closeSheet();
      renderHome();
      toast(`换成 NO.${LOOKS[state.look].no} · ${statement(LOOKS[state.look])}`);
      return;
    }

    if (a === 'swapTo'){
      const it = find(act.dataset.id);
      const look = LOOKS[state.look];
      const pieces = look.pieces.slice();
      const idx = pieces.findIndex(id => find(id).slot === it.slot);
      if (idx >= 0) pieces[idx] = it.id; else pieces[3] = it.id;
      look.pieces = pieces;
      look.note = `已换成${it.n}。这套仍然是你的衣服，没有新买。`;
      closeSheet();
      renderHome();
      toast(`换成 ${it.n}`);
      return;
    }

    if (a === 'addMethod' || a === 'demoCutout'){
      closeSheet();
      setTimeout(() => beginCutout(), 80);
      return;
    }

    if (a === 'toggleCut'){
      const k = act.dataset.k;
      state.cutOpts[k] = !state.cutOpts[k];
      cutoutPreview();
      return;
    }

    if (a === 'confirmCut'){
      const photos = (state.addPhotos || []).slice(0, 9);
      const rows = photos.length
        ? photos.map((src, i) => {
            const nm = $('.cutname[data-i="' + i + '"]');
            const on = $('.cutchip2[data-i="' + i + '"].on');
            const name = ((nm && nm.value) || `新入库 ${i + 1}`).trim().slice(0, 14);
            const cat = (on && on.dataset.cutcat) || '上装';
            return {id:'u' + Date.now().toString(36) + i, n:name, short:name, cat, sub:(SUBS[cat] || [''])[0],
                    slot:'top', color:'—', worn:0, last:'—', price:0, tag:'新入库', photo:src};
          })
        : [
            {id:'new1', n:'新拍白衬衫', short:'白衬衫', cat:'上装', sub:'衬衫', color:'白', slot:'top', worn:0, last:'—', price:380, tag:'新入库', imgId:'shirt'},
            {id:'new2', n:'新拍白帆布', short:'白帆布', cat:'鞋履', sub:'帆布鞋', color:'白', slot:'shoes', worn:0, last:'—', price:320, tag:'新入库', imgId:'sneakers'},
            {id:'new3', n:'新拍灰针织', short:'灰针织', cat:'上装', sub:'针织衫', color:'灰', slot:'top', worn:0, last:'—', price:520, tag:'新入库', imgId:'knit'}
          ];
      const fresh = rows.filter(p => !find(p.id));
      if (!isVip() && ITEMS.length + fresh.length > FREE_LIMIT){
        sheetVip(`免费衣橱装 30 件，这次 ${fresh.length} 件放不下`);
        return;
      }
      fresh.forEach(p => ITEMS.push(p));
      saveItems();
      state.addPhotos = [];
      state.addPhoto = null;
      state.added += fresh.length;
      closeSheet();
      renderWardrobe();
      toast(`入库 ${fresh.length} 件 · 只在这台手机`);
      return;
    }

    if (a === 'cutcat'){
      const i2 = act.dataset.i;
      $$('.cutchip2[data-i="' + i2 + '"]').forEach(b => b.classList.toggle('on', b === act));
      return;
    }

    if (a === 'toggleCut'){
      const k = act.dataset.k;
      state.cutOpts[k] = !state.cutOpts[k];
      cutoutPreview();
      return;
    }

    if (a === 'toggleReq'){
      const id = act.dataset.id;
      if (state.reqItems.includes(id)) state.reqItems = state.reqItems.filter(x => x !== id);
      else if (state.reqItems.length < 6) state.reqItems.push(id);
      else { toast('最多 6 件'); return; }
      act.style.outline = state.reqItems.includes(id) ? '2px solid var(--ink)' : 'none';
      act.style.outlineOffset = '-2px';
      return;
    }

    if (a === 'publish'){
      if (state.reqItems.length < 3){ toast('至少勾 3 件，别让姐妹猜'); return; }
      const scene = $('#reqScene .chip.on');
      const noteEl = $('#reqNote');
      const note = (noteEl && noteEl.value.trim()) || '刚发布 · 只开放了这几件';
      const dur = Number(state.reqDuration || 24);
      const rid = Date.now();
      REQUESTS.unshift({
        id: rid, who:'我', sc: (scene ? scene.textContent : '约会'),
        cd:`还剩 ${dur} 小时`, items: state.reqItems.slice(), count:0, open:true,
        note, people:['我'], last:'刚刚', ts: Date.now(), dur
      });
      closeSheet();
      renderMutual();
      renderRequest(rid);
      show('request');
      toast(`已发布 · 只在你这台手机上，${dur} 小时后自动消失`);
      return;
    }

    if (a === 'submitSolve'){
      if (state.reqItems.length < 3){ toast('选 3 件，一套才成立'); return; }
      closeSheet();
      toast('方案已提交 · 对方看不到你别的衣服');
      return;
    }

    if (a === 'likeSolution'){
      if (act.dataset.liked === '1'){ toast('已经点过赞了'); return; }
      act.dataset.liked = '1';
      act.classList.add('on');
      const n = Number((act.textContent.match(/\d+/) || [0])[0]) + 1;
      act.textContent = `♥ ${n}`;
      toast('已点赞 · 发布人会看到哪个方案更有参考价值');
      return;
    }
    if (a === 'copy'){
      toast('已存进你的参考 · 只抄思路，不加衣服');
      return;
    }

    if (a === 'copyLook'){
      closeSheet();
      toast('已存为参考 · 明早会优先用这套思路');
      return;
    }

    if (a === 'pickBuddyTime'){
      state.buddyTime = act.textContent.trim();
      $$('#buddyTime .chip').forEach(c => c.classList.toggle('on', c === act));
      return;
    }
    if (a === 'book'){
      const b = BUDDIES.find(x => String(x.i) === String(act.dataset.i)) || BUDDIES[0];
      state.buddyBooking = {name: b.name, type: b.role || b.cat, time: state.buddyTime || '周三 19:00', i: b.i};
      closeSheet();
      state.seg = 'buddy';
      renderMutual();
      toast('内测预约已记录 · 仅保存在本机，不会真的发出');
      return;
    }
    if (a === 'buddyMessage'){
      if (!state.buddyBooking){ toast('先选一位服务者'); return; }
      toast(`内测演示：与 ${state.buddyBooking.name} 的站内私信入口`);
      return;
    }

    if (a === 'pickScene' || a === 'pickDate'){
      const wrap = act.parentElement;
      $$('.chip', wrap).forEach(c => c.classList.toggle('on', c === act));
      if (a === 'pickDate'){
        state.reqDuration = Number(act.dataset.v || 24);
        const lbl = $('#reqDurLabel'); if (lbl) lbl.textContent = act.textContent.trim();
      }
      return;
    }

    if (a === 'export'){
      exportAllData();
      return;
    }

    if (a === 'unlockVip'){
      const el = $('#vipCode');
      const raw = el ? el.value : '';
      if (!raw.trim()){ toast('先把解锁码填进来'); return; }
      if (unlockVip(raw)){
        closeSheet();
        toast('已开通，这一年都算你的');
        renderMember();
        renderMe();
        try { renderWardrobe(); renderAtlas(); } catch(e){}
      } else {
        toast('这串码不对，检查一下有没有漏抄');
      }
      return;
    }

    if (a === 'buyVip'){
      openSheet(`
        <div class="eyebrow">怎么买</div>
        <h2>¥99 / 年</h2>
        <p class="shsub">内测期没有接支付，走人工发码：转账后我把一串 JX 开头的码发你，你在「会员」页输入就开通，有效期一年，不自动续费。</p>
        <div class="viplist">
          <li>在哪里找我<em>小红书私信，备注「镜叙会员」</em></li>
          <li>多久发码<em>当天，最迟 24 小时</em></li>
          <li>码丢了<em>凭转账记录重发，不收第二次钱</em></li>
        </div>
        <p class="vprivacy">内测期的钱只用来把这套东西做下去。你的衣橱和记录不会上传，也不会有第二个人看到。</p>
        <button class="btn btn-primary" style="margin-top:14px" data-close>知道了</button>
      `);
      return;
    }

    if (a === 'subscribe'){
      show('member');
      return;
    }

    if (a === 'nextWeek'){
      toast('已排好下周 5 套 · 去今天看第一套');
      show('home');
      return;
    }

    if (a === 'prevPage'){ sheetPage(); return; }

    if (a === 'notice'){
      openSheet(`<h2>通知</h2><p class="shsub">只有一件事会打扰你：早上 7:30 的一套。</p>
      <p class="sub" style="margin-top:14px">晚上不推送、不提醒打卡、不做"你已 3 天没打开"。</p>`);
      return;
    }

    if (a === 'rules'){
      sheetRules();
      return;
    }
    if (a === 'rulesQuiz'){
      closeSheet();
      show('quiz');
      return;
    }

    if (a === 'about'){
      let dayN = 1;
      try {
        const since = Number(localStorage.getItem('jx_since') || Date.now());
        dayN = Math.max(1, Math.floor((Date.now() - since) / 86400000) + 1);
      } catch(e){}
      openSheet(`<h2>镜叙 · 内测版</h2>
      <p class="shsub">衣橱与形象工具。只用您已经有的衣服，不评价长相。</p>
      <div class="rows" style="margin-top:14px">
        <div class="row"><span class="rl">版本</span><span class="rr">2.0 · 第 ${dayN} 天</span></div>
        <div class="row"><span class="rl">数据</span><span class="rr">只在这台手机</span></div>
        <div class="row"><span class="rl">收费</span><span class="rr">免费用，会员 ¥99 / 年</span></div>
      </div>
      <p class="vprivacy">用法在「新手指引」，约定在「社区公约」。两处都能从「我」进。</p>`);
      return;
    }

    if (a === 'petSheet'){
      const sp = petState();
      if (!sp.seen){ sp.seen = 1; savePet(sp); renderPetHome(); }
      show('pethome'); return;
    }
    if (a === 'petFeed'){ petDo('feed'); return; }
    if (a === 'petComb'){ petDo('comb'); return; }
    if (a === 'petSat'){ petDo('sat'); return; }

    if (a === 'reset'){
      try {
        ['jx_avatar','jx_avatar_photo','jx_skin','jx_mymoods','jx_bar','jx_city','jx_birth','jx_pet','jx_items','jx_wears','jx_race','jx_race_at','jx_nick'].forEach(k => localStorage.removeItem(k));
      } catch(err){}
      location.reload();
      return;
    }
  });

  /* ---------------- board drag & drop ---------------- */
  let boardTouch = null;
  let boardGhost = null;
  let boardJustDragged = false;

  function clearBoardGhost(){
    if (boardGhost){ boardGhost.remove(); boardGhost = null; }
    const c = $('#boardCanvas');
    if (c) c.classList.remove('drop');
  }

  document.addEventListener('dragstart', e => {
    const item = e.target.closest('[data-board-item]');
    if (!item) return;
    e.dataTransfer.setData('text/plain', item.dataset.boardItem);
    e.dataTransfer.effectAllowed = 'copy';
    item.classList.add('dragging');
  });

  document.addEventListener('dragend', e => {
    const item = e.target.closest('[data-board-item]');
    if (item) item.classList.remove('dragging');
    clearBoardGhost();
  });

  document.addEventListener('dragover', e => {
    const c = e.target.closest('#boardCanvas');
    if (!c) return;
    e.preventDefault();
    c.classList.add('drop');
  });

  document.addEventListener('dragleave', e => {
    const c = $('#boardCanvas');
    if (c && !c.contains(e.relatedTarget)) c.classList.remove('drop');
  });

  document.addEventListener('drop', e => {
    const c = e.target.closest('#boardCanvas');
    if (!c) return;
    e.preventDefault();
    clearBoardGhost();
    const id = e.dataTransfer.getData('text/plain');
    if (id) boardTap(id);
  });

  document.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    const item = e.target.closest('[data-board-item]');
    if (!item) return;
    boardTouch = {id:item.dataset.boardItem, item, x:e.clientX, y:e.clientY, active:false};
  });

  document.addEventListener('pointermove', e => {
    if (!boardTouch) return;
    const dx = Math.abs(e.clientX - boardTouch.x);
    const dy = Math.abs(e.clientY - boardTouch.y);
    if (!boardTouch.active && dx + dy < 10) return;
    if (!boardTouch.active){
      boardTouch.active = true;
      const it = find(boardTouch.id);
      boardGhost = document.createElement('div');
      boardGhost.className = 'dragghost';
      boardGhost.style.backgroundImage = `var(--t-${it.imgId || it.id})`;
      document.body.appendChild(boardGhost);
      boardTouch.item.classList.add('dragging');
    }
    if (boardGhost){
      boardGhost.style.left = (e.clientX - 34) + 'px';
      boardGhost.style.top = (e.clientY - 52) + 'px';
    }
    const over = document.elementFromPoint(e.clientX, e.clientY);
    const c = $('#boardCanvas');
    if (c) c.classList.toggle('drop', !!over && !!over.closest('#boardCanvas'));
    e.preventDefault();
  }, {passive:false});

  function endBoardTouch(e){
    if (!boardTouch) return;
    const was = boardTouch.active;
    const id = boardTouch.id;
    if (was){
      const over = document.elementFromPoint(e.clientX, e.clientY);
      const c = $('#boardCanvas');
      const hit = !!over && !!over.closest('#boardCanvas');
      if (boardTouch.item) boardTouch.item.classList.remove('dragging');
      clearBoardGhost();
      if (hit){ boardJustDragged = true; setTimeout(()=>{ boardJustDragged = false; }, 260); boardTap(id); }
    }
    boardTouch = null;
  }
  document.addEventListener('pointerup', endBoardTouch);
  document.addEventListener('pointercancel', endBoardTouch);

  document.addEventListener('click', e => {
    const item = e.target.closest('[data-board-item]');
    if (!item || boardJustDragged) return;
    boardTap(item.dataset.boardItem);
  });

  /* ---------------- v3 动作 ---------------- */
  function petFigure(mood, cls, opt){ return petSvg(mood, cls, opt || {}); }
  function v3Settle(){
    const look = LOOKS[state.look] || LOOKS[0];
    const now = new Date();
    state.wears.push({d:(now.getMonth()+1) + '.' + String(now.getDate()).padStart(2,'0'), pieces:(look.pieces||[]).slice(), feel:'刚刚好', t:Date.now()});
    try { localStorage.setItem('jx_wears', JSON.stringify(state.wears.slice(-400))); } catch(e){}
    chatPush('qw', `记下了：${statement(look)}。就这样，不用再想。`);
    renderHome();
    toast('记下了，今天这套');
  }
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = el.dataset.act;
    if (a === 'v3Nick'){
      const v = $('#testNick');
      const n = (v ? v.value : '').trim().slice(0, 8);
      if (n) { try { localStorage.setItem(V3_NICK_KEY, n); } catch(err){} }
      v3State().qi = 1; renderTest(); return;
    }
    if (a === 'v3Ans'){ v3Answer(el.dataset.k, el.dataset.r); return; }
    if (a === 'v3Back'){ const t = v3State(); if (t.qi > 0){ t.qi--; renderTest(); } return; }
    if (a === 'v3RaceCard'){ raceSheet(); return; }
    if (a === 'v3Retest'){
      openSheet(`<h2>重做一遍测试</h2>
        <p class="shsub">十一题重答一次，族群会重新算。宠物、衣橱、记录都不受影响。</p>
        <p class="vprivacy">做完之前，旧的族群还在；做完才算换。</p>
        <button class="btn btn-primary" style="margin-top:16px" data-act="v3RetestGo">开始重答</button>`);
      return;
    }
    if (a === 'v3RetestGo'){
      closeSheet();
      try { localStorage.removeItem(V3_RACE_KEY); } catch(err){}
      state.v3 = null;
      show('test'); return;
    }
    if (a === 'v3Kind'){ state.v3pick = el.dataset.kind; state.v3drawn = null; renderPetPick(); return; }
    if (a === 'v3DrawOpen'){ state.v3pick = 'drawn'; renderPetPick(); petDrawPad();
      setTimeout(() => { const w = $('#padWrap'); if (w) w.scrollIntoView({block:'center', behavior:'smooth'}); }, 120); return; }
    if (a === 'v3PadUndo'){ v3PadUndo(); return; }
    if (a === 'v3PadClear'){ v3PadClear(); return; }
    if (a === 'v3PadDone'){ v3PadDone(); return; }
    if (a === 'v3Adopt'){ v3Adopt(); return; }
    if (a === 'v3PetPage'){ show('pethome'); return; }
    if (a === 'v3Prop'){ v3ToggleProp(el.dataset.id); return; }
    if (a === 'v3AdoptAgain'){ v3AdoptAgain(); return; }
    if (a === 'v3PetShare'){ petShareSheet(); return; }
    if (a === 'v3PetShareSave'){
      if (!state.petShare){ toast('分享卡还在生成'); return; }
      const dl = document.createElement('a');
      dl.href = state.petShare;
      dl.download = `镜叙-${v3PetName()}-${stamp()}.png`;
      document.body.appendChild(dl); dl.click(); dl.remove();
      toast('存好了');
      return;
    }
    if (a === 'v3GamePick'){ v3GamePick(el.dataset.id); return; }
    if (a === 'v3GameAgain'){ v3GameAgain(); return; }
    if (a === 'v3GameWear'){ v3GameWear(); return; }
    if (a === 'v3Settle'){ v3Settle(); return; }
  });

  /* 照片压到长边 700px 再存：本机 localStorage 只有 5MB，原图几张就爆 */
  function shrinkPhoto(file, cb){
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 700;
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        try { cb(cv.toDataURL('image/jpeg', 0.82)); } catch(e){ cb(String(fr.result)); }
      };
      img.onerror = () => cb(String(fr.result));
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  }
  function readPhotos(files, done){
    const list = Array.from(files || []).slice(0, 9);
    if (!list.length){ done([]); return; }
    const out = [];
    let left = list.length;
    list.forEach((f, i) => shrinkPhoto(f, url => {
      out[i] = url;
      if (--left === 0) done(out.filter(Boolean));
    }));
  }

  document.addEventListener('change', e => {
    if (e.target.id !== 'skinPhoto' && e.target.id !== 'addPhoto') return;
    const files = e.target.files;
    if (!files || !files.length) return;
    if (e.target.id === 'skinPhoto'){
      shrinkPhoto(files[0], url => { state.skinPhoto = url; sheetSkinScanning(); });
      return;
    }
    readPhotos(files, urls => {
      state.addPhotos = urls;
      state.addPhoto = urls[0] || null;
      beginCutout();
    });
  });

  $('#wSearch').addEventListener('input', renderWardrobe);

  /* ---------------- 城市搜索 / 生日算年龄 ---------------- */
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === 'cityQ') paintCity(t.value);
    if (t.id === 'pfBirth'){
      const el = $('#pfAgeVal');
      const a = ageFrom(t.value);
      if (el) el.textContent = a ? `${a} 岁` : '—';
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const t = e.target;
    if (!t || t.id !== 'chatInput') return;
    e.preventDefault();
    chatSay(t.value); t.value = '';
  });

  /* ---------------- 头像上传（只在本机裁剪，不上传） ---------------- */
  document.addEventListener('change', e => {
    const inp = e.target.closest && e.target.closest('#avaFile');
    if (!inp || !inp.files || !inp.files[0]) return;
    const f = inp.files[0];
    if (!/^image\//.test(f.type)){ toast('选一张图片'); return; }
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.onload = () => {
      const S = 320;
      const c = document.createElement('canvas'); c.width = S; c.height = S;
      const g = c.getContext('2d');
      const side = Math.min(img.width, img.height);
      g.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, S, S);
      let data = '';
      try { data = c.toDataURL('image/jpeg', 0.82); } catch(err){}
      URL.revokeObjectURL(url);
      if (!data){ toast('这张图读不出来，换一张'); return; }
      state.profile.photo = data;
      try { localStorage.setItem('jx_avatar_photo', data); }
      catch(err){ toast('照片存不下，换张小一点的'); }
      renderAvatar(); renderMe();
      toast('头像已换成你的照片 · 只在这台手机');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('这张图读不出来，换一张'); };
    img.src = url;
  });

  /* ---------------- boot ---------------- */
  { const sb = $('#slots'); if (sb) sb.innerHTML = Array.from({length:10}, () => `<div class="slot">＋</div>`).join(''); }
  try {
    const savedCity = localStorage.getItem('jx_city');
    if (savedCity) state.profile.city = savedCity;
    const savedBirth = localStorage.getItem('jx_birth');
    if (savedBirth){ state.profile.birth = savedBirth; state.profile.age = ageFrom(savedBirth) || state.profile.age; }
    const savedSkin = localStorage.getItem('jx_skin');
    applySkin(savedSkin || state.skin, true);
    const savedPhoto = localStorage.getItem('jx_avatar_photo');
    if (savedPhoto) state.profile.photo = savedPhoto;
    const savedAva = JSON.parse(localStorage.getItem('jx_avatar') || 'null');
    if (savedAva && savedAva.id && AVATARS.some(a => a.id === savedAva.id)){ state.profile.avatar = savedAva.id; }
    const savedName = (localStorage.getItem('jx_wardrobe_name') || '').trim();
    if (savedName) state.wardrobeName = savedName.slice(0, 12);
    const mm = JSON.parse(localStorage.getItem('jx_mymoods') || '[]');
    try { state.wears = JSON.parse(localStorage.getItem('jx_wears') || '[]') || []; } catch(e){ state.wears = []; }
    if (Array.isArray(mm)) state.myMoods = mm.filter(x => typeof x === 'string').slice(-6);
    if (localStorage.getItem('jx_bar') === '1'){ const b = $('#betabar'); if (b) b.style.display = 'none'; }
  } catch(err){}

  /* ============================================================
     v3 · 族群、初见测试、宠物家园、试衣间
     台词全写死、数据全本机；不联网、不排名、不评价长相身材
     ============================================================ */
  const V3_RACE_KEY = 'jx_race';
  const V3_NICK_KEY = 'jx_nick';

  const RACES = {
    shen: {id:'shen', n:'神族', glyph:'✦', sub:'先看见结论的人', color:'#7B3B33',
      good:'决断快。给你一套，你就敢穿出去，不在镜子前来回换。',
      bad:'嫌琐碎。逐件统计、逐条明细，看两眼就烦。',
      talent:'定',
      talentLine:'说完「今天穿什么」，卡片上多一颗「就这样」——一键记下，不用再走三十秒的表。',
      voice:['不必挑了。这一套就是今天。','我先给结论，你再看要不要换。']},
    ren: {id:'ren', n:'人族', glyph:'◍', sub:'靠积累过日子', color:'#6F6859',
      good:'耐得住。一天一次的小事，你能做很久。',
      bad:'容易囤。柜子塞满了，才想起还有出口。',
      talent:'积',
      talentLine:'照顾它一次，亲近多算一倍（+8）——你给的时间，都留在它身上。',
      voice:['慢慢来。柜子会记住你穿过什么。','今天记一笔，明天就少想一次。']},
    yao: {id:'yao', n:'妖族', glyph:'❖', sub:'别人柜里没有的，你有', color:'#8A5A3B',
      good:'眼毒。压箱底那件，你一眼就能翻出来。',
      bad:'热度短。一阵不来，什么都凉了。',
      talent:'翻',
      talentLine:'搭配先翻最久没穿的那件——你柜子里的冷门货，先见天日。',
      voice:['压箱底那件，今天该见光了。','别总穿那三件，柜子会哭。']},
    jing:{id:'jing', n:'精灵族', glyph:'✧', sub:'颜色先于形状', color:'#5F6B5A',
      good:'配色。三色以内，你看着就舒服。',
      bad:'挑剔。少于十二件，你会觉得配不出来。',
      talent:'色',
      talentLine:'每套多一句色数：这身几种颜色、为什么不是三色。',
      voice:['米和墨黑，两色就够。','颜色少一点，眼睛省力。']}
  };
  const RACE_ORDER = ['shen','ren','yao','jing'];

  function v3RaceId(){ try { return localStorage.getItem(V3_RACE_KEY) || ''; } catch(e){ return ''; } }
  function v3Race(){ return RACES[v3RaceId()] || null; }
  function v3Nick(){
    let n = '';
    try { n = (localStorage.getItem(V3_NICK_KEY) || '').trim(); } catch(e){}
    return n || '你';
  }
  const PET_KINDS = {
    cat:{n:'狸奴', d:'猫。安静的，会等在门口的那种。'},
    fox:{n:'阿灼', d:'狐。眼睛亮，尾巴大，坐不住。'},
    rabbit:{n:'白团', d:'兔。耳朵长，喜欢靠着人。'}
  };
  function v3PetName(){
    const p = petState();
    return String(p.name || '').trim() || (PET_KINDS[p.kind] || PET_KINDS.cat).n;
  }
  function v3PetDead(){ return !!petState().died; }

  /* ---------------- 初见测试：十一问 ---------------- */
  const V3_TEST = [
    {k:'nick'},
    {k:'a', q:'出门前十分钟，你通常在做什么？', opts:[['挑衣服，一件件比','jing'],['照镜子，看哪里不对','shen'],['找钥匙，衣服早穿好了','ren'],['发呆，等一个念头','yao']]},
    {k:'b', q:'柜子里最舍不得的那件，是因为？', opts:[['料子好，摸一下就懂','jing'],['有故事，舍不得扔','yao'],['穿上就合适，不用想','ren'],['还没穿过，一直等机会','shen']]},
    {k:'c', q:'朋友形容你，最像哪一句？', opts:[['想到就做','shen'],['慢慢来，但一直在','ren'],['总有怪主意','yao'],['看得很细','jing']]},
    {k:'d', q:'走进一家店，你最先看什么？', opts:[['版型，肩线在哪','shen'],['颜色，对不对眼','jing'],['价签，值不值','ren'],['是谁做的','yao']]},
    {k:'e', q:'一件衣服穿旧了，你通常？', opts:[['继续穿，越旧越顺','ren'],['拿去改一下','jing'],['送人，让它接着活','shen'],['留着，不穿也不扔','yao']]},
    {k:'f', q:'你更怕哪一种？', opts:[['穿错场合','shen'],['太普通，没人记得','yao'],['撞衫','jing'],['身上不舒服','ren']]},
    {k:'g', q:'有人问「今天穿什么」，你的第一反应？', opts:[['直接给结论','shen'],['再看一眼柜子','ren'],['翻出压箱底那件','yao'],['先想颜色','jing']]},
    {k:'h', q:'你喜欢的房间，是哪种？', opts:[['空的，只放必要的','shen'],['满的，处处有东西','yao'],['乱中有序','ren'],['只留一束光','jing']]},
    {k:'i', q:'如果衣服会说话，它会说你什么？', opts:[['拿不定主意','ren'],['很稳，靠着得住','shen'],['很野，说走就走','yao'],['很挑，一眼看穿','jing']]},
    {k:'j', q:'最后：你希望这只小东西像你哪一点？', opts:[['果断','shen'],['能扛','ren'],['机灵','yao'],['细致','jing']]}
  ];
  function v3State(){
    if (!state.v3) state.v3 = {qi:0, ans:{}, tally:{shen:0,ren:0,yao:0,jing:0}};
    return state.v3;
  }
  function renderTest(){
    const box = $('#testBody'); if (!box) return;
    const t = v3State();
    const n = V3_TEST.length;
    const step = $('#testStep'), bar = $('#testBar');
    if (step) step.textContent = `${String(t.qi + 1).padStart(2,'0')} / ${n} · 没有对错`;
    if (bar) bar.style.width = Math.round((t.qi / n) * 100) + '%';
    const q = V3_TEST[t.qi];
    const pet = petFigure('sit','sm');
    if (q.k === 'nick'){
      box.innerHTML = `
        <div class="testpet">${pet}</div>
        <h1 class="tqh">先说说，<br>我该怎么叫你。</h1>
        <p class="sub">写在下面就行。之后在「我」里随时能改。</p>
        <input class="tinput" id="testNick" maxlength="8" placeholder="比如：小雪" value="${v3Nick()==='你'?'':v3Nick()}">
        <div class="bottomdock" style="margin-top:20px">
          <button class="btn btn-primary" data-act="v3Nick">往下走</button>
        </div>
        <p class="vprivacy">这些题只在这台手机上算，算完就只留一个结果：你属于哪一族。答案不上传。</p>`;
      setTimeout(() => { const el = $('#testNick'); if (el) el.focus(); }, 260);
      return;
    }
    box.innerHTML = `
      <div class="testpet">${pet}</div>
      <h1 class="tqh">${q.q}</h1>
      <p class="sub">挑最像你的那一个。没有更好的答案。</p>
      <div class="topts">
        ${q.opts.map((o, i) => `<button class="topt" data-act="v3Ans" data-k="${q.k}" data-r="${o[1]}"><b>${String.fromCharCode(65+i)}</b><span>${o[0]}</span></button>`).join('')}
      </div>
      <button class="btn-text" style="margin:18px auto 0" data-act="v3Back">上一题</button>`;
  }
  function v3Answer(k, r){
    const t = v3State();
    t.ans[k] = r;
    t.tally[r] = (t.tally[r] || 0) + 1;
    if (t.qi < V3_TEST.length - 1){ t.qi++; renderTest(); }
    else v3Commit();
  }
  function v3Commit(){
    const t = v3State();
    let best = RACE_ORDER[0], bv = -1;
    RACE_ORDER.forEach(id => { const v = t.tally[id] || 0; if (v > bv){ bv = v; best = id; } });
    const top = RACE_ORDER.filter(id => (t.tally[id] || 0) === bv);
    if (top.length > 1){
      const last = t.ans.j || t.ans.i || '';
      if (top.includes(last)) best = last;
    }
    try {
      localStorage.setItem(V3_RACE_KEY, best);
      localStorage.setItem('jx_race_at', String(Date.now()));
      localStorage.setItem('jx_in', '1');
      localStorage.setItem('jx_tour', '1');
    } catch(e){}
    state.v3 = null;
    state.chat = [];
    show('race');
  }

  /* ---------------- 族群卡 ---------------- */
  function renderRace(){
    const box = $('#raceBody'); if (!box) return;
    const r = v3Race() || RACES.ren;
    const p = petState();
    const first = !p.kind && !p.drawn;
    box.innerHTML = `
      <div class="eyebrow">${first ? '算完了' : '你的族群'}</div>
      <div class="racecard" style="--rc:${r.color}">
        <div class="rglyph">${r.glyph}</div>
        <h1 class="racen">${r.n}</h1>
        <p class="racesub">${r.sub}</p>
      </div>
      <div class="racepair">
        <div class="rp"><i>你天生会</i><p>${r.good}</p></div>
        <div class="rp bad"><i>你不擅长</i><p>${r.bad}</p></div>
      </div>
      <div class="talent">
        <span class="tg">天赋 · ${r.talent}</span>
        <p>${r.talentLine}</p>
      </div>
      <p class="sub" style="margin-top:18px">这一族不会变。除非你把这十一题重做一遍——那才算重新投一次。</p>
      <div class="bottomdock">
        ${first ? `<button class="btn btn-primary" data-go="petpick">领一只小东西</button>`
                : `<button class="btn btn-primary" data-go="home">回今天</button>
                   <button class="btn btn-text" style="margin:14px auto 0;display:block" data-act="v3Retest">重做一遍测试</button>`}
      </div>`;
  }
  function raceSheet(){
    const r = v3Race();
    if (!r){ show('test'); return; }
    openSheet(`
      <div class="eyebrow">我的族群</div>
      <div class="racecard flat" style="--rc:${r.color}">
        <div class="rglyph">${r.glyph}</div>
        <h2 class="racen" style="font-size:30px">${r.n}</h2>
        <p class="racesub">${r.sub}</p>
      </div>
      <div class="racepair">
        <div class="rp"><i>你天生会</i><p>${r.good}</p></div>
        <div class="rp bad"><i>你不擅长</i><p>${r.bad}</p></div>
      </div>
      <div class="talent"><span class="tg">天赋 · ${r.talent}</span><p>${r.talentLine}</p></div>
      <p class="vprivacy">族群只用来看你怎么想事，不用来给你打分。它不会因为一件衣服合不合适而改变。</p>
      <button class="btn btn-text" style="margin:6px auto 0;display:block" data-act="v3Retest">重做一遍测试</button>`);
  }

  /* ---------------- 选一只 ---------------- */
  function renderPetPick(){
    const box = $('#petpickBody'); if (!box) return;
    const p = petState();
    const cur = state.v3pick || p.kind || '';
    box.innerHTML = `
      <div class="eyebrow">选一只</div>
      <h1 class="tqh">让它住在<br>你的手机里</h1>
      <p class="sub">三只是我画好的；也可以自己画一只。它会替你说话、替你记事，久了会饿，会等你。</p>
      <div class="pickgrid">
        ${Object.keys(PET_KINDS).map(k => `
          <button class="pickc ${cur===k?'on':''}" data-act="v3Kind" data-kind="${k}">
            ${petFigure('sit','pick',{kind:k})}
            <b>${PET_KINDS[k].n}</b>
            <span>${PET_KINDS[k].d}</span>
          </button>`).join('')}
      </div>
      <button class="pickdraw ${cur==='drawn'?'on':''}" data-act="v3DrawOpen">自己画一只<em>手指在纸上画，画成什么样就什么样</em></button>
      <div id="padWrap"></div>
      ${cur && cur !== 'drawn' ? `
        <div class="field" style="margin-top:20px">
          <label>给它起个名字</label>
          <input class="tinput" id="petNameIn" maxlength="6" placeholder="${PET_KINDS[cur].n}" value="${(p.name||PET_KINDS[cur].n)}">
        </div>
        <div class="bottomdock"><button class="btn btn-primary" data-act="v3Adopt">领它回家</button></div>`
      : `<p class="vprivacy">选好之后，它会一直在首页右下角。喂它、梳毛、陪它坐，一天一次就够。</p>`}
    `;
  }
  function petDrawPad(){
    const wrap = $('#padWrap'); if (!wrap) return;
    wrap.innerHTML = `
      <div class="drawpad">
        <canvas id="padC" width="640" height="640" aria-label="画一只"></canvas>
        <div class="drawtools">
          <button data-act="v3PadUndo">撤销</button>
          <button data-act="v3PadClear">清空</button>
          <span>画完点右边</span>
          <button class="dprimary" data-act="v3PadDone">就这样</button>
        </div>
      </div>
      <p class="vprivacy">画得不像也没关系，它是你的。</p>`;
    const cv = $('#padC');
    const ctx = cv.getContext('2d');
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1B1A17'; ctx.lineWidth = 7;
    state.v3pad = {snaps: []};
    let drawing = false;
    const pos = e => {
      const r = cv.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return {x:(t.clientX - r.left) * cv.width / r.width, y:(t.clientY - r.top) * cv.height / r.height};
    };
    const down = e => { e.preventDefault(); drawing = true; state.v3pad.snaps.push(ctx.getImageData(0,0,cv.width,cv.height)); if (state.v3pad.snaps.length > 12) state.v3pad.snaps.shift(); const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x+0.1, p.y+0.1); ctx.stroke(); };
    const move = e => { if (!drawing) return; e.preventDefault(); const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const up = () => { drawing = false; };
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up, {once:false});
    cv._jxpos = {down, move, up};
  }
  function v3PadUndo(){
    const cv = $('#padC'); if (!cv || !state.v3pad) return;
    const snap = state.v3pad.snaps.pop();
    if (snap) cv.getContext('2d').putImageData(snap, 0, 0);
  }
  function v3PadClear(){
    const cv = $('#padC'); if (!cv) return;
    cv.getContext('2d').clearRect(0,0,cv.width,cv.height);
    if (state.v3pad) state.v3pad.snaps = [];
  }
  function v3PadDone(){
    const cv = $('#padC'); if (!cv) return;
    /* 空画布别让人领一只空气回家 */
    const d = cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
    let ink = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 8){ ink++; if (ink > 60) break; }
    if (ink <= 60){ toast('还是空的，先画两笔'); return; }
    state.v3pick = 'drawn';
    state.v3drawn = cv.toDataURL('image/png');
    const box = $('#petpickBody');
    if (box){
      box.querySelector('.pickdraw').classList.add('on');
      const wrap = $('#padWrap');
      if (wrap) wrap.innerHTML = `
        <div class="drawnprev"><img src="${state.v3drawn}" alt="你画的那只"></div>
        <div class="field" style="margin-top:16px">
          <label>给它起个名字</label>
          <input class="tinput" id="petNameIn" maxlength="6" placeholder="小名" value="${(petState().name||'').slice(0,6)}">
        </div>
        <div class="bottomdock"><button class="btn btn-primary" data-act="v3Adopt">领它回家</button></div>`;
    }
    $$('.pickc').forEach(b => b.classList.remove('on'));
  }
  function v3Adopt(){
    const kind = state.v3pick || petState().kind || 'cat';
    const nameEl = $('#petNameIn');
    const nm = (nameEl ? nameEl.value : '').trim().slice(0, 6);
    const p = petState();
    p.kind = kind === 'drawn' ? 'drawn' : kind;
    if (kind === 'drawn' && state.v3drawn) p.drawn = state.v3drawn;
    p.name = nm || (PET_KINDS[kind] || PET_KINDS.cat).n;
    if (!p.born) p.born = Date.now();
    if (!p.fed) p.fed = dayIdx(Date.now());
    p.died = false;
    savePet(p);
    state.v3pick = null; state.v3drawn = null;
    state.chat = [];
    toast(`${p.name} 认下你了`);
    show('home');
  }

  /* ---------------- 宠物家园 ---------------- */
  const PET_PROPS = [
    {id:'bowl', n:'陶碗', need:0,  x:6,  y:96,  d:'先有一只碗，吃饭才算件正事。'},
    {id:'lamp', n:'小灯', need:12, x:86, y:44,  d:'天黑了会亮，照着一小块地方。'},
    {id:'mat',  n:'草垫', need:24, x:78, y:98,  d:'它睡在垫子上，不睡地板。'},
    {id:'pot',  n:'窗边草', need:36, x:4, y:52, d:'一盆不问事的绿。'}
  ];
  function petProps(){
    const p = petState();
    return Array.isArray(p.props) ? p.props : [];
  }
  function v3ToggleProp(id){
    const p = petState();
    const pr = PET_PROPS.find(x => x.id === id); if (!pr) return;
    if (petAff() < pr.need){ toast(`亲近到 ${pr.need} 就解锁了`); return; }
    const list = petProps().slice();
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    p.props = list; savePet(p);
    renderPetPage();
    toast(i >= 0 ? `收起了${pr.n}` : `摆上了${pr.n}`);
  }
  function petPropsSvg(){
    const on = petProps();
    const g = (on.includes('mat') ? `<rect x="24" y="103" width="74" height="13" rx="6.5"/>` : '')
      + (on.includes('bowl') ? `<path d="M91 104h15l-3.4 8.4H94.4z"/><path d="M93 104c4.5-3.4 8.4-3.4 11.5 0"/>` : '')
      + (on.includes('lamp') ? `<path d="M18 44v9M14.5 53h7l-1.6 7h-3.8z"/><path d="M18 35.5v3"/>` : '')
      + (on.includes('pot') ? `<path d="M99 96h11l-2.2 8h-6.6z"/><path d="M104.5 96v-7"/><path d="M104.5 89c-4-1-6-3-6-6 3 0 5 2 6 6M104.5 89c4-1 6-3 6-6-3 0-5 2-6 6"/>` : '');
    if (!g) return '';
    return `<svg class="propsvg" viewBox="0 0 120 120" fill="none" stroke="var(--ink3)" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g}</svg>`;
  }
  /* 死：饿了太久。不推送、不催，只在你回来的时候告诉你 */
  function v3PetCheck(){
    const p = petState();
    if (p.died) return true;
    if (!p.born) return false;
    const fed = p.fed || dayIdx(p.born);
    const days = dayIdx(Date.now()) - fed;
    if (days >= 12){
      p.died = true; p.deadAt = Date.now();
      savePet(p);
      return true;
    }
    return false;
  }
  function renderPetPage(){
    const box = $('#pethomeBody'); if (!box) return;
    const p = petState();
    const dead = v3PetCheck();
    const h = petHunger(), t = petTier(), aff = petAff();
    const r = v3Race();
    const nm = v3PetName();
    if (!p.born && !p.kind){
      box.innerHTML = `<div class="eyebrow">宠物家园</div><h1 class="tqh">还没有<br>住进来</h1>
        <p class="sub">先去选一只，或者自己画一只。</p>
        <div class="bottomdock"><button class="btn btn-primary" data-go="petpick">去选一只</button></div>`;
      return;
    }
    if (dead){
      const days = Math.max(0, dayIdx(p.deadAt || Date.now()) - (p.fed || dayIdx(p.born)));
      const keep = petProps();
      box.innerHTML = `
        <div class="eyebrow">宠物家园</div>
        <div class="gonebox">
          <div class="gonefig">${petFigure('sleep','sm')}</div>
          <h1 class="tqh">${nm} 走了</h1>
          <p class="sub">它等了你 ${Math.max(12, days)} 天。碗是空的，垫子还在。</p>
          <p class="goneword">它没做错什么，你也没有。<br>只是日子隔得太久了。</p>
        </div>
        <div class="keeprow">
          <i>留下的东西</i>
          <p>${keep.length ? keep.map(id => (PET_PROPS.find(x => x.id === id) || {}).n).filter(Boolean).join(' · ') : '垫子和碗，还在柜子里'}</p>
        </div>
        <div class="bottomdock">
          <button class="btn btn-primary" data-act="v3AdoptAgain">再领一只</button>
          <button class="btn btn-text" style="margin:14px auto 0;display:block" data-go="me">先不领了</button>
        </div>
        <p class="vprivacy">再领一只，之前买的摆设都留着。它不会记得上一只，你会。</p>`;
      return;
    }
    const propsLeft = PET_PROPS.filter(x => aff < x.need).length;
    box.innerHTML = `
      <div class="eyebrow">宠物家园</div>
      <div class="petstage">
        ${petPropsSvg()}
        ${petFigure(h.mood === 'hungry' ? 'hungry' : 'sit','hero',{badge:true})}
      </div>
      <div class="pethead">
        <h1 class="tqh" style="margin:0">${nm}</h1>
        <div class="pettags">
          ${r ? `<span class="ptag" data-act="v3RaceCard">${r.glyph} ${r.n}</span>` : ''}
          <span class="ptag">${t.n}</span>
          ${h.mood === 'hungry' ? `<span class="ptag hot">${h.hint || '它饿了'}</span>` : ''}
        </div>
      </div>
      <p class="sub">${h.line}</p>
      <div class="petnums">
        <span><i>亲近</i><b>${aff}</b></span>
        <span><i>陪你</i><b>${petDays()} 天</b></span>
        <span><i>你记的</i><b>${t.sets} 套</b></span>
        ${t.next ? `<span><i>再到「${t.next.n}」</i><b>差 ${Math.max(0, t.next.need - t.score)}</b></span>` : `<span><i>下一级</i><b>没有了</b></span>`}
      </div>
      <div class="petbtns">
        <button data-act="petFeed">喂一条小鱼干</button>
        <button data-act="petComb">梳一次毛</button>
        <button data-act="petSat">陪它坐一会</button>
      </div>
      <p class="petsaid" id="petsaid"></p>

      <div class="label" style="margin-top:22px">给它的家当 · 亲近了才有</div>
      <div class="propgrid">
        ${PET_PROPS.map(x => {
          const open = aff >= x.need, on = petProps().includes(x.id);
          return `<button class="propc ${open?'':'locked'} ${on?'on':''}" data-act="v3Prop" data-id="${x.id}">
            <b>${x.n}</b><span>${open ? (on ? '已摆上' : '摆上') : `亲近 ${x.need}`}</span>
          </button>`;
        }).join('')}
      </div>
      <p class="sub" style="font-size:11.5px;color:var(--ink3)">还差 ${propsLeft} 件没解锁。摆不摆都随你，它不在意。</p>

      <button class="btn btn-ghost" style="margin-top:20px;width:100%" data-act="v3PetShare">用它的今天，做一张分享卡</button>
      <p class="sub" style="margin-top:16px;font-size:11.5px;color:var(--ink3)">${Math.max(0, dayIdx(Date.now()) - (p.fed || dayIdx(p.born)))} 天没喂了 · 连续 ${Math.max(1, dayIdx(Date.now()) - dayIdx(p.fed || p.born) + 1)} 天不来，它就撑不住</p>`;
  }
  function v3AdoptAgain(){
    const p = petState();
    const keep = petProps();
    p.died = false; p.deadAt = 0;
    p.born = Date.now(); p.fed = dayIdx(Date.now()); p.comb = 0; p.sat = 0; p.care = 0;
    p.props = keep; p.name = ''; p.kind = p.kind || 'cat'; p.drawn = p.drawn || '';
    savePet(p);
    toast('新的一只，还是你');
    show('petpick');
  }

  /* ---------------- 宠物 OOTD 分享卡 ---------------- */
  function petSvgPlain(tier, mood, kind){
    const inner = petInner(mood === 'sleep' ? 'sleep' : 'sit', tier, kind)
      .replace(/var\(--pet-fill,#F4F1E9\)/g, '#F4F1E9')
      .replace(/var\(--paper2,#EFEAE0\)/g, '#EFEAE0')
      .replace(/var\(--line2,#D8D2C4\)/g, '#D8D2C4')
      .replace(/currentColor/g, '#1B1A17');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none" stroke="#1B1A17" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  }
  async function buildPetCard(){
    const p = petState();
    const look = LOOKS[state.look] || LOOKS[0];
    const pieces = (look.pieces || []).map(find).filter(Boolean).slice(0, 4);
    const cv = document.createElement('canvas');
    cv.width = 1080; cv.height = 1440;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#F4F1E9'; ctx.fillRect(0, 0, 1080, 1440);
    ctx.fillStyle = 'rgba(123,59,51,.12)'; ctx.fillRect(0, 0, 1080, 8);

    const nm = v3PetName(), r = v3Race(), t = petTier();
    const d = new Date();
    ctx.fillStyle = '#565248';
    ctx.font = '22px "PingFang SC","Noto Sans CJK SC",sans-serif';
    ctx.fillText(`${nm}的今天`, 64, 84);
    ctx.textAlign = 'right';
    ctx.fillText(`${d.getMonth()+1}.${String(d.getDate()).padStart(2,'0')} · 第 ${petDays()} 天`, 1016, 84);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#1B1A17';
    ctx.font = '600 54px "Songti SC","Noto Serif CJK SC",serif';
    const lines = wrapCanvasText(ctx, r ? `${r.n}的${nm}，${t.n}。` : `${nm}，${t.n}。`, 940);
    lines.forEach((ln, i) => ctx.fillText(ln, 64, 172 + i * 66));

    /* 宠物本体 */
    const petImg = p.drawn ? await loadImage(p.drawn).catch(() => null)
      : await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(petSvgPlain(t.i, 'sit', p.kind))).catch(() => null);
    if (petImg){
      const maxW = 520, maxH = 520;
      const sc = Math.min(maxW / petImg.width, maxH / petImg.height);
      const w = petImg.width * sc, h = petImg.height * sc;
      ctx.drawImage(petImg, 540 - w / 2, 300, w, h);
    }

    /* 今日套装：四格，衣橱里的那几件 */
    const imgs = await Promise.all(pieces.map(x => {
      const src = cssImageUrl(x.imgId || x.id);
      return src ? loadImage(src).catch(() => null) : null;
    }));
    const top = 900, cell = 232, gap = 16;
    const totalW = pieces.length * cell + Math.max(0, pieces.length - 1) * gap;
    let x0 = (1080 - totalW) / 2;
    pieces.forEach((it, i) => {
      const x = x0 + i * (cell + gap);
      ctx.save();
      ctx.fillStyle = '#FBF8F0';
      ctx.strokeStyle = '#DDD6C7'; ctx.lineWidth = 2;
      const r2 = 18;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, top, cell, cell, r2); else ctx.rect(x, top, cell, cell);
      ctx.fill(); ctx.stroke();
      const im = imgs[i];
      if (im){
        const sc = Math.min((cell-24) / im.width, (cell-24) / im.height);
        const w = im.width * sc, h = im.height * sc;
        ctx.drawImage(im, x + (cell - w)/2, top + (cell - h)/2, w, h);
      }
      ctx.fillStyle = '#6F6859';
      ctx.font = '20px "PingFang SC","Noto Sans CJK SC",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(it.short || it.n, x + cell/2, top + cell + 34);
      ctx.textAlign = 'left';
      ctx.restore();
    });

    ctx.fillStyle = '#6F6859';
    ctx.font = '22px "PingFang SC","Noto Sans CJK SC",sans-serif';
    const foot = `这一套没有一件是新的 · 全部来自我的衣橱`;
    ctx.fillText(foot, 64, 1300);
    ctx.fillStyle = '#1B1A17';
    ctx.font = '600 26px "Songti SC","Noto Serif CJK SC",serif';
    ctx.fillText('镜叙 · 穿得过来的那一天', 64, 1352);
    ctx.fillStyle = 'rgba(27,26,23,.14)';
    ctx.fillRect(64, 1378, 952, 1);
    return cv.toDataURL('image/png');
  }
  function petShareSheet(){
    openSheet(`
      <h2>${v3PetName()}的今天</h2>
      <p class="shsub">3:4 竖图，宠物 + 今天这一套。只出现这套的几件，不露衣橱别的东西。</p>
      <div id="petShareSlot" style="margin-top:14px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#F4F1E9;min-height:220px;display:flex;align-items:center;justify-content:center;color:var(--ink3);font-size:11px">正在生成…</div>
      <button class="btn btn-primary" style="margin-top:16px" data-act="v3PetShareSave" id="petShareSave" disabled>保存图片</button>
      <p class="vprivacy">发出去之前看一眼：里面只有今天这几件，没有你的身体，也没有你的脸。</p>`);
    buildPetCard().then(url => {
      state.petShare = url;
      const slot = $('#petShareSlot');
      if (slot){ slot.style.minHeight = '0'; slot.innerHTML = `<img src="${url}" style="width:100%;display:block" alt="宠物分享卡">`; }
      const b = $('#petShareSave'); if (b) b.disabled = false;
    }).catch(() => {
      const slot = $('#petShareSlot'); if (slot) slot.textContent = '生成失败，回上一页再试一次。';
    });
  }

  /* ---------------- 试衣间：三件里挑一件 ---------------- */
  const GAME_ROUNDS = [
    {scene:'去看一个展，周末下午', slot:['上装','连衣裙'], hint:'不必正式，但要像出过门。'},
    {scene:'和人谈事，一小时', slot:['下装'], hint:'坐下来要体面，站着要利落。'},
    {scene:'走很久的路，带一双鞋', slot:['鞋履'], hint:'脚不疼，人才有底气。'}
  ];
  function gameState(){
    if (!state.game) state.game = {step:0, picks:[], cands:null, done:false};
    return state.game;
  }
  function gamePool(step){
    const g = GAME_ROUNDS[step];
    /* 只在本题的品类里挑。品类不够三件就照实摆出来，不拿别的品类凑数。 */
    let list = ITEMS.filter(it => g.slot.includes(it.cat));
    if (!list.length) list = ITEMS.filter(it => g.slot.includes(it.cat) || it.slot === 'top');
    list = list.slice().sort((a, b) => (a.worn || 0) - (b.worn || 0));
    /* 三件里至少有一件是常穿的，不然像在故意为难人 */
    const common = list.filter(it => (it.worn || 0) > 6).sort((a, b) => (b.worn || 0) - (a.worn || 0));
    const out = [];
    if (common.length && list.length > 2) out.push(common[0]);
    list.forEach(it => { if (out.length < 3 && !out.includes(it)) out.push(it); });
    return out.slice(0, 3);
  }
  function renderGame(){
    const box = $('#gameBody'); if (!box) return;
    const g = gameState();
    if (!ITEMS.length){
      box.innerHTML = `<div class="eyebrow">试衣间</div><h1 class="tqh">柜子是空的</h1>
        <p class="sub">先去衣橱放两三件，再来玩。</p>
        <div class="bottomdock"><button class="btn btn-primary" data-go="wardrobe">去衣橱</button></div>`;
      return;
    }
    if (g.done){ renderGameResult(box, g); return; }
    const rd = GAME_ROUNDS[g.step];
    const cands = g.cands || (g.cands = gamePool(g.step));
    box.innerHTML = `
      <div class="eyebrow">试衣间 · ${g.step + 1} / ${GAME_ROUNDS.length}</div>
      <div class="scenecard">
        <i>今天要去</i>
        <b>${rd.scene}</b>
        <span>${rd.hint}</span>
      </div>
      <h1 class="tqh" style="font-size:24px">${['','一件','两件','三件'][cands.length] || cands.length + ' 件'}里挑一件</h1>
      <div class="gamegrid">
        ${cands.map(it => `<button class="gamec" data-act="v3GamePick" data-id="${it.id}">
          ${tile(it)}
          <b>${it.short || it.n}</b>
          <span>穿过 ${it.worn || 0} 次 · ${it.color || ''}</span>
        </button>`).join('')}
      </div>
      ${g.picks.length ? `<div class="picked">已选：${g.picks.map(id => (find(id)||{}).short).filter(Boolean).join(' · ')}</div>` : ''}
      <p class="vprivacy">没有分数，也不排名。挑完给你一句实话：这身几种颜色、哪一件是为了省事。</p>`;
  }
  function v3GamePick(id){
    const g = gameState();
    g.picks.push(id); g.cands = null; g.step++;
    if (g.step >= GAME_ROUNDS.length) g.done = true;
    renderGame();
  }
  function renderGameResult(box, g){
    const pieces = g.picks.map(find).filter(Boolean);
    const colors = Array.from(new Set(pieces.map(p => p.color).filter(Boolean)));
    const n = colors.length;
    const colorLine = n <= 2 ? `只有 ${n} 种颜色，眼睛不用忙。` : `${n} 种颜色，有点热闹——不一定是坏事，看你敢不敢。`;
    const old = pieces.filter(p => (p.worn || 0) <= 6).length;
    const oldLine = old ? `有 ${old} 件是压箱底的，今天总算见了光。` : '全是常穿的，稳妥，没有惊喜。';
    box.innerHTML = `
      <div class="eyebrow">试衣间 · 挑完了</div>
      <div class="reslook">${pieces.map(p => tile(p)).join('')}</div>
      <h1 class="tqh" style="font-size:26px">${statement({pieces:g.picks})}</h1>
      <p class="sub">${colorLine}${oldLine}</p>
      <div class="resrow">
        ${pieces.map(p => `<span>${p.short || p.n}</span>`).join('')}
      </div>
      <div class="bottomdock">
        <button class="btn btn-primary" data-act="v3GameAgain">再来一局</button>
        <button class="btn btn-text" style="margin:14px auto 0;display:block" data-act="v3GameWear">就穿这一身</button>
      </div>
      <p class="vprivacy">这只是玩。真正的搭配还是回「今天」，它会按天气和场合给你一套。</p>`;
  }
  function v3GameAgain(){
    state.game = {step:0, picks:[], cands:null, done:false};
    renderGame();
    toast('换一个下午，再来');
  }
  function v3GameWear(){
    const g = gameState();
    const now = new Date();
    state.wears.push({d:(now.getMonth()+1) + '.' + String(now.getDate()).padStart(2,'0'), pieces:g.picks.slice(), feel:'刚刚好', t:Date.now()});
    try { localStorage.setItem('jx_wears', JSON.stringify(state.wears.slice(-400))); } catch(e){}
    toast('记下了：今天这身');
    show('home');
  }

  /* ---------------- 入口接线 ---------------- */
  function v3Bootstrap(){
    const r = v3RaceId();
    const p = petState();
    let cover = false;
    try { cover = localStorage.getItem('jx_cover') === '1'; } catch(e){}
    if (!r) return cover ? 'test' : 'welcome';
    if (!p.kind && !p.drawn) return 'petpick';
    return '';
  }
  /* 种族的小动作：接到搭配引擎上 */
  function v3TuneLook(idx){
    if (v3RaceId() !== 'yao') return idx;
    let best = idx, bw = Infinity;
    LOOKS.forEach((lk, i) => {
      if (!lk.pieces || !lk.pieces.length) return;
      const w = lk.pieces.reduce((s, id) => s + ((find(id) || {}).worn || 0), 0);
      if (w < bw){ bw = w; best = i; }
    });
    return best;
  }
  function v3ColorLine(){
    if (v3RaceId() !== 'jing') return '';
    const look = LOOKS[state.look] || LOOKS[0];
    const cols = Array.from(new Set((look.pieces || []).map(id => (find(id) || {}).color).filter(Boolean)));
    if (!cols.length) return '';
    return ` 这身 ${cols.length} 种颜色：${cols.join('、')}。${cols.length <= 2 ? '两色以内，最省心。' : '再多一种就乱了。'}`;
  }
  function v3AffStep(){ return v3RaceId() === 'ren' ? 2 : 1; }

  paintPets();
  renderAtlas();
  renderHome();
  renderWardrobe();
  renderMutual();
  renderMe();
  let seenIn = false;
  try { seenIn = localStorage.getItem('jx_in') === '1' && !isGuest(); } catch(e){}
  const boot = v3Bootstrap();
  show(boot || (seenIn ? 'home' : 'welcome'));
})();
