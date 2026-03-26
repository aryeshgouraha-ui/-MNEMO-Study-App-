// ============================================================
//  MNEMO — frontend/app.js
//  All React UI components in one file.
//  Loaded via Babel standalone (type="text/babel" in index.html)
//  Calls backend modules: TopicManager, ReviewEngine,
//                         ForgettingCurve, StorageService
// ============================================================

const { useState, useEffect, useRef, useCallback } = React;

// ─────────────────────────────────────────────────────────────
//  SUBJECT CONFIG — colours per subject for the Neural Map trees
// ─────────────────────────────────────────────────────────────
const SUBJECT_COLORS = {
  'Computer Science': '#00f0ff',
  'Biology':          '#00e676',
  'History':          '#ffd740',
  'Mathematics':      '#ff79c6',
  'Physics':          '#a29bfe',
  'Chemistry':        '#fd79a8',
  'Literature':       '#fdcb6e',
  'Economics':        '#55efc4',
  'General':          '#8899aa',
};
const subjectColor = (s) => SUBJECT_COLORS[s] || '#8899aa';

const SUBJECTS = [
  'Computer Science','Biology','History','Mathematics',
  'Physics','Chemistry','Literature','Economics',
];

// ─────────────────────────────────────────────────────────────
//  RETENTION RING COMPONENT
//  SVG circular progress ring
// ─────────────────────────────────────────────────────────────
function RetentionRing({ percentage, size = 72 }) {
  const r      = (size / 2) - 6;
  const circ   = 2 * Math.PI * r;
  const pct    = Math.max(0, Math.min(100, percentage || 0));
  const offset = circ - (pct / 100) * circ;
  const color  = ForgettingCurve.getRetentionColor(pct);
  return (
    <svg width={size} height={size} style={{transform:'rotate(-90deg)',flexShrink:0}}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#0d2847" strokeWidth={5}/>
      <circle cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={5}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{transition:'stroke-dashoffset 0.7s ease, stroke 0.7s ease',
                filter:`drop-shadow(0 0 4px ${color})`}}
      />
      <text x={size/2} y={size/2+5} textAnchor="middle"
        fill={color} fontSize={size<50?10:13}
        fontFamily="monospace" fontWeight="bold"
        style={{transform:`rotate(90deg)`,transformOrigin:`${size/2}px ${size/2}px`}}>
        {Math.round(pct)}%
      </text>
    </svg>
  );
}

// ─────────────────────────────────────────────────────────────
//  DS LABEL CHIP  — purple pill showing which DS is used
// ─────────────────────────────────────────────────────────────
function DSLabel({ name }) {
  return (
    <span style={{
      background:'#4a3fa0', color:'#c8b8ff',
      padding:'3px 11px', borderRadius:20,
      fontSize:11, fontFamily:'monospace',
      border:'1px solid #6c5ce7', letterSpacing:1,
      userSelect:'none', whiteSpace:'nowrap',
    }}>{name}</span>
  );
}

// ─────────────────────────────────────────────────────────────
//  KEBAB (THREE-DOT) MENU  — Review / Delete per-topic actions
// ─────────────────────────────────────────────────────────────
function KebabMenu({ onReview, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  return (
    <div ref={ref} style={{position:'relative',flexShrink:0}}>
      <button onClick={e=>{e.stopPropagation();setOpen(o=>!o);}}
        style={{background:'transparent',border:'none',color:'#8899aa',
          cursor:'pointer',fontSize:20,padding:'0 6px',lineHeight:1,
          borderRadius:4,transition:'color 0.15s'}}
        onMouseEnter={e=>e.target.style.color='#00f0ff'}
        onMouseLeave={e=>e.target.style.color='#8899aa'}>⋮</button>
      {open && (
        <div style={{position:'absolute',top:'110%',right:0,zIndex:400,
          background:'#0d1e38',border:'1px solid #0d2847',borderRadius:8,
          overflow:'hidden',minWidth:155,boxShadow:'0 8px 24px #000a',
          animation:'fadeIn 0.15s ease'}}>
          <button onClick={()=>{onReview();setOpen(false);}}
            style={{display:'block',width:'100%',background:'transparent',
              border:'none',borderBottom:'1px solid #0d2847',
              color:'#00e676',padding:'10px 16px',textAlign:'left',
              cursor:'pointer',fontFamily:'monospace',fontSize:12}}
            onMouseEnter={e=>e.currentTarget.style.background='#00e67618'}
            onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
            ✓ Mark Reviewed
          </button>
          <button onClick={()=>{onDelete();setOpen(false);}}
            style={{display:'block',width:'100%',background:'transparent',
              border:'none',color:'#ff5252',padding:'10px 16px',
              textAlign:'left',cursor:'pointer',fontFamily:'monospace',fontSize:12}}
            onMouseEnter={e=>e.currentTarget.style.background='#ff525218'}
            onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
            🗑 Delete Topic
          </button>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TOPIC CARD  — used in Brain Scan and queue rows
// ─────────────────────────────────────────────────────────────
function TopicCard({ topic, onReview, onDelete, compact = false }) {
  const [hov, setHov] = useState(false);
  const color = ForgettingCurve.getRetentionColor(topic.retention);
  const label = ForgettingCurve.getRetentionLabel(topic.retention);
  const hoursAgo = ForgettingCurve.getHoursSince(topic.lastReviewed);
  const priority = ForgettingCurve.calculatePriority(topic.retention, hoursAgo, topic.examDate);

  return (
    <div onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{background: hov ? '#0d1e38' : '#0a1628',
        border:`1px solid ${hov ? '#00c4cc44' : '#0d2847'}`,
        borderRadius:12, padding: compact ? '12px 16px' : 20,
        transition:'all 0.25s ease',
        boxShadow: hov ? '0 0 20px #00f0ff18' : 'none'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8}}>
        <div style={{flex:1}}>
          <div style={{color:'#e0e0e0',fontWeight:700,fontSize: compact?13:15,marginBottom:4}}>
            {topic.name}
          </div>
          <div style={{color:'#8899aa',fontSize:12,marginBottom:compact?4:8}}>
            {topic.subject}
          </div>
          {!compact && (
            <div style={{display:'flex',gap:6,flexWrap:'wrap'}}>
              <span style={{background:'#0d2847',color:'#8899aa',fontSize:10,
                padding:'2px 7px',borderRadius:4,fontFamily:'monospace'}}>
                S={topic.stability.toFixed(1)}h
              </span>
              <span style={{background:'#0d2847',color:'#8899aa',fontSize:10,
                padding:'2px 7px',borderRadius:4,fontFamily:'monospace'}}>
                t={hoursAgo.toFixed(1)}h ago
              </span>
              <span style={{background:'#0d2847',color:'#8899aa',fontSize:10,
                padding:'2px 7px',borderRadius:4,fontFamily:'monospace'}}>
                P={priority.toFixed(0)}
              </span>
            </div>
          )}
        </div>
        <RetentionRing percentage={topic.retention} size={compact ? 52 : 70}/>
        <KebabMenu onReview={onReview} onDelete={onDelete}/>
      </div>
      {/* Retention bar */}
      <div style={{marginTop:12,height:3,background:'#0d2847',borderRadius:2,overflow:'hidden'}}>
        <div style={{height:'100%',width:`${topic.retention}%`,
          background:`linear-gradient(90deg,${color}88,${color})`,
          borderRadius:2,transition:'width 0.7s ease',
          boxShadow:`0 0 6px ${color}88`}}/>
      </div>
      <div style={{display:'flex',justifyContent:'space-between',marginTop:6,alignItems:'center'}}>
        <span style={{color,fontSize:11,fontFamily:'monospace',fontWeight:700}}>{label}</span>
        {topic.examDate && (
          <span style={{color:'#8899aa',fontSize:10,fontFamily:'monospace'}}>
            📅 {topic.examDate}
          </span>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TAB 1: BRAIN SCAN
//  Shows all topics sorted by priority, live retention decay
// ─────────────────────────────────────────────────────────────
function BrainScan({ topics, onReview, onDelete }) {
  const sorted = [...topics].sort((a, b) => {
    const pa = ForgettingCurve.calculatePriority(
      a.retention, ForgettingCurve.getHoursSince(a.lastReviewed), a.examDate);
    const pb = ForgettingCurve.calculatePriority(
      b.retention, ForgettingCurve.getHoursSince(b.lastReviewed), b.examDate);
    return pb - pa;
  });

  return (
    <div>
      <div style={{display:'flex',gap:10,marginBottom:24,flexWrap:'wrap',alignItems:'center'}}>
        <DSLabel name="📊 EBBINGHAUS FORGETTING CURVE"/>
        <DSLabel name="📖 DICTIONARY"/>
        <DSLabel name="⚡ LIVE DECAY"/>
      </div>
      {sorted.length === 0 ? (
        <div style={{textAlign:'center',padding:60,color:'#8899aa',fontFamily:'monospace'}}>
          No topics yet. Go to 💉 Inject Topic to add one.
        </div>
      ) : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:16}}>
          {sorted.map(t => (
            <TopicCard key={t.id} topic={t}
              onReview={()=>onReview(t.id)}
              onDelete={()=>onDelete(t.id)}/>
          ))}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TAB 2: INJECT TOPIC  — form to add a new topic
// ─────────────────────────────────────────────────────────────
function InjectTopic({ onAdd }) {
  const [name,     setName]     = useState('');
  const [subject,  setSubject]  = useState(SUBJECTS[0]);
  const [examDate, setExamDate] = useState('');
  const [success,  setSuccess]  = useState(false);
  const [err,      setErr]      = useState('');

  const handleSubmit = () => {
    if (!name.trim()) { setErr('Topic name is required.'); return; }
    setErr('');
    onAdd(name.trim(), subject, examDate || null);
    setName(''); setExamDate('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  const iStyle = {
    background:'#050d1a', border:'1px solid #0d2847', borderRadius:8,
    color:'#e0e0e0', padding:'10px 14px', fontSize:14, width:'100%',
    outline:'none', fontFamily:"'Courier New',monospace", boxSizing:'border-box',
  };
  const lStyle = {
    color:'#8899aa', fontSize:12, marginBottom:6,
    display:'block', fontFamily:'monospace', letterSpacing:1,
  };

  return (
    <div style={{maxWidth:480}}>
      <div style={{marginBottom:28}}><DSLabel name="💉 TOPIC INJECTION — DICTIONARY DS"/></div>
      <div style={{background:'#0a1628',border:'1px solid #0d2847',borderRadius:16,padding:28}}>
        <div style={{marginBottom:20}}>
          <label style={lStyle}>TOPIC NAME</label>
          <input style={iStyle} value={name} onChange={e=>setName(e.target.value)}
            placeholder="e.g. Dijkstra's Algorithm"
            onKeyDown={e=>e.key==='Enter'&&handleSubmit()}/>
        </div>
        <div style={{marginBottom:20}}>
          <label style={lStyle}>SUBJECT</label>
          <select style={{...iStyle,cursor:'pointer'}}
            value={subject} onChange={e=>setSubject(e.target.value)}>
            {SUBJECTS.map(s=><option key={s} value={s} style={{background:'#050d1a'}}>{s}</option>)}
          </select>
        </div>
        <div style={{marginBottom:24}}>
          <label style={lStyle}>EXAM DATE (OPTIONAL)</label>
          <input type="date" style={{...iStyle,colorScheme:'dark'}}
            value={examDate} onChange={e=>setExamDate(e.target.value)}/>
        </div>
        {err && <div style={{background:'#ff525220',border:'1px solid #ff5252',borderRadius:8,
            padding:'10px 14px',color:'#ff5252',fontSize:13,marginBottom:16,fontFamily:'monospace'}}>
          ⚠ {err}</div>}
        {success && <div style={{background:'#00e67620',border:'1px solid #00e676',borderRadius:8,
            padding:'10px 14px',color:'#00e676',fontSize:13,marginBottom:16,fontFamily:'monospace',
            animation:'fadeIn 0.3s'}}>
          ✓ TOPIC INJECTED — Retention: 100% | Stability: 1h</div>}
        <button onClick={handleSubmit} style={{
          background:'linear-gradient(135deg,#00f0ff22,#00f0ff11)',
          border:'1px solid #00f0ff',color:'#00f0ff',padding:'12px 28px',
          borderRadius:8,cursor:'pointer',fontSize:13,fontFamily:'monospace',
          letterSpacing:2,fontWeight:700,width:'100%',
          boxShadow:'0 0 14px #00f0ff33'}}>
          ⚡ INJECT INTO MEMORY
        </button>
      </div>
      <div style={{marginTop:20,background:'#0a1628',border:'1px solid #0d2847',
          borderRadius:12,padding:16}}>
        <div style={{color:'#8899aa',fontSize:11,fontFamily:'monospace',lineHeight:1.9}}>
          <div>📐 R(t) = 100 × e<sup>(-t/S)</sup></div>
          <div>📌 R = retention % | t = hours | S = stability</div>
          <div>🔁 Each review: S += 0.5 (max 30h)</div>
          <div>📅 Exam bonus: +50 pts if exam &lt; 24h away</div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TAB 3: REVIEW QUEUE
//  Three sub-tabs: PriorityQueue | SimpleQueue | CircularQueue
// ─────────────────────────────────────────────────────────────
function ReviewQueue({ topics, onReview, onDelete }) {
  const [subTab, setSubTab] = useState(0);

  // Build each queue fresh from live topic data
  const buildPriority = () => {
    const pq = new DS.PriorityQueue();
    topics.forEach(t => {
      const h = ForgettingCurve.getHoursSince(t.lastReviewed);
      pq.enqueue(t, ForgettingCurve.calculatePriority(t.retention, h, t.examDate));
    });
    return pq.toArray();
  };
  const buildFIFO = () =>
    [...topics].sort((a,b) => a.createdAt - b.createdAt);
  const buildCircular = () => {
    const cq = new DS.CircularQueue(5);
    [...topics].sort((a,b) => b.lastReviewed - a.lastReviewed)
      .slice(0,5).forEach(t => { if(cq.isFull())cq.dequeue(); cq.enqueue(t); });
    return cq.toArray();
  };

  const tabData = [
    { label:'PRIORITY QUEUE', ds:'⚡ PRIORITY QUEUE', items:buildPriority(), color:'#00f0ff' },
    { label:'SIMPLE QUEUE',   ds:'🔄 FIFO QUEUE',     items:buildFIFO(),    color:'#ffd740' },
    { label:'CIRCULAR QUEUE', ds:'🔁 CIRCULAR (×5)',  items:buildCircular(),color:'#ff79c6' },
  ];
  const active = tabData[subTab];

  return (
    <div>
      <div style={{display:'flex',gap:8,marginBottom:24,flexWrap:'wrap'}}>
        {tabData.map((t,i)=>(
          <button key={i} onClick={()=>setSubTab(i)} style={{
            background: subTab===i ? `${t.color}22` : 'transparent',
            border:`1px solid ${subTab===i ? t.color : '#0d2847'}`,
            color: subTab===i ? t.color : '#8899aa',
            padding:'7px 16px',borderRadius:8,cursor:'pointer',
            fontSize:11,fontFamily:'monospace',letterSpacing:1,
            fontWeight: subTab===i ? 700 : 400,transition:'all 0.2s'
          }}>{t.label}</button>
        ))}
      </div>
      <div style={{display:'flex',gap:10,marginBottom:18,alignItems:'center',flexWrap:'wrap'}}>
        <DSLabel name={active.ds}/>
        <span style={{color:'#8899aa',fontSize:11,fontFamily:'monospace'}}>
          {active.items.length} topics
        </span>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:10}}>
        {active.items.map((t,idx)=>(
          <div key={t.id} style={{
            background:'#0a1628',border:`1px solid ${active.color}22`,
            borderRadius:10,padding:'12px 16px',
            display:'flex',alignItems:'center',gap:14,
            transition:'all 0.2s'}}>
            <div style={{color:active.color,fontFamily:'monospace',
              fontSize:15,fontWeight:700,minWidth:28}}>#{idx+1}</div>
            <RetentionRing percentage={t.retention} size={50}/>
            <div style={{flex:1}}>
              <div style={{color:'#e0e0e0',fontWeight:700,fontSize:14}}>{t.name}</div>
              <div style={{color:'#8899aa',fontSize:11,fontFamily:'monospace'}}>
                {t.subject} · {ForgettingCurve.getHoursSince(t.lastReviewed).toFixed(1)}h ago
              </div>
            </div>
            <button onClick={()=>onReview(t.id)} style={{
              background:'#00e67622',border:'1px solid #00e676',
              color:'#00e676',padding:'7px 14px',borderRadius:7,
              cursor:'pointer',fontSize:11,fontFamily:'monospace',
              letterSpacing:1,fontWeight:700}}>✓ REVIEW</button>
            <KebabMenu onReview={()=>onReview(t.id)} onDelete={()=>onDelete(t.id)}/>
          </div>
        ))}
        {active.items.length===0 && (
          <div style={{textAlign:'center',padding:40,color:'#8899aa',fontFamily:'monospace'}}>
            Queue is empty
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TAB 4: MEMORY STACK
//  Shows Stack contents with live peek/size/isEmpty readout.
//  Undo button pops from Stack and restores previous state.
// ─────────────────────────────────────────────────────────────
function MemoryStack({ stackInfo, onUndo }) {
  const { peek, size, isEmpty, all } = stackInfo;

  return (
    <div>
      <div style={{display:'flex',gap:10,marginBottom:20,flexWrap:'wrap',alignItems:'center'}}>
        <DSLabel name="📦 STACK — LIFO (Last In, First Out)"/>
      </div>

      {/* Live operation stats */}
      <div style={{display:'flex',gap:12,marginBottom:24,flexWrap:'wrap'}}>
        {[
          { label:'size()',    val: size },
          { label:'isEmpty()', val: String(isEmpty) },
          { label:'peek()',    val: peek ? peek.topicName : 'null' },
        ].map(s=>(
          <div key={s.label} style={{background:'#0a1628',border:'1px solid #0d2847',
            borderRadius:8,padding:'10px 16px',flex:1,minWidth:120}}>
            <div style={{color:'#6c5ce7',fontSize:10,fontFamily:'monospace',marginBottom:4}}>
              {s.label}
            </div>
            <div style={{color:'#00f0ff',fontSize:14,fontFamily:'monospace',fontWeight:700}}>
              {s.val}
            </div>
          </div>
        ))}
      </div>

      <div style={{display:'flex',justifyContent:'space-between',
        alignItems:'center',marginBottom:14}}>
        <span style={{color:'#8899aa',fontSize:12,fontFamily:'monospace'}}>
          {size} review{size!==1?'s':''} in stack
        </span>
        <button onClick={onUndo} disabled={isEmpty} style={{
          background: isEmpty ? '#0a1628' : '#ff525222',
          border:`1px solid ${isEmpty ? '#0d2847' : '#ff5252'}`,
          color: isEmpty ? '#8899aa' : '#ff5252',
          padding:'7px 16px',borderRadius:7,
          cursor: isEmpty ? 'not-allowed' : 'pointer',
          fontSize:11,fontFamily:'monospace',letterSpacing:1,fontWeight:700}}>
          ↩ UNDO (POP)
        </button>
      </div>

      {/* Stack visualisation — TOP element first */}
      <div style={{display:'flex',flexDirection:'column',gap:4}}>
        {[...all].reverse().map((item, idx) => {
          const isTop = idx === 0;
          return (
            <div key={item.reviewedAt} style={{
              background: isTop ? '#00f0ff15' : '#0a1628',
              border:`1px solid ${isTop ? '#00f0ff66' : '#0d2847'}`,
              borderRadius:8,padding:'12px 16px',
              display:'flex',alignItems:'center',gap:14,
              boxShadow: isTop ? '0 0 12px #00f0ff22' : 'none'}}>
              <div style={{color: isTop ? '#00f0ff' : '#8899aa',
                fontSize:11,fontFamily:'monospace',minWidth:60}}>
                {isTop ? '▶ TOP' : `[${all.length-1-idx}]`}
              </div>
              <div style={{flex:1}}>
                <div style={{color:'#e0e0e0',fontWeight:700,fontSize:13}}>
                  {item.topicName}
                </div>
                <div style={{color:'#8899aa',fontSize:11,fontFamily:'monospace'}}>
                  {item.subject}
                </div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{color:'#00e676',fontSize:12,fontFamily:'monospace'}}>
                  S: {item.prevStability.toFixed(1)}→{(item.prevStability+0.5).toFixed(1)}h
                </div>
                <div style={{color:'#8899aa',fontSize:10,fontFamily:'monospace'}}>
                  {new Date(item.reviewedAt).toLocaleTimeString()}
                </div>
              </div>
            </div>
          );
        })}
        {isEmpty && (
          <div style={{background:'#0a1628',border:'1px dashed #0d2847',
            borderRadius:8,padding:40,textAlign:'center',
            color:'#8899aa',fontFamily:'monospace'}}>
            Stack is empty. Review topics to fill it.
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  BINARY TREE RENDERER  (recursive)
// ─────────────────────────────────────────────────────────────
function TreeNodeView({ node, color }) {
  if (!node) return null;
  return (
    <div style={{display:'flex',flexDirection:'column',alignItems:'center',
      minWidth:100,padding:'0 4px'}}>
      <div style={{background:`${color}18`,border:`1px solid ${color}`,
        borderRadius:6,padding:'5px 10px',color,fontSize:11,
        fontFamily:'monospace',marginBottom:8,whiteSpace:'nowrap',
        boxShadow:`0 0 8px ${color}33`,textAlign:'center'}}>
        {node.value}
      </div>
      {(node.left || node.right) && (
        <div style={{display:'flex',gap:12,position:'relative',paddingTop:4}}>
          <div style={{position:'absolute',top:-4,left:'50%',
            width:1,height:8,background:`${color}66`}}/>
          {node.left && <TreeNodeView node={node.left} color={color}/>}
          {node.right && <TreeNodeView node={node.right} color={color}/>}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TAB 5: NEURAL MAP
//  Per-subject BST Binary Trees + Singly/Doubly Linked Lists
// ─────────────────────────────────────────────────────────────
function NeuralMap({ topics }) {
  const [activeSubject,  setActiveSubject]   = useState(null);
  const [showSubMenu,    setShowSubMenu]      = useState(false);
  const [dlIndex,        setDlIndex]          = useState(0);
  const menuRef = useRef(null);

  useEffect(() => {
    const h = e => { if (menuRef.current && !menuRef.current.contains(e.target)) setShowSubMenu(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  // Group topics by subject
  const groups = {};
  topics.forEach(t => {
    if (!groups[t.subject]) groups[t.subject] = [];
    groups[t.subject].push(t.name);
  });
  const subjectList = Object.keys(groups);

  // Pick which subject tree to show
  const display = (activeSubject && groups[activeSubject]) ? activeSubject : (subjectList[0] || null);
  const col     = subjectColor(display);

  // Build BST for the selected subject
  let tree      = null;
  let inOrder   = [];
  let preOrder  = [];
  if (display && groups[display]) {
    tree = new DS.BinaryTree();
    groups[display].forEach(name => tree.insert(name));
    inOrder  = tree.inOrderTraversal();
    preOrder = tree.preOrderTraversal();
  }

  // Build Singly Linked List from all topics (creation order)
  const sll = new DS.SinglyLinkedList();
  [...topics].sort((a,b)=>a.createdAt-b.createdAt).forEach(t=>sll.append(t.name));
  const sllItems = sll.toArray();

  // Build Doubly Linked List
  const dll = new DS.DoublyLinkedList();
  [...topics].sort((a,b)=>a.createdAt-b.createdAt).forEach(t=>dll.append(t.name));
  const dllFwd = dll.toArray();
  const safeIdx = Math.min(dlIndex, Math.max(0, dllFwd.length-1));

  return (
    <div style={{display:'flex',flexDirection:'column',gap:24}}>

      {/* ── BINARY TREE ── */}
      <div style={{background:'#0a1628',border:'1px solid #0d2847',borderRadius:12,padding:20}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',
          marginBottom:16,flexWrap:'wrap',gap:10}}>
          <div style={{display:'flex',gap:10,flexWrap:'wrap',alignItems:'center'}}>
            <DSLabel name="🌳 BINARY TREE (BST per subject)"/>
            {display && (
              <span style={{background:`${col}22`,border:`1px solid ${col}`,
                color:col,fontSize:11,fontFamily:'monospace',
                padding:'2px 10px',borderRadius:4}}>{display}</span>
            )}
          </div>
          {/* Three-dot subject switcher */}
          <div ref={menuRef} style={{position:'relative'}}>
            <button onClick={()=>setShowSubMenu(o=>!o)} style={{
              background:'#4a3fa022',border:'1px solid #6c5ce7',color:'#6c5ce7',
              borderRadius:6,padding:'4px 12px',cursor:'pointer',
              fontFamily:'monospace',fontSize:12,fontWeight:700}}>
              ⋮ SUBJECTS ({subjectList.length})
            </button>
            {showSubMenu && (
              <div style={{position:'absolute',top:'110%',right:0,zIndex:300,
                background:'#0d1e38',border:'1px solid #0d2847',borderRadius:10,
                overflow:'hidden',minWidth:210,boxShadow:'0 8px 32px #000c',
                animation:'fadeIn 0.15s'}}>
                {subjectList.length===0 && (
                  <div style={{padding:'12px 16px',color:'#8899aa',fontFamily:'monospace',fontSize:12}}>
                    No subjects yet
                  </div>
                )}
                {subjectList.map(s=>{
                  const c=subjectColor(s); const n=groups[s].length; const ia=s===display;
                  return (
                    <button key={s}
                      onClick={()=>{setActiveSubject(s);setShowSubMenu(false);}}
                      style={{display:'flex',alignItems:'center',gap:10,width:'100%',
                        background:ia?`${c}18`:'transparent',border:'none',
                        borderBottom:'1px solid #0d2847',color:ia?c:'#e0e0e0',
                        padding:'10px 16px',textAlign:'left',cursor:'pointer',
                        fontFamily:'monospace',fontSize:12}}
                      onMouseEnter={e=>{if(!ia)e.currentTarget.style.background=`${c}12`;}}
                      onMouseLeave={e=>{if(!ia)e.currentTarget.style.background='transparent';}}>
                      <div style={{width:8,height:8,borderRadius:'50%',background:c,flexShrink:0}}/>
                      <span style={{flex:1}}>{s}</span>
                      <span style={{color:c,fontSize:10}}>{n} topic{n!==1?'s':''}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {tree && (
          <div style={{color:'#8899aa',fontSize:11,fontFamily:'monospace',marginBottom:10}}>
            In-order: [{inOrder.join(' → ')}]
            &nbsp;|&nbsp;Pre-order: [{preOrder.join(' → ')}]
          </div>
        )}

        <div style={{overflowX:'auto',paddingBottom:8}}>
          <div style={{display:'flex',justifyContent:'center',minWidth:'fit-content'}}>
            {tree && tree.root
              ? <TreeNodeView node={tree.root} color={col}/>
              : <div style={{color:'#8899aa',fontFamily:'monospace',fontSize:13,padding:24}}>
                  {subjectList.length===0 ? 'Add topics to see trees.' : 'Pick a subject →'}
                </div>}
          </div>
        </div>

        {/* All-subjects quick chips */}
        {subjectList.length > 1 && (
          <div style={{marginTop:16,paddingTop:16,borderTop:'1px solid #0d2847',
            display:'flex',flexWrap:'wrap',gap:8,alignItems:'center'}}>
            <span style={{color:'#8899aa',fontSize:10,fontFamily:'monospace'}}>ALL TREES:</span>
            {subjectList.map(s=>{
              const c=subjectColor(s);
              return (
                <button key={s} onClick={()=>setActiveSubject(s)} style={{
                  background:`${c}15`,border:`1px solid ${s===display?c:c+'44'}`,
                  color:c,padding:'3px 10px',borderRadius:4,
                  cursor:'pointer',fontFamily:'monospace',fontSize:10}}>
                  {s} ({groups[s].length})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── SINGLY LINKED LIST ── */}
      <div style={{background:'#0a1628',border:'1px solid #0d2847',borderRadius:12,padding:20}}>
        <div style={{display:'flex',gap:10,marginBottom:16,flexWrap:'wrap',alignItems:'center'}}>
          <DSLabel name="→ SINGLY LINKED LIST (Prerequisite Chain)"/>
        </div>
        <div style={{overflowX:'auto',paddingBottom:4}}>
          <div style={{display:'flex',alignItems:'center',minWidth:'fit-content'}}>
            {sllItems.map((name,i)=>(
              <div key={i} style={{display:'flex',alignItems:'center'}}>
                <div style={{background:'#050d1a',border:'1px solid #00c4cc',
                  borderRadius:6,padding:'6px 12px',color:'#00f0ff',
                  fontSize:12,fontFamily:'monospace',whiteSpace:'nowrap',
                  boxShadow:'0 0 6px #00f0ff22'}}>
                  {name}
                  <div style={{color:'#8899aa',fontSize:9,marginTop:2}}>
                    {i===sllItems.length-1?'→ NULL':'•next'}
                  </div>
                </div>
                {i<sllItems.length-1&&<div style={{color:'#00f0ff',fontSize:18,padding:'0 4px',opacity:0.5}}>→</div>}
              </div>
            ))}
            {sllItems.length===0&&<div style={{color:'#8899aa',fontFamily:'monospace'}}>List is empty</div>}
          </div>
        </div>
      </div>

      {/* ── DOUBLY LINKED LIST ── */}
      <div style={{background:'#0a1628',border:'1px solid #0d2847',borderRadius:12,padding:20}}>
        <div style={{display:'flex',gap:10,marginBottom:16,flexWrap:'wrap',alignItems:'center'}}>
          <DSLabel name="↔ DOUBLY LINKED LIST (Bidirectional Navigator)"/>
        </div>
        {dllFwd.length > 0 ? (
          <>
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:14}}>
              <button onClick={()=>setDlIndex(i=>Math.max(0,i-1))}
                disabled={safeIdx===0} style={{
                background: safeIdx===0?'#0a1628':'#ffd74022',
                border:`1px solid ${safeIdx===0?'#0d2847':'#ffd740'}`,
                color: safeIdx===0?'#8899aa':'#ffd740',
                padding:'7px 14px',borderRadius:7,cursor: safeIdx===0?'not-allowed':'pointer',
                fontFamily:'monospace',fontSize:12,fontWeight:700}}>← PREV</button>
              <div style={{flex:1,background:'#050d1a',border:'1px solid #ffd740',
                borderRadius:8,padding:'10px 16px',textAlign:'center',
                color:'#ffd740',fontFamily:'monospace',fontSize:14,fontWeight:700,
                boxShadow:'0 0 10px #ffd74022'}}>
                {dllFwd[safeIdx]||'—'}
                <div style={{color:'#8899aa',fontSize:10,marginTop:2}}>
                  [{safeIdx+1} / {dllFwd.length}]
                </div>
              </div>
              <button onClick={()=>setDlIndex(i=>Math.min(dllFwd.length-1,i+1))}
                disabled={safeIdx>=dllFwd.length-1} style={{
                background: safeIdx>=dllFwd.length-1?'#0a1628':'#ffd74022',
                border:`1px solid ${safeIdx>=dllFwd.length-1?'#0d2847':'#ffd740'}`,
                color: safeIdx>=dllFwd.length-1?'#8899aa':'#ffd740',
                padding:'7px 14px',borderRadius:7,
                cursor: safeIdx>=dllFwd.length-1?'not-allowed':'pointer',
                fontFamily:'monospace',fontSize:12,fontWeight:700}}>NEXT →</button>
            </div>
            <div style={{overflowX:'auto'}}>
              <div style={{display:'flex',alignItems:'center',minWidth:'fit-content'}}>
                {dllFwd.map((name,i)=>(
                  <div key={i} style={{display:'flex',alignItems:'center'}}>
                    <div onClick={()=>setDlIndex(i)} style={{
                      background: i===safeIdx?'#ffd74022':'#050d1a',
                      border:`1px solid ${i===safeIdx?'#ffd740':'#0d2847'}`,
                      borderRadius:6,padding:'5px 10px',
                      color: i===safeIdx?'#ffd740':'#8899aa',
                      fontSize:11,fontFamily:'monospace',whiteSpace:'nowrap',
                      cursor:'pointer',transition:'all 0.2s'}}>
                      {name}
                    </div>
                    {i<dllFwd.length-1&&<div style={{color:'#ffd740',fontSize:14,padding:'0 3px',opacity:0.4}}>⇄</div>}
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div style={{color:'#8899aa',fontFamily:'monospace'}}>No topics to navigate.</div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  TAB 6: HASH CALENDAR
//  Uses StorageService.hashTable (HashTable DS) to map
//  date strings → review arrays. Click a day to inspect.
// ─────────────────────────────────────────────────────────────
function HashCalendar({ calendarData }) {
  const [selectedDay, setSelectedDay] = useState(null);
  const today     = new Date();
  const year      = today.getFullYear();
  const month     = today.getMonth();
  const monthName = today.toLocaleString('default',{month:'long'});

  const daysInMonth = new Date(year, month+1, 0).getDate();
  const firstDay    = new Date(year, month, 1).getDay();

  const fmt2 = n => String(n).padStart(2,'0');
  const dateStr = d => `${year}-${fmt2(month+1)}-${fmt2(d)}`;
  const reviewsForDay = d => {
    const key = dateStr(d);
    return (calendarData[key] || []);
  };

  const cells = [];
  for (let i=0;i<firstDay;i++) cells.push(null);
  for (let d=1;d<=daysInMonth;d++) cells.push(d);
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const selReviews = selectedDay ? reviewsForDay(selectedDay) : [];

  // Stats from HashTable
  const totalDays    = Object.keys(calendarData).length;
  const totalReviews = Object.values(calendarData).reduce((s,a)=>s+a.length,0);

  return (
    <div style={{display:'flex',gap:20,flexWrap:'wrap'}}>
      <div style={{flex:1,minWidth:280}}>
        <div style={{display:'flex',gap:10,marginBottom:20,flexWrap:'wrap',alignItems:'center'}}>
          <DSLabel name="# HASH TABLE (date → reviews[])"/>
        </div>
        <div style={{background:'#0a1628',border:'1px solid #0d2847',borderRadius:12,padding:20}}>
          <div style={{textAlign:'center',color:'#00f0ff',fontFamily:'monospace',
            fontSize:16,fontWeight:700,marginBottom:16,letterSpacing:2}}>
            {monthName.toUpperCase()} {year}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4,marginBottom:8}}>
            {dayNames.map(d=>(
              <div key={d} style={{textAlign:'center',color:'#8899aa',
                fontSize:10,fontFamily:'monospace',padding:'4px 0'}}>{d}</div>
            ))}
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:4}}>
            {cells.map((day,idx)=>{
              if (!day) return <div key={`e${idx}`}/>;
              const revs    = reviewsForDay(day);
              const has     = revs.length > 0;
              const isToday = day===today.getDate();
              const isSel   = day===selectedDay;
              return (
                <div key={day} onClick={()=>setSelectedDay(day===selectedDay?null:day)}
                  style={{aspectRatio:'1',display:'flex',flexDirection:'column',
                    alignItems:'center',justifyContent:'center',borderRadius:6,
                    cursor:'pointer',
                    background: isSel?'#00f0ff33':has?'#00f0ff15':isToday?'#0d2847':'transparent',
                    border:`1px solid ${isSel?'#00f0ff':has?'#00c4cc55':isToday?'#00c4cc33':'transparent'}`,
                    transition:'all 0.15s'}}>
                  <span style={{color:isSel?'#00f0ff':has?'#00f0ff':isToday?'#00c4cc':'#8899aa',
                    fontSize:12,fontFamily:'monospace',fontWeight:isToday||has?700:400}}>{day}</span>
                  {has&&<div style={{width:4,height:4,borderRadius:'50%',
                    background:'#00f0ff',marginTop:1,boxShadow:'0 0 4px #00f0ff'}}/>}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{marginTop:14,background:'#0a1628',border:'1px solid #0d2847',
          borderRadius:8,padding:12}}>
          <div style={{color:'#8899aa',fontSize:11,fontFamily:'monospace'}}>
            <div>📦 HashTable(31 buckets) · {totalReviews} total reviews</div>
            <div style={{marginTop:4}}>🔑 Unique review dates: {totalDays}</div>
          </div>
        </div>
      </div>

      {/* Day detail panel */}
      <div style={{flex:1,minWidth:240}}>
        {selectedDay ? (
          <div>
            <div style={{color:'#00f0ff',fontFamily:'monospace',fontSize:13,
              marginBottom:14,fontWeight:700}}>
              📅 {monthName} {selectedDay}, {year}
            </div>
            {selReviews.length===0 ? (
              <div style={{color:'#8899aa',fontFamily:'monospace',padding:20,
                background:'#0a1628',borderRadius:10,border:'1px solid #0d2847',textAlign:'center'}}>
                No reviews on this date.
              </div>
            ) : (
              <div style={{display:'flex',flexDirection:'column',gap:8}}>
                {selReviews.map((r,i)=>(
                  <div key={i} style={{background:'#00f0ff11',border:'1px solid #00f0ff33',
                    borderRadius:8,padding:'10px 14px'}}>
                    <div style={{color:'#e0e0e0',fontWeight:700,fontSize:13}}>{r.topicName}</div>
                    <div style={{color:'#8899aa',fontSize:11,fontFamily:'monospace'}}>
                      {r.time}
                    </div>
                    {r.snapshot && (
                      <div style={{color:'#00e676',fontSize:11,fontFamily:'monospace',marginTop:3}}>
                        S: {r.snapshot.prevStability?.toFixed(1)}→
                        {(r.snapshot.prevStability+0.5)?.toFixed(1)}h
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{background:'#0a1628',border:'1px dashed #0d2847',
            borderRadius:12,padding:40,textAlign:'center',
            color:'#8899aa',fontFamily:'monospace',fontSize:12}}>
            Click a day to see its reviews.
            <br/><br/>
            <span style={{color:'#00f0ff',opacity:0.6}}>Cyan dots = review days</span>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
//  ROOT APP COMPONENT
//  Initialises all backend modules, manages global state,
//  runs the 5-second decay interval, renders tab navigation.
// ─────────────────────────────────────────────────────────────
function App() {
  const [topics,       setTopics]       = useState([]);
  const [activeTab,    setActiveTab]    = useState(0);
  const [stackInfo,    setStackInfo]    = useState({ peek:null, size:0, isEmpty:true, all:[] });
  const [calendarData, setCalendarData] = useState({});
  const [tick,         setTick]         = useState(0); // drives re-renders

  // ── INITIALISE BACKEND ON MOUNT ──
  useEffect(() => {
    // Init all backend singletons in dependency order
    DS.Dictionary; // already available
    StorageService.init();
    TopicManager.init();
    ReviewEngine.init();

    // Try to load saved state
    const hadSaved = StorageService.loadAppState();

    if (!hadSaved) {
      // Pre-load 3 demo topics
      const now = Date.now();
      const t1  = TopicManager.addTopic('Binary Search',  'Computer Science', null);
      const t2  = TopicManager.addTopic('Photosynthesis',  'Biology',          null);
      const t3  = TopicManager.addTopic('World War II',   'History',           null);
      // Simulate different times since last review
      t1.lastReviewed = now - 24 * 3600000; t1.stability = 1;
      t2.lastReviewed = now - 48 * 3600000; t2.stability = 1;
      t3.lastReviewed = now - 72 * 3600000; t3.stability = 1;
      TopicManager.dictionary.set(t1.id, t1);
      TopicManager.dictionary.set(t2.id, t2);
      TopicManager.dictionary.set(t3.id, t3);
    }

    TopicManager.updateAllRetentions();
    ReviewEngine.rebuildQueues();
    refreshAll();
  }, []);

  // ── LIVE DECAY ENGINE — runs every 5 seconds ──
  useEffect(() => {
    const interval = setInterval(() => {
      TopicManager.updateAllRetentions();
      setTick(t => t + 1);
      refreshTopics();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // ── STATE REFRESH HELPERS ──
  const refreshTopics = () => {
    setTopics([...TopicManager.getAllTopics()]);
  };
  const refreshStack = () => {
    setStackInfo({ ...ReviewEngine.getStackInfo() });
  };
  const refreshCalendar = () => {
    // Build plain object from HashTable entries
    const plain = {};
    StorageService.hashTable.entries().forEach(([k, v]) => { plain[k] = v; });
    setCalendarData({ ...plain });
  };
  const refreshAll = () => {
    refreshTopics();
    refreshStack();
    refreshCalendar();
  };

  // ── ADD TOPIC ──
  const handleAddTopic = (name, subject, examDate) => {
    TopicManager.addTopic(name, subject, examDate);
    ReviewEngine.rebuildQueues();
    StorageService.saveAppState();
    refreshAll();
  };

  // ── REVIEW TOPIC ──
  const handleReview = (id) => {
    ReviewEngine.reviewTopic(id);
    ReviewEngine.rebuildQueues();
    refreshAll();
  };

  // ── DELETE TOPIC ──
  const handleDelete = (id) => {
    TopicManager.deleteTopic(id);
    ReviewEngine.rebuildQueues();
    StorageService.saveAppState();
    refreshAll();
  };

  // ── UNDO LAST REVIEW ──
  const handleUndo = () => {
    ReviewEngine.undoLastReview();
    refreshAll();
  };

  const tabs = [
    { label:'BRAIN SCAN',    icon:'🧠' },
    { label:'INJECT TOPIC',  icon:'💉' },
    { label:'REVIEW QUEUE',  icon:'📋' },
    { label:'MEMORY STACK',  icon:'📦' },
    { label:'NEURAL MAP',    icon:'🗺'  },
    { label:'HASH CALENDAR', icon:'📅' },
  ];

  return (
    <div style={{minHeight:'100vh',background:'#030508',color:'#e0e0e0',
      fontFamily:"'Segoe UI',system-ui,sans-serif",position:'relative',overflow:'hidden'}}>

      {/* Background grid */}
      <div style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:0,
        backgroundImage:'linear-gradient(#00f0ff06 1px,transparent 1px),linear-gradient(90deg,#00f0ff06 1px,transparent 1px)',
        backgroundSize:'40px 40px'}}/>
      <div style={{position:'fixed',top:-120,left:-120,width:400,height:400,borderRadius:'50%',
        background:'radial-gradient(circle,#00f0ff08 0%,transparent 70%)',pointerEvents:'none',zIndex:0}}/>
      <div style={{position:'fixed',bottom:-120,right:-80,width:350,height:350,borderRadius:'50%',
        background:'radial-gradient(circle,#6c5ce708 0%,transparent 70%)',pointerEvents:'none',zIndex:0}}/>

      <div style={{position:'relative',zIndex:1,maxWidth:1100,margin:'0 auto',padding:'0 20px 60px'}}>

        {/* HEADER */}
        <div style={{padding:'32px 0 24px',borderBottom:'1px solid #0d2847',marginBottom:28}}>
          <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',
            flexWrap:'wrap',gap:12}}>
            <div>
              <div style={{display:'flex',alignItems:'center',gap:12}}>
                <div style={{fontSize:32,fontWeight:900,letterSpacing:4,
                  background:'linear-gradient(135deg,#00f0ff,#6c5ce7)',
                  WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',
                  fontFamily:"'Courier New',monospace"}}>MNEMO</div>
                <span style={{fontSize:10,color:'#8899aa',fontFamily:'monospace',letterSpacing:2}}>
                  v3.0 — MULTI-FILE EDITION
                </span>
              </div>
              <div style={{color:'#8899aa',fontSize:12,fontFamily:'monospace',marginTop:4}}>
                Ebbinghaus Forgetting Curve ·{' '}
                <span style={{color:'#00f0ff',textShadow:'0 0 10px #00f0ff88'}}>LIVE DECAY ACTIVE</span>
              </div>
            </div>
            <div style={{display:'flex',gap:16,alignItems:'center'}}>
              <div style={{textAlign:'right'}}>
                <div style={{color:'#8899aa',fontSize:10,fontFamily:'monospace'}}>TOPICS</div>
                <div style={{color:'#00f0ff',fontSize:20,fontFamily:'monospace',fontWeight:700}}>
                  {topics.length}
                </div>
              </div>
              <div style={{textAlign:'right'}}>
                <div style={{color:'#8899aa',fontSize:10,fontFamily:'monospace'}}>REVIEWS</div>
                <div style={{color:'#6c5ce7',fontSize:20,fontFamily:'monospace',fontWeight:700}}>
                  {stackInfo.size}
                </div>
              </div>
              {/* Pulsing live indicator */}
              <div style={{width:8,height:8,borderRadius:'50%',background:'#00e676',
                boxShadow:'0 0 8px #00e676',animation:'pulse 2s infinite'}}/>
            </div>
          </div>
        </div>

        {/* TAB BAR */}
        <div style={{display:'flex',gap:4,marginBottom:28,overflowX:'auto',paddingBottom:4}}>
          {tabs.map((t,i)=>(
            <button key={i} onClick={()=>setActiveTab(i)} style={{
              background: activeTab===i
                ? 'linear-gradient(135deg,#00f0ff22,#00f0ff11)'
                : 'transparent',
              border:`1px solid ${activeTab===i?'#00f0ff':'#0d2847'}`,
              color: activeTab===i?'#00f0ff':'#8899aa',
              padding:'9px 16px',borderRadius:8,cursor:'pointer',
              fontSize:11,fontFamily:'monospace',letterSpacing:1,
              fontWeight: activeTab===i?700:400,whiteSpace:'nowrap',
              boxShadow: activeTab===i?'0 0 10px #00f0ff22':'none',
              transition:'all 0.2s'}}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* TAB CONTENT */}
        {activeTab===0 && <BrainScan     topics={topics}      onReview={handleReview} onDelete={handleDelete}/>}
        {activeTab===1 && <InjectTopic                        onAdd={handleAddTopic}/>}
        {activeTab===2 && <ReviewQueue   topics={topics}      onReview={handleReview} onDelete={handleDelete}/>}
        {activeTab===3 && <MemoryStack   stackInfo={stackInfo} onUndo={handleUndo}/>}
        {activeTab===4 && <NeuralMap     topics={topics}/>}
        {activeTab===5 && <HashCalendar  calendarData={calendarData}/>}
      </div>
    </div>
  );
}

// ── Mount the React app ──
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);
