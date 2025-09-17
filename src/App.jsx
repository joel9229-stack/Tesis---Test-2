import React, { useEffect, useRef, useState } from "react";

function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36) }
function classNames(...xs){ return xs.filter(Boolean).join(" ") }
function formatCurrency(n){ return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(n) }

const PRODUCTS = [
  { id: 'p1', name: 'Zapatillas Runner Pro', price: 159.9, category: 'Calzado', rating: 4.6, reviews: 132,
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=1200&auto=format&fit=crop'],
    description: 'Zapatilla ligera para running urbano. Suela con buen agarre y malla respirable.' },
  { id: 'p2', name: 'Audífonos Inalámbricos BeatBass', price: 269.0, category: 'Tecnología', rating: 4.3, reviews: 412,
    images: ['https://images.unsplash.com/photo-1518441902113-a9e2f9449df8?q=80&w=1200&auto=format&fit=crop'],
    description: 'Bluetooth 5.3, reducción de ruido para llamadas y 24h de batería con estuche.' },
  { id: 'p3', name: 'Polera Essentials', price: 99.9, category: 'Moda', rating: 4.1, reviews: 88,
    images: ['https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=1200&auto=format&fit=crop'],
    description: 'Algodón peruano, fit regular, ideal para uso diario.' },
  { id: 'p4', name: 'Freidora de Aire 4.5L', price: 329.0, category: 'Hogar', rating: 4.7, reviews: 955,
    images: ['https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1200&auto=format&fit=crop'],
    description: 'Cocina con menos aceite. Pantalla táctil y programas predefinidos.' },
  { id: 'p5', name: 'Laptop Ultraliviana 14\"', price: 2499.0, category: 'Tecnología', rating: 4.5, reviews: 201,
    images: ['https://images.unsplash.com/photo-1498050108023-c5249f4df085?q=80&w=1200&auto=format&fit=crop'],
    description: 'Intel i5, 16GB RAM, 512GB SSD. Ideal para trabajo y estudio.' },
];

const ANALYTICS_KEY = 'tesis_analytics_sessions_v1';

function startSession(){
  const sid = uid(); const start = Date.now();
  const session = { id: sid, start, lastActivity: start, url: location.pathname + location.search, events: [] };
  const all = getAllSessions(); all.push(session);
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(all));
  return sid;
}
function getAllSessions(){ try { return JSON.parse(localStorage.getItem(ANALYTICS_KEY) || '[]') } catch { return [] } }
function saveSession(session){
  const all = getAllSessions(); const i = all.findIndex(s => s.id === session.id);
  if (i >= 0) all[i] = session; else all.push(session);
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(all));
}
function recordEvent(sessionId, type, payload={}){
  const all = getAllSessions(); const s = all.find(x => x.id === sessionId);
  if(!s) return;
  const evt = { id: uid(), t: Date.now(), type, payload };
  s.events.push(evt); s.lastActivity = evt.t; saveSession(s);
}
function exportCSV(){
  const sessions = getAllSessions();
  const rows = [[ 'session_id','session_start_iso','event_time_iso','type','payload_json','dwell_seconds','path' ]];
  for(const s of sessions){
    const dwell = Math.round((s.lastActivity - s.start)/1000);
    for(const e of s.events){
      rows.push([ s.id, new Date(s.start).toISOString(), new Date(e.t).toISOString(), e.type, JSON.stringify(e.payload), dwell, s.url ]);
    }
  }
  const csv = rows.map(r => r.map(v => '\"'+String(v).replaceAll('\"','\"\"')+'\"').join(',')).join('\\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `analytics_${new Date().toISOString().slice(0,19)}.csv`; a.click(); URL.revokeObjectURL(url);
}
function useAnalytics(mode){
  const [sessionId] = useState(() => startSession());
  React.useEffect(() => {
    recordEvent(sessionId, 'session_start', { mode });
    const onVis = () => recordEvent(sessionId, 'visibility_change', { hidden: document.hidden });
    const onBeforeUnload = () => recordEvent(sessionId, 'session_end', {});
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('beforeunload', onBeforeUnload) }
  }, [sessionId, mode]);
  return { track: (type, payload={}) => recordEvent(sessionId, type, payload) };
}

function StarRating({ value }){
  const n = Math.round(value);
  return (
    <div className="flex items-center gap-1" aria-label={`rating ${value}`}>
      {Array.from({length:5}).map((_,i) => (
        <span key={i} className={classNames('text-lg', i<n ? 'text-yellow-500' : 'text-gray-300')}>★</span>
      ))}
      <span className="text-sm text-gray-500 ml-1">{value.toFixed(1)}</span>
    </div>
  )
}
function Navbar({ mode, onMode }){
  return (
    <div className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="font-bold text-xl">Tienda Demo</div>
        <div className="flex items-center gap-2 text-sm">
          <button onClick={()=>onMode('regular')} className={classNames('px-3 py-1 rounded-full border', mode==='regular'?'bg-black text-white':'bg-white')}>Regular</button>
          <button onClick={()=>onMode('agentic')} className={classNames('px-3 py-1 rounded-full border', mode==='agentic'?'bg-black text-white':'bg-white')}>IA Agéntica</button>
          <a href="#kpis" className="px-3 py-1 rounded-full border">KPIs</a>
          <button onClick={exportCSV} className="px-3 py-1 rounded-full border">Exportar CSV</button>
        </div>
      </div>
    </div>
  )
}
function ProductCard({ p, onClick }){
  return (
    <div className="border rounded-2xl overflow-hidden hover:shadow transition">
      <img src={p.images[0]} alt={p.name} className="w-full h-40 object-cover" loading="lazy" />
      <div className="p-3">
        <div className="text-sm text-gray-500">{p.category}</div>
        <div className="font-semibold">{p.name}</div>
        <div className="mt-1 flex items-center justify-between">
          <StarRating value={p.rating} />
          <div className="text-sm text-gray-500">{p.reviews} reseñas</div>
        </div>
        <div className="mt-2 font-bold">{formatCurrency(p.price)}</div>
        <button onClick={onClick} className="mt-3 w-full border rounded-xl px-3 py-2">Ver producto</button>
      </div>
    </div>
  )
}
function Reviews(){
  const sample = [
    { id: uid(), name: 'María', stars: 5, text: 'Excelente calidad y llegó rápido.' },
    { id: uid(), name: 'Luis', stars: 4, text: 'Buena relación precio/beneficio.' },
    { id: uid(), name: 'Ana', stars: 3, text: 'Me quedó un poco grande, pero ok.' },
  ];
  return (
    <div className="mt-4">
      <div className="font-semibold">Opiniones de clientes</div>
      <div className="mt-2 grid gap-3">
        {sample.map(r => (
          <div key={r.id} className="border rounded-xl p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-600">{r.name}</div>
              <StarRating value={r.stars} />
            </div>
            <div className="mt-1 text-sm text-gray-700">{r.text}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
function PDP({ p, onAdd }){
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <img src={p.images[0]} alt={p.name} className="w-full h-72 object-cover rounded-2xl" />
      </div>
      <div>
        <div className="text-sm text-gray-500">{p.category}</div>
        <div className="text-2xl font-bold">{p.name}</div>
        <div className="mt-1"><StarRating value={p.rating} /></div>
        <div className="mt-2 text-2xl font-bold">{formatCurrency(p.price)}</div>
        <p className="mt-3 text-gray-700">{p.description}</p>
        <button onClick={onAdd} className="mt-4 w-full bg-black text-white rounded-xl px-4 py-3">Agregar al carrito</button>
        <Reviews />
      </div>
    </div>
  )
}
function Cart({ items, onRemove, onCheckout }){
  const total = items.reduce((s,i)=> s + i.price * i.qty, 0);
  return (
    <div className="border rounded-2xl p-4">
      <div className="font-semibold mb-2">Carrito</div>
      {items.length===0 ? (
        <div className="text-sm text-gray-500">Tu carrito está vacío</div>
      ) : (
        <div className="grid gap-3">
          {items.map(it => (
            <div key={it.id} className="flex items-center justify-between">
              <div>
                <div className="font-medium">{it.name}</div>
                <div className="text-sm text-gray-500">{it.qty} x {formatCurrency(it.price)}</div>
              </div>
              <button onClick={()=>onRemove(it.id)} className="text-sm underline">Quitar</button>
            </div>
          ))}
          <div className="flex items-center justify-between pt-2 border-t mt-2">
            <div className="font-semibold">Total</div>
            <div className="font-bold">{formatCurrency(total)}</div>
          </div>
          <button onClick={onCheckout} className="mt-2 w-full bg-black text-white rounded-xl px-4 py-3">Iniciar pago</button>
        </div>
      )}
    </div>
  )
}
function Checkout({ onPay }){
  return (
    <div className="border rounded-2xl p-4">
      <div className="font-semibold mb-2">Pago</div>
      <div className="grid gap-3">
        <input className="border rounded-xl px-3 py-2" placeholder="Nombre y Apellido" />
        <input className="border rounded-xl px-3 py-2" placeholder="Correo" />
        <input className="border rounded-xl px-3 py-2" placeholder="Dirección" />
        <input className="border rounded-xl px-3 py-2" placeholder="Tarjeta (ficticio)" />
        <button onClick={onPay} className="w-full bg-emerald-600 text-white rounded-xl px-4 py-3">Pagar (simulado)</button>
      </div>
    </div>
  )
}
function AgentWidget({ onSuggest, onAddToCart, track }){
  const [open, setOpen] = useState(true);
  const [messages, setMessages] = useState([
    { role:'assistant', text:'¡Hola! Soy tu asistente. Dime qué buscas (ej. zapatillas para correr, audífonos para zoom, presupuesto, color) y te ayudo a elegir.' }
  ]);
  const [input, setInput] = useState('');
  const listRef = useRef(null);
  useEffect(() => { listRef.current?.scrollTo({ top: 999999, behavior: 'smooth' }) }, [messages]);
  function actSuggest(query){
    track('agent_suggest', { query });
    const options = PRODUCTS.filter(p => p.name.toLowerCase().includes(query.toLowerCase()) || p.category.toLowerCase().includes(query.toLowerCase()));
    const picks = options.length ? options : PRODUCTS.slice(0,2);
    setMessages(m => [...m, { role:'assistant', text:`Te recomiendo: ${picks.map(p=>p.name).join(', ')}.` }]);
    onSuggest?.(picks);
  }
  function send(){
    if(!input.trim()) return;
    const q = input.trim();
    setMessages(m => [...m, { role:'user', text:q }]);
    setInput('');
    if(/zapat|run/i.test(q)) return actSuggest('Zapatillas');
    if(/aud[ií]fono|zoom|m[úu]sica|head/i.test(q)) return actSuggest('Audífonos');
    if(/laptop|port[áa]til|estudio|trabajo/i.test(q)) return actSuggest('Laptop');
    if(/hogar|cocina|freidora|air/i.test(q)) return actSuggest('Freidora');
    actSuggest(q);
  }
  return (
    <div className={classNames('fixed right-4 bottom-4 w-80', open? '':'h-10')}>
      <div className="bg-black text-white rounded-t-2xl px-4 py-2 flex items-center justify-between cursor-pointer" onClick={()=>setOpen(!open)}>
        <div className="font-semibold">Asistente IA (simulado)</div>
        <div>{open? '−' : '+'}</div>
      </div>
      {open && (
        <div className="bg-white border border-t-0 rounded-b-2xl p-3 shadow-xl">
          <div ref={listRef} className="h-48 overflow-auto pr-1">
            {messages.map((m,i) => (
              <div key={i} className={classNames('my-1 text-sm', m.role==='assistant'? 'text-gray-800':'text-blue-700')}>{m.text}</div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input className="flex-1 border rounded-xl px-3 py-2" value={input} onChange={e=>setInput(e.target.value)} placeholder="Escribe aquí..." />
            <button onClick={send} className="border rounded-xl px-3">Enviar</button>
          </div>
          <div className="mt-2 text-xs text-gray-500">Este agente es determinístico (sin conexión a APIs) y puede sugerir y añadir productos.</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {PRODUCTS.map(p => (
              <button key={p.id} onClick={()=>{ onAddToCart(p); track('agent_add_to_cart', { product: p.id }) }} className="text-xs border rounded-full px-2 py-1">Añadir {p.name.split(' ')[0]}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
function Catalog({ onOpenPDP, track }){
  useEffect(()=>{ PRODUCTS.forEach(p => track('product_impression', { id: p.id })) },[]);
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {PRODUCTS.map(p => (
        <ProductCard key={p.id} p={p} onClick={()=>{ track('product_click', { id:p.id }); onOpenPDP(p) }} />
      ))}
    </div>
  )
}
function RegularFlow({ track }){
  const [open, setOpen] = useState(null);
  const [cart, setCart] = useState([]);
  const [step, setStep] = useState('browse');
  function add(p){
    setCart(cs => { const ex = cs.find(x => x.id===p.id); if(ex) return cs.map(x => x.id===p.id? {...x, qty:x.qty+1} : x); return [...cs, { id: p.id, name: p.name, price: p.price, qty:1 }]; });
    track('add_to_cart', { id:p.id });
  }
  function remove(id){ setCart(cs => cs.filter(x => x.id!==id)); track('remove_from_cart', { id }) }
  function goCheckout(){ setStep('checkout'); track('begin_checkout', { items: cart.length }) }
  function pay(){ setStep('done'); track('purchase', { value: cart.reduce((s,i)=>s+i.price*i.qty,0), items: cart.length }) }
  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {step==='browse' && (<><h2 className="font-bold text-xl mb-3">Catálogo</h2><Catalog track={track} onOpenPDP={setOpen} /></>)}
          {step==='checkout' && <Checkout onPay={pay} />}
          {step==='done' && (
            <div className="border rounded-2xl p-6">
              <div className="text-2xl font-bold">¡Gracias por tu compra!</div>
              <div className="mt-2 text-gray-600">Flujo de pago simulado.</div>
              <button className="mt-4 border rounded-xl px-4 py-2" onClick={()=>{ setStep('browse'); setCart([]) }}>Volver al inicio</button>
            </div>
          )}
        </div>
        <div><Cart items={cart} onRemove={remove} onCheckout={goCheckout} /></div>
      </div>
      {open && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4" onClick={()=>setOpen(null)}>
          <div className="bg-white rounded-2xl p-4 max-w-3xl w-full" onClick={e=>e.stopPropagation()}>
            <button className="float-right text-sm" onClick={()=>setOpen(null)}>Cerrar</button>
            <PDP p={open} onAdd={()=>add(open)} />
          </div>
        </div>
      )}
    </div>
  )
}
function AgenticFlow({ track }){
  const [open, setOpen] = useState(null);
  const [cart, setCart] = useState([]);
  const [step, setStep] = useState('browse');
  const [suggested, setSuggested] = useState([]);
  function add(p){
    setCart(cs => { const ex = cs.find(x => x.id===p.id); if(ex) return cs.map(x => x.id===p.id? {...x, qty:x.qty+1} : x); return [...cs, { id: p.id, name: p.name, price: p.price, qty:1 }]; });
    track('add_to_cart', { id:p.id, source:'agentic_or_ui' })
  }
  function remove(id){ setCart(cs => cs.filter(x => x.id!==id)); track('remove_from_cart', { id }) }
  function goCheckout(){ setStep('checkout'); track('begin_checkout', { items: cart.length }) }
  function pay(){ setStep('done'); track('purchase', { value: cart.reduce((s,i)=>s+i.price*i.qty,0), items: cart.length }) }
  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {step==='browse' && (
            <>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-xl">Catálogo</h2>
                {suggested.length>0 && <div className="text-sm text-gray-600">Sugerencias del asistente: {suggested.map(p=>p.name).join(', ')}</div>}
              </div>
              <Catalog track={track} onOpenPDP={setOpen} />
            </>
          )}
          {step==='checkout' && <Checkout onPay={pay} />}
          {step==='done' && (
            <div className="border rounded-2xl p-6">
              <div className="text-2xl font-bold">¡Compra completada!</div>
              <div className="mt-2 text-gray-600">Con apoyo del asistente IA (simulado).</div>
              <button className="mt-4 border rounded-xl px-4 py-2" onClick={()=>{ setStep('browse'); setCart([]) }}>Volver al inicio</button>
            </div>
          )}
        </div>
        <div><Cart items={cart} onRemove={remove} onCheckout={goCheckout} /></div>
      </div>
      <AgentWidget track={track} onSuggest={setSuggested} onAddToCart={add} />
      {open && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4" onClick={()=>setOpen(null)}>
          <div className="bg-white rounded-2xl p-4 max-w-3xl w-full" onClick={e=>e.stopPropagation()}>
            <button className="float-right text-sm" onClick={()=>setOpen(null)}>Cerrar</button>
            <PDP p={open} onAdd={()=>add(open)} />
          </div>
        </div>
      )}
    </div>
  )
}
function computeKPIs(){
  const sessions = getAllSessions();
  const totalSessions = sessions.length;
  let productClicks = 0, impressions = 0, addToCart = 0, beginCheckout = 0, purchase = 0, totalDwell = 0;
  for(const s of sessions){
    const dwell = Math.max(0, Math.round((s.lastActivity - s.start)/1000));
    totalDwell += dwell;
    for(const e of s.events){
      if(e.type === 'product_impression') impressions++;
      if(e.type === 'product_click') productClicks++;
      if(e.type === 'add_to_cart') addToCart++;
      if(e.type === 'begin_checkout') beginCheckout++;
      if(e.type === 'purchase') purchase++;
    }
  }
  return {
    sessions: totalSessions,
    avgDwellSec: totalSessions ? Math.round(totalDwell/totalSessions) : 0,
    ctr: impressions ? +(productClicks / impressions * 100).toFixed(1) : 0,
    funnel: { impressions, productClicks, addToCart, beginCheckout, purchase }
  }
}
function KPIsPanel(){
  const [kpis, setKpis] = useState(computeKPIs());
  useEffect(()=>{ const id = setInterval(()=> setKpis(computeKPIs()), 1000); return () => clearInterval(id) },[]);
  const f = kpis.funnel;
  const conv1 = f.impressions? ((f.productClicks/f.impressions)*100).toFixed(1): '0.0';
  const conv2 = f.productClicks? ((f.addToCart/f.productClicks)*100).toFixed(1): '0.0';
  const conv3 = f.addToCart? ((f.beginCheckout/f.addToCart)*100).toFixed(1): '0.0';
  const conv4 = f.beginCheckout? ((f.purchase/f.beginCheckout)*100).toFixed(1): '0.0';
  return (
    <div id="kpis" className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-2xl font-bold mb-4">KPIs de la sesión (agregado local)</div>
      <div className="grid md:grid-cols-4 gap-4">
        <div className="border rounded-2xl p-4"><div className="text-sm text-gray-500">Sesiones</div><div className="text-3xl font-bold">{kpis.sessions}</div></div>
        <div className="border rounded-2xl p-4"><div className="text-sm text-gray-500">Tiempo promedio</div><div className="text-3xl font-bold">{kpis.avgDwellSec}s</div></div>
        <div className="border rounded-2xl p-4"><div className="text-sm text-gray-500">CTR (Catálogo → PDP)</div><div className="text-3xl font-bold">{kpis.ctr}%</div></div>
        <div className="border rounded-2xl p-4"><div className="text-sm text-gray-500">Compras</div><div className="text-3xl font-bold">{kpis.funnel.purchase}</div></div>
      </div>
      <div className="mt-6 border rounded-2xl p-4">
        <div className="font-semibold mb-2">Funnel</div>
        <div className="grid md:grid-cols-5 gap-4 text-center">
          <div className="p-3 border rounded-xl"><div className="text-xs text-gray-500">Impresiones</div><div className="text-xl font-bold">{f.impressions}</div></div>
          <div className="p-3 border rounded-xl"><div className="text-xs text-gray-500">Clicks a producto</div><div className="text-xl font-bold">{f.productClicks}</div><div className="text-xs text-gray-500">{conv1}%</div></div>
          <div className="p-3 border rounded-xl"><div className="text-xs text-gray-500">Add to cart</div><div className="text-xl font-bold">{f.addToCart}</div><div className="text-xs text-gray-500">{conv2}%</div></div>
          <div className="p-3 border rounded-xl"><div className="text-xs text-gray-500">Begin checkout</div><div className="text-xl font-bold">{f.beginCheckout}</div><div className="text-xs text-gray-500">{conv3}%</div></div>
          <div className="p-3 border rounded-xl"><div className="text-xs text-gray-500">Purchase</div><div className="text-xl font-bold">{f.purchase}</div><div className="text-xs text-gray-500">{conv4}%</div></div>
        </div>
        <div className="mt-3 text-xs text-gray-600">Tip: usa el botón "Exportar CSV" arriba para descargar los eventos crudos.</div>
      </div>
    </div>
  )
}

export default function App(){
  const [mode, setMode] = useState(() => {
    const q = new URLSearchParams(location.search);
    return q.get('mode') === 'agentic' ? 'agentic' : 'regular';
  });
  const { track } = useAnalytics(mode);
  useEffect(()=>{
    const url = new URL(location.href);
    url.searchParams.set('mode', mode);
    window.history.replaceState(null, '', url.toString());
  }, [mode]);
  return (
    <div>
      <Navbar mode={mode} onMode={setMode} />
      {mode==='regular' ? (<RegularFlow track={track} />) : (<AgenticFlow track={track} />)}
      <KPIsPanel />
      <div className="max-w-6xl mx-auto px-4 pb-12 text-sm text-gray-500">
        <div className="mt-8 border rounded-2xl p-4">
          <div className="font-semibold mb-2">Cómo usar esto para tu tesis</div>
          <ol className="list-decimal ml-4 grid gap-2">
            <li>Alterna "Regular / IA Agéntica" o usa <code>?mode=regular</code> / <code>?mode=agentic</code> en la URL.</li>
            <li>Realiza tareas: ver producto, añadir al carrito, pagar simulado.</li>
            <li>KPIs: panel en vivo y botón "Exportar CSV".</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
