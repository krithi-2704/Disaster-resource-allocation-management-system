import React, { useState, useEffect, useRef } from 'react';
import { 
  Layers, RotateCcw, Send, Package, TrendingUp, CheckCircle2, 
  Activity, ShieldAlert, Search, MapPin, Users, Check, X,
  LogOut, Lock, Mail, User, Compass, History, Clock, Phone,
  HeartHandshake, Building2, Radio, ArrowRight, ArrowLeft,
  ShieldCheck, LifeBuoy, Plus, Trash2, Edit3
} from 'lucide-react';

const API_BASE = "/api";

function CrisisGlobe() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let rotation = 0;

    const dots = [];
    const numDots = 280;
    const radius = 105;

    for (let i = 0; i < numDots; i++) {
      const phi = Math.acos(-1 + (2 * i) / numDots);
      const theta = Math.sqrt(numDots * Math.PI) * phi;
      dots.push({
        x: radius * Math.cos(theta) * Math.sin(phi),
        y: radius * Math.sin(theta) * Math.sin(phi),
        z: radius * Math.cos(phi),
        isHotspot: i % 18 === 0
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      rotation += 0.008;

      const grad = ctx.createRadialGradient(cx, cy, radius * 0.7, cx, cy, radius * 1.3);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.09)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.3, 0, Math.PI * 2);
      ctx.fill();

      dots.forEach((dot) => {
        const cosY = Math.cos(rotation);
        const sinY = Math.sin(rotation);
        const x1 = dot.x * cosY - dot.z * sinY;
        const z1 = dot.z * cosY + dot.x * sinY;

        const cosX = Math.cos(0.25);
        const sinX = Math.sin(0.25);
        const y2 = dot.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + dot.y * sinX;

        const scale = 300 / (300 + z2);
        const px = cx + x1 * scale;
        const py = cy + y2 * scale;
        const alpha = Math.max(0.12, (z2 + radius) / (2 * radius));

        ctx.beginPath();
        if (dot.isHotspot) {
          ctx.arc(px, py, 3.2 * scale, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(239, 68, 68, ${alpha})`;
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 8;
        } else {
          ctx.arc(px, py, 1.4 * scale, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(148, 163, 184, ${alpha * 0.75})`;
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return <canvas ref={canvasRef} width={280} height={260} className="w-full max-w-[240px] h-auto mx-auto" />;
}

function RotatingHands3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let angle = 0;

    const points = [];
    for (let t = 0; t <= Math.PI; t += 0.12) {
      for (let r = -22; r <= 22; r += 7) {
        points.push({
          x: Math.cos(t) * 48 - 25,
          y: Math.sin(t) * 32 + (r * 0.4),
          z: r + Math.sin(t * 2) * 12,
          hand: 'left'
        });
      }
    }
    for (let u = -80; u <= -25; u += 8) {
      for (let a = 0; a < Math.PI * 2; a += 0.6) {
        points.push({
          x: u,
          y: Math.sin(a) * 16 - (u * 0.15),
          z: Math.cos(a) * 16,
          hand: 'left_arm'
        });
      }
    }

    for (let t = 0; t <= Math.PI; t += 0.12) {
      for (let r = -22; r <= 22; r += 7) {
        points.push({
          x: -Math.cos(t) * 48 + 25,
          y: -Math.sin(t) * 32 + (r * 0.4),
          z: r - Math.sin(t * 2) * 12,
          hand: 'right'
        });
      }
    }
    for (let u = 25; u <= 80; u += 8) {
      for (let a = 0; a < Math.PI * 2; a += 0.6) {
        points.push({
          x: u,
          y: Math.sin(a) * 16 + (u * 0.15),
          z: Math.cos(a) * 16,
          hand: 'right_arm'
        });
      }
    }

    const embers = Array.from({ length: 30 }, () => ({
      x: (Math.random() - 0.5) * 120,
      y: (Math.random() - 0.5) * 100,
      z: (Math.random() - 0.5) * 80,
      speed: Math.random() * 0.02 + 0.01,
      size: Math.random() * 2 + 1
    }));

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      angle += 0.012;

      const glow = ctx.createRadialGradient(cx, cy, 15, cx, cy, 130);
      glow.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
      glow.addColorStop(0.5, 'rgba(239, 68, 68, 0.10)');
      glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, 0, Math.PI * 2);
      ctx.fill();

      const cosY = Math.cos(angle);
      const sinY = Math.sin(angle);
      const cosX = Math.cos(0.28);
      const sinX = Math.sin(0.28);

      const projected = points.map((p) => {
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;
        const scale = 260 / (260 + z2);
        return {
          px: cx + x1 * scale,
          py: cy + y2 * scale,
          z: z2,
          scale,
          hand: p.hand
        };
      }).sort((a, b) => b.z - a.z);

      ctx.lineWidth = 0.8;
      for (let i = 0; i < projected.length; i += 3) {
        const p1 = projected[i];
        if (p1.z > 35) continue;
        for (let j = i + 1; j < Math.min(i + 6, projected.length); j++) {
          const p2 = projected[j];
          const dist = Math.hypot(p1.px - p2.px, p1.py - p2.py);
          if (dist < 26) {
            ctx.strokeStyle = p1.hand.includes('left') 
              ? `rgba(251, 191, 36, ${Math.max(0.08, (1 - dist / 26) * 0.4)})`
              : `rgba(239, 68, 68, ${Math.max(0.08, (1 - dist / 26) * 0.4)})`;
            ctx.beginPath();
            ctx.moveTo(p1.px, p1.py);
            ctx.lineTo(p2.px, p2.py);
            ctx.stroke();
          }
        }
      }

      projected.forEach((p) => {
        const alpha = Math.max(0.18, (p.z + 60) / 120);
        ctx.beginPath();
        ctx.arc(p.px, p.py, (p.hand.includes('arm') ? 1.6 : 2.4) * p.scale, 0, Math.PI * 2);
        if (p.hand.includes('left')) {
          ctx.fillStyle = `rgba(251, 191, 36, ${alpha})`;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 8;
        } else {
          ctx.fillStyle = `rgba(248, 113, 113, ${alpha})`;
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 8;
        }
        ctx.fill();
      });

      embers.forEach((em) => {
        em.y -= em.speed * 18;
        if (em.y < -50) em.y = 50;
        const x1 = em.x * cosY - em.z * sinY;
        const z1 = em.z * cosY + em.x * sinY;
        const scale = 260 / (260 + z1);
        ctx.beginPath();
        ctx.arc(cx + x1 * scale, cy + em.y * scale, em.size * scale, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.8)';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = 6;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center p-3">
      <canvas ref={canvasRef} width={320} height={320} className="w-full max-w-[280px] h-auto drop-shadow-2xl" />
      <div className="text-center mt-1 space-y-1">
        <p className="text-xs font-semibold tracking-wide text-amber-300 italic">
          �When disaster strikes, help should never be far away.�
        </p>
        <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">
          3D Rescue Coordination Emblem
        </p>
      </div>
    </div>
  );
}

const SLIDES = [
  {
    url: "https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1000&q=80",
    title: "Flood Evacuation & Water Rescue Squads",
    tag: "High-Priority Response"
  },
  {
    url: "https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1000&q=80",
    title: "Essential Sustenance & Food Distribution",
    tag: "Warehouse Allocation"
  },
  {
    url: "https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1000&q=80",
    title: "Medical Trauma & Emergency First-Aid Camps",
    tag: "Emergency Healthcare"
  },
  {
    url: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=1000&q=80",
    title: "Relief Coordination & Field Base Operations",
    tag: "State Headquarters"
  }
];

function RescueSlideshow() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full h-[360px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl group">
      {SLIDES.map((slide, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            idx === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
          }`}
          style={{ transition: 'opacity 1s ease-in-out, transform 6s ease-out' }}
        >
          <img src={slide.url} alt={slide.title} className="w-full h-full object-cover brightness-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 space-y-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-red-600/80 text-white backdrop-blur">
              {slide.tag}
            </span>
            <h3 className="text-base font-bold text-white tracking-wide">{slide.title}</h3>
          </div>
        </div>
      ))}
      <div className="absolute top-4 right-4 flex space-x-1.5 z-10">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentSlide(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === currentSlide ? 'w-6 bg-red-500' : 'w-2 bg-slate-600/70 hover:bg-slate-400'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authRole, setAuthRole] = useState('field_team');
  const [authError, setAuthError] = useState('');

  const [requests, setRequests] = useState([]);
  const [inventory, setInventory] = useState(null);
  const [allocationPlan, setAllocationPlan] = useState([]);
  const [historicalAllocations, setHistoricalAllocations] = useState([]);
  const [locationDivisions, setLocationDivisions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [adminSubTab, setAdminSubTab] = useState('live'); // 'live' | 'inventory_manage' | 'history'

  // Field Form State (Multi-Resource Builder)
  const [selectedDivision, setSelectedDivision] = useState('Mysuru Division');
  const [selectedDistrict, setSelectedDistrict] = useState('Kodagu (Madikeri)');
  const [peopleAffected, setPeopleAffected] = useState('500');
  const [demandItems, setDemandItems] = useState([
    { resource: 'Water Bottles (Pallets)', qty: 500 },
    { resource: 'First Aid Trauma Kits', qty: 100 }
  ]);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  // Admin Restock Modal State
  const [restockItem, setRestockItem] = useState(null);
  const [restockQty, setRestockQty] = useState('');

  const fetchData = async () => {
    try {
      const [reqRes, invRes, locRes] = await Promise.all([
        fetch(`${API_BASE}/requests`),
        fetch(`${API_BASE}/inventory`),
        fetch(`${API_BASE}/locations`)
      ]);
      if (reqRes.ok && invRes.ok && locRes.ok) {
        const reqData = await reqRes.json();
        const invData = await invRes.json();
        const locData = await locRes.json();
        setRequests(reqData.requests || []);
        setHistoricalAllocations(reqData.historical_allocations || []);
        setInventory(invData.root || null);
        setLocationDivisions(locData.divisions || []);
      }
    } catch (err) {
      console.error("Backend connection error:", err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3500);
    return () => clearInterval(interval);
  }, []);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);

    const endpoint = authMode === 'login' ? '/auth/login' : '/auth/register';
    const payload = authMode === 'login' 
      ? { email: authEmail, password: authPassword }
      : { name: authName, email: authEmail, password: authPassword, role: authRole };

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        setAuthPassword('');
        setCurrentPage('app');
      } else {
        setAuthError(data.detail || 'Authentication failed');
      }
    } catch (err) {
      setAuthError('Backend connection error. Ensure uvicorn server is running in Terminal 1.');
    }
    setLoading(false);
  };

  // Multi-item field helpers
  const handleAddDemandRow = () => {
    setDemandItems([...demandItems, { resource: 'Ready-to-Eat MRE Packets', qty: 250 }]);
  };

  const handleRemoveDemandRow = (index) => {
    if (demandItems.length <= 1) return;
    setDemandItems(demandItems.filter((_, i) => i !== index));
  };

  const handleUpdateDemandRow = (index, field, value) => {
    const updated = [...demandItems];
    updated[index][field] = field === 'qty' ? parseInt(value) || 0 : value;
    setDemandItems(updated);
  };

  const handleFieldSubmit = async (e) => {
    e.preventDefault();
    const pop = parseInt(peopleAffected);

    if (!selectedDistrict) {
      setFeedback({ type: 'error', msg: 'Please select a district.' });
      return;
    }
    if (isNaN(pop) || pop <= 0) {
      setFeedback({ type: 'error', msg: 'Please enter a valid population number (> 0).' });
      return;
    }
    if (demandItems.some(it => it.qty <= 0)) {
      setFeedback({ type: 'error', msg: 'All requested item quantities must be greater than zero.' });
      return;
    }

    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch(`${API_BASE}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          area_name: selectedDistrict,
          district: selectedDivision,
          people_affected: pop,
          items: demandItems
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', msg: `Submission failed: ${data.detail || 'Server error'}` });
      } else {
        setFeedback({
          type: data.action === 'CREATED_NEW' ? 'create' : 'update',
          msg: `${data.action === 'CREATED_NEW' ? '?? New Multi-Resource Report Logged' : '?? Updated Existing District Chain'}: ${data.area} (${data.total_items} items requested | Calculated Priority Score: ${data.severity_score} pts)`
        });
        fetchData();
      }
    } catch (err) {
      setFeedback({ type: 'error', msg: 'Connection error: Backend not responding on port 8000.' });
    }
    setLoading(false);
  };

  const handleUndo = async () => {
    try {
      const res = await fetch(`${API_BASE}/undo`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setFeedback({
          type: 'undo',
          msg: `?? Reverted latest submission for ${data.reverted_area} via Action Stack`
        });
        fetchData();
      } else {
        setFeedback({ type: 'error', msg: data.detail || 'Nothing to undo.' });
      }
    } catch (err) {
      setFeedback({ type: 'error', msg: 'Undo command failed.' });
    }
  };

  const handleDecision = async (area_name, action) => {
    try {
      await fetch(`${API_BASE}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ area_name, action })
      });
      fetchData();
    } catch (err) {
      console.error("Decision failed:", err);
    }
  };

  const handleAllocate = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/allocate`, { method: 'POST' });
      const data = await res.json();
      setAllocationPlan(data.allocation_plan || []);
      fetchData();
    } catch (err) {
      console.error("Allocation failed:", err);
    }
    setLoading(false);
  };

  // Admin Restock Submission
  const handleRestockSubmit = async (e) => {
    e.preventDefault();
    if (!restockItem || restockQty === '') return;
    try {
      const res = await fetch(`${API_BASE}/inventory/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          item_name: restockItem.name,
          new_quantity: parseInt(restockQty)
        })
      });
      if (res.ok) {
        setRestockItem(null);
        setRestockQty('');
        fetchData();
      }
    } catch (err) {
      console.error("Restock failed:", err);
    }
  };

  const getInventoryItems = (node) => {
    if (!node) return [];
    let items = [];
    if (node.qty !== null && node.qty !== undefined) {
      items.push({ name: node.name, qty: node.qty });
    }
    if (node.children) {
      node.children.forEach(c => {
        items = items.concat(getInventoryItems(c));
      });
    }
    return items;
  };

  const inventoryList = getInventoryItems(inventory);
  const filteredRequests = requests.filter(r => 
    r.area.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeDivisionDistricts = locationDivisions.find(d => d.division === selectedDivision)?.districts || [];

  const PublicNavbar = () => (
    <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 sticky top-0 z-50">
      <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setCurrentPage('home')}>
        <div className="p-2.5 bg-red-950/60 border border-red-800/80 rounded-xl shadow-lg shadow-red-950/40">
          <ShieldAlert className="w-6 h-6 text-red-500" />
        </div>
        <div>
          <h1 className="text-base font-black tracking-wider text-white uppercase">
            Disaster Resource Allocation Management System
          </h1>
          <p className="text-[11px] text-slate-400 font-medium">Karnataka State Relief Coordination Network</p>
        </div>
      </div>

      <nav className="flex items-center space-x-1 sm:space-x-3 text-xs font-semibold">
        <button
          onClick={() => setCurrentPage('home')}
          className={`px-3 py-1.5 rounded-lg transition ${
            currentPage === 'home' ? 'text-white bg-slate-800' : 'text-slate-400 hover:text-white'
          }`}
        >
          Home
        </button>
        <button
          onClick={() => setCurrentPage('contact')}
          className={`px-3 py-1.5 rounded-lg transition ${
            currentPage === 'contact' ? 'text-white bg-slate-800' : 'text-slate-400 hover:text-white'
          }`}
        >
          Contact & Helplines
        </button>

        <div className="h-4 w-px bg-slate-800 mx-2" />

        <button
          onClick={() => { setAuthMode('login'); setCurrentPage('auth'); }}
          className="px-4 py-1.5 rounded-lg text-slate-200 hover:text-white bg-slate-900 border border-slate-700 transition font-bold"
        >
          Sign In
        </button>
        <button
          onClick={() => { setAuthMode('register'); setCurrentPage('auth'); }}
          className="px-4 py-1.5 rounded-lg text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-950/50 transition font-bold"
        >
          Register
        </button>
      </nav>
    </header>
  );

  // VIEW 1: PUBLIC HOMEPAGE
  if (currentPage === 'home' && !currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-red-500 selection:text-white">
        <PublicNavbar />

        <main className="flex-1 max-w-7xl mx-auto px-6 py-10 flex flex-col space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-red-950/50 border border-red-800/60 rounded-full text-xs font-semibold text-red-400">
                <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                State Emergency Operations Centre Active
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                Rapid Disaster Relief. <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-amber-400 to-amber-200">
                  Precision Resource Allocation.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                When natural catastrophes strike, relief organizations face extreme chaos and resource scarcity. 
                Our system coordinates authorized field response teams, manages multi-item resource requests, 
                and uses verified decision models to distribute supplies to the most critical zones first.
              </p>

              <div className="pt-2">
                <RescueSlideshow />
              </div>

              <div className="pt-2 flex flex-wrap gap-4 items-center">
                <button
                  onClick={() => { setAuthMode('login'); setCurrentPage('auth'); }}
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition shadow-xl shadow-red-950/60 flex items-center gap-2"
                >
                  Enter Operational Portals <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage('contact')}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold text-xs uppercase tracking-widest rounded-xl border border-slate-800 transition"
                >
                  Emergency Helplines & Contacts
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-center items-center">
              <div className="w-full bg-slate-900/60 border border-slate-800/90 backdrop-blur-xl rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                <div className="border-b border-slate-800 pb-3 mb-2 flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-300">
                    Humanity & Rescue Operations
                  </span>
                </div>

                <RotatingHands3D />

                <div className="mt-4 p-3.5 bg-slate-950/70 border border-slate-850 rounded-2xl text-xs text-slate-400 space-y-2">
                  <p className="font-semibold text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Multi-Resource Field Coordination
                  </p>
                  <p className="text-[11px] leading-relaxed">
                    Field response squads can request comprehensive relief packages (Food, Trauma Medical, Oxygen, Tents, Rescue Boats) in a single assessment, prioritized automatically across all 31 districts.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-slate-850 bg-slate-950 py-6 text-center text-xs text-slate-500">
          <p>Disaster Resource Allocation Management System � State Operations Centre Bengaluru</p>
        </footer>
      </div>
    );
  }

  // VIEW 2: CONTACT PAGE
  if (currentPage === 'contact' && !currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased">
        <PublicNavbar />
        <main className="flex-1 max-w-4xl mx-auto px-6 py-12 space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-black text-white uppercase">State Emergency Helplines</h1>
            <p className="text-sm text-slate-400">Direct Communication Channels with Disaster Response Squads</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
                <Phone className="w-4 h-4" /> State Disaster Helpline
              </div>
              <p className="text-2xl font-black font-mono text-white">1070 <span className="text-xs font-normal text-slate-400">(Toll Free)</span></p>
              <p className="text-xs text-slate-400">24x7 State Emergency Operations Centre</p>
            </div>

            <div className="p-5 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Building2 className="w-4 h-4" /> District Control Helpline
              </div>
              <p className="text-2xl font-black font-mono text-white">1077 <span className="text-xs font-normal text-slate-400">(Local District)</span></p>
              <p className="text-xs text-slate-400">Direct dispatch to local district commissioners</p>
            </div>

            <div className="p-5 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
                <Mail className="w-4 h-4" /> Operations Email
              </div>
              <p className="text-base font-bold font-mono text-white">relief.ops@karnataka.gov.in</p>
              <p className="text-xs text-slate-400">Official coordination and supply requisition</p>
            </div>

            <div className="p-5 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <MapPin className="w-4 h-4" /> State Headquarters
              </div>
              <p className="text-xs text-white leading-relaxed">
                State Disaster Management Authority, Multi-Storeyed Building, Dr. B.R. Ambedkar Veedhi, Bengaluru - 560001
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // VIEW 3: AUTH MODAL
  if (currentPage === 'auth' && !currentUser) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-6 relative">
        <div className="absolute top-6 left-6">
          <button
            onClick={() => setCurrentPage('home')}
            className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-2 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 text-red-500" /> Back to Homepage
          </button>
        </div>

        <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 backdrop-blur-xl rounded-2xl p-7 shadow-2xl z-10">
          <div className="text-center space-y-2 mb-4">
            <div className="inline-flex p-2.5 bg-red-950/60 border border-red-800/80 rounded-2xl mb-1">
              <ShieldAlert className="w-7 h-7 text-red-500" />
            </div>
            <h1 className="text-lg font-black tracking-wider uppercase text-white">
              {authMode === 'login' ? 'Portal Authentication' : 'Create Operational Account'}
            </h1>
            <p className="text-xs text-slate-400">Disaster Resource Allocation Management System</p>
            
            <div className="py-1">
              <CrisisGlobe />
            </div>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800 text-xs text-red-300 font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-3.5">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Unit / Officer Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g., Kodagu Response Unit 01"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Official Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  placeholder="name@karnataka.gov.in"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 transition font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="��������"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-red-500 transition font-mono"
                />
              </div>
            </div>

            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Operational Role</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAuthRole('field_team')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider border transition ${
                      authRole === 'field_team' ? 'bg-red-600/30 border-red-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Field Response Team
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthRole('admin')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider border transition ${
                      authRole === 'admin' ? 'bg-red-600/30 border-red-500 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    State Admin HQ
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest py-3 rounded-lg transition shadow-lg shadow-red-950/60 mt-1"
            >
              {loading ? 'Authenticating...' : authMode === 'login' ? 'Sign In to Portal' : 'Register Account'}
            </button>
          </form>

          <div className="mt-5 pt-3 border-t border-slate-800 text-center">
            <button
              onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}
              className="text-xs text-slate-400 hover:text-white transition"
            >
              {authMode === 'login' ? "Need an account? Register here" : "Already registered? Sign in"}
            </button>
          </div>

          <div className="mt-3 p-3 bg-slate-950/60 rounded-lg border border-slate-850 text-[11px] text-slate-400 space-y-1">
            <p className="font-bold text-slate-300">Quick Credentials:</p>
            <p>Admin: <span className="font-mono text-slate-200">admin@karnataka.gov.in</span> / <span className="font-mono text-slate-200">admin123</span></p>
            <p>Field Team: <span className="font-mono text-slate-200">team.kodagu@kndrf.gov.in</span> / <span className="font-mono text-slate-200">team123</span></p>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 4: AUTHENTICATED DASHBOARDS
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased">
      {/* Top Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur px-6 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-red-950/60 border border-red-800/80 rounded-lg">
            <ShieldAlert className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-widest text-white uppercase flex items-center gap-2">
              Disaster Resource Allocation Management System
              <span className="text-[10px] bg-red-600/30 text-red-400 px-2 py-0.5 rounded border border-red-500/40 font-mono">
                {currentUser.role === 'admin' ? 'STATE HQ ADMIN' : 'FIELD RESPONSE SQUAD'}
              </span>
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">Logged in as: {currentUser.name} ({currentUser.badge})</p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => { setCurrentUser(null); setCurrentPage('home'); }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 p-6 grid grid-cols-1 xl:grid-cols-4 gap-6 max-w-7xl mx-auto w-full">
        
        {/* Left Column: Warehouse Inventory Tree */}
        <section className="xl:col-span-1 space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
            <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
              <div>
                <h2 className="text-xs font-bold tracking-widest text-slate-300 uppercase flex items-center gap-2">
                  <Package className="w-4 h-4 text-slate-400" /> State Warehouse Stock
                </h2>
                <p className="text-[10px] text-slate-500">Live Inventory Reserves</p>
              </div>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {inventoryList.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`p-2.5 rounded-lg border text-xs flex justify-between items-center transition ${
                    item.qty === 0 
                      ? 'border-red-900/60 bg-red-950/25 text-red-400' 
                      : item.qty < 300 
                      ? 'border-amber-900/60 bg-amber-950/25 text-amber-300' 
                      : 'border-slate-800 bg-slate-900/60 text-slate-200'
                  }`}
                >
                  <span className="font-semibold">{item.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-[11px]">
                      {item.qty} units
                    </span>
                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => { setRestockItem(item); setRestockQty(item.qty.toString()); }}
                        className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
                        title="Restock / Adjust Stock"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right Section: Role-Specific Operational Board */}
        <section className="xl:col-span-3 space-y-6">
          
          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl shadow-sm">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-red-500" /> Active Disaster Zones
              </p>
              <p className="text-2xl font-black text-white mt-1 font-mono">{requests.length}</p>
              <p className="text-[10px] text-slate-500">Persisted Real-Time Records</p>
            </div>
            <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl shadow-sm">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-amber-500" /> Max Severity Index
              </p>
              <p className="text-2xl font-black text-amber-400 mt-1 font-mono">
                {requests[0]?.severity_score || 0} <span className="text-xs font-normal text-slate-400">pts</span>
              </p>
              <p className="text-[10px] text-slate-500">Calculated from Route Distance & Demand</p>
            </div>
            <div className="bg-slate-900/40 border border-slate-800 p-4 rounded-xl shadow-sm">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-4 h-4 text-green-500" /> Dispatches Logged
              </p>
              <p className="text-2xl font-black text-green-400 mt-1 font-mono">
                {historicalAllocations.length}
              </p>
              <p className="text-[10px] text-slate-500">Permanent Audit History</p>
            </div>
          </div>

          {/* FIELD RESPONSE TEAM PORTAL (With Multi-Resource Builder) */}
          {currentUser.role === 'field_team' && (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
                    <Send className="w-4 h-4 text-red-500" /> Submit Multi-Resource Situational Report
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Select Karnataka district and specify all required relief items in a single assessment.
                  </p>
                </div>
                <button
                  onClick={handleUndo}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border border-slate-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Undo Last Action
                </button>
              </div>

              {feedback && (
                <div className={`p-3.5 rounded-xl text-xs font-semibold ${
                  feedback.type === 'error' ? 'bg-red-950/60 border border-red-800 text-red-300' :
                  feedback.type === 'undo' ? 'bg-purple-950/60 border border-purple-800 text-purple-300' :
                  feedback.type === 'update' ? 'bg-amber-950/60 border border-amber-800 text-amber-300' :
                  'bg-green-950/60 border border-green-800 text-green-300'
                }`}>
                  {feedback.msg}
                </div>
              )}

              <form onSubmit={handleFieldSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Administrative Division
                    </label>
                    <select
                      value={selectedDivision}
                      onChange={(e) => {
                        setSelectedDivision(e.target.value);
                        const div = locationDivisions.find(d => d.division === e.target.value);
                        if (div && div.districts.length > 0) setSelectedDistrict(div.districts[0]);
                      }}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-red-500 transition"
                    >
                      {locationDivisions.map((div, i) => (
                        <option key={i} value={div.division}>{div.division}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-red-500" /> Affected District
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-red-500 transition font-semibold"
                    >
                      {activeDivisionDistricts.map((dist, i) => (
                        <option key={i} value={dist}>{dist}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Affected Population
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g., 850"
                      value={peopleAffected}
                      onChange={(e) => setPeopleAffected(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-red-500 transition font-mono"
                    />
                  </div>
                </div>

                {/* Multi-Resource Builder Box */}
                <div className="bg-slate-950/70 border border-slate-850 p-4 rounded-xl space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-red-500" /> Requisitioned Resource Packages
                    </span>
                    <button
                      type="button"
                      onClick={handleAddDemandRow}
                      className="flex items-center gap-1 px-2.5 py-1 bg-red-600/30 hover:bg-red-600/50 text-red-400 border border-red-500/40 rounded text-xs font-bold transition"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Another Resource
                    </button>
                  </div>

                  {demandItems.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-3 items-center">
                      <div className="col-span-7">
                        <select
                          value={item.resource}
                          onChange={(e) => handleUpdateDemandRow(idx, 'resource', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-500"
                        >
                          {inventoryList.map((inv, i) => (
                            <option key={i} value={inv.name}>{inv.name}</option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-4">
                        <input
                          type="number"
                          required
                          min="1"
                          placeholder="Quantity"
                          value={item.qty}
                          onChange={(e) => handleUpdateDemandRow(idx, 'qty', e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                        />
                      </div>

                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          disabled={demandItems.length <= 1}
                          onClick={() => handleRemoveDemandRow(idx)}
                          className="p-2 text-slate-500 hover:text-red-400 disabled:opacity-30 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest py-3 rounded-lg transition shadow-lg shadow-red-950/60"
                >
                  {loading ? 'Processing Transmission...' : 'Transmit Assessment to State HQ'}
                </button>
              </form>
            </div>
          )}

          {/* STATE HQ ADMIN DASHBOARD */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
            {currentUser.role === 'admin' && (
              <div className="flex border-b border-slate-800 pb-3 justify-between items-center">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setAdminSubTab('live')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition ${
                      adminSubTab === 'live' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white bg-slate-900'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" /> Prioritized Live Stream
                  </button>
                  <button
                    onClick={() => setAdminSubTab('history')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition ${
                      adminSubTab === 'history' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white bg-slate-900'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" /> Allocation History Log
                  </button>
                </div>

                {adminSubTab === 'live' && (
                  <button
                    onClick={handleAllocate}
                    disabled={loading || requests.length === 0}
                    className="bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition shadow-lg shadow-red-950/50"
                  >
                    Run Greedy Allocation Engine
                  </button>
                )}
              </div>
            )}

            {/* SubTab 1: Live Sorted Requests */}
            {adminSubTab === 'live' && (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h2 className="text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
                      <Layers className="w-4 h-4 text-red-500" /> Prioritized Crisis Request Stream
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Sorted dynamically by severity and road access metrics
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-3" />
                    <input
                      type="text"
                      placeholder="Filter district..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-2 py-1.5 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                        <th className="py-3 px-3">Location</th>
                        <th className="py-3 px-3 text-right">Population</th>
                        <th className="py-3 px-3 text-center">Severity</th>
                        <th className="py-3 px-3">Requisitioned Packages</th>
                        <th className="py-3 px-3">Status</th>
                        {currentUser.role === 'admin' && <th className="py-3 px-3 text-right">Admin Review</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {filteredRequests.map((req, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/60 transition">
                          <td className="py-3 px-3 font-semibold text-white">
                            {req.area}
                            <span className="block text-[10px] text-slate-500 font-mono mt-0.5 truncate max-w-xs">{req.history_summary}</span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-slate-300">{req.people.toLocaleString()}</td>
                          <td className="py-3 px-3 text-center">
                            <span className={`inline-block font-mono font-bold px-2.5 py-0.5 rounded text-[11px] ${
                              req.severity_score >= 500 ? 'bg-red-950/60 text-red-400 border border-red-800' :
                              req.severity_score >= 200 ? 'bg-amber-950/60 text-amber-400 border border-amber-800' :
                              'bg-green-950/60 text-green-400 border border-green-800'
                            }`}>
                              {req.severity_score} pts
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-200">
                            {req.items && req.items.map((it, i) => (
                              <span key={i} className="inline-block bg-slate-950 px-2 py-0.5 rounded mr-1 mb-1 border border-slate-800 text-[11px]">
                                {it.qty}x {it.resource}
                              </span>
                            ))}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              req.decision === 'APPROVED' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800' :
                              req.decision === 'REJECTED' ? 'bg-red-950/60 text-red-400 border border-red-800' :
                              req.decision === 'DISPATCHED' ? 'bg-blue-950/60 text-blue-400 border border-blue-800' :
                              'bg-amber-950/60 text-amber-400 border border-amber-800'
                            }`}>
                              {req.decision}
                            </span>
                          </td>
                          {currentUser.role === 'admin' && (
                            <td className="py-3 px-3 text-right">
                              <div className="inline-flex space-x-1.5">
                                <button
                                  onClick={() => handleDecision(req.area, 'APPROVE')}
                                  className="p-1 bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-400 border border-emerald-800 rounded transition"
                                  title="Approve Request"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDecision(req.area, 'REJECT')}
                                  className="p-1 bg-red-950/60 hover:bg-red-900/80 text-red-400 border border-red-800 rounded transition"
                                  title="Reject Request"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                      {filteredRequests.length === 0 && (
                        <tr>
                          <td colSpan={currentUser.role === 'admin' ? 6 : 5} className="text-center py-6 text-slate-500">
                            No active requests recorded in the system.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* SubTab 2: Historical Allocation Review */}
            {adminSubTab === 'history' && (
              <div>
                <div className="border-b border-slate-800 pb-3 mb-3">
                  <h2 className="text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
                    <History className="w-4 h-4 text-green-500" /> Historical Allocation & Dispatch Log
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Permanent audit record of all past resource dispatches and quantities.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 px-3">Timestamp</th>
                        <th className="py-2.5 px-3">Location</th>
                        <th className="py-2.5 px-3">Resource Demanded</th>
                        <th className="py-2.5 px-3 text-right">Allocated Qty</th>
                        <th className="py-2.5 px-3">Dispatch Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850 font-mono">
                      {historicalAllocations.map((hist, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/60 transition">
                          <td className="py-2.5 px-3 text-slate-400 text-[11px]">{hist.timestamp}</td>
                          <td className="py-2.5 px-3 font-sans font-semibold text-white">{hist.area}</td>
                          <td className="py-2.5 px-3">{hist.requested_qty}x {hist.resource}</td>
                          <td className="py-2.5 px-3 text-right font-bold text-white">{hist.allocated_qty}</td>
                          <td className="py-2.5 px-3 font-sans">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              hist.status.includes('FULLY') ? 'bg-green-950/60 text-green-400 border border-green-800' :
                              hist.status.includes('PARTIALLY') ? 'bg-amber-950/60 text-amber-400 border border-amber-800' :
                              'bg-red-950/60 text-red-400 border border-red-800'
                            }`}>
                              {hist.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {historicalAllocations.length === 0 && (
                        <tr>
                          <td colSpan="5" className="text-center py-6 text-slate-500 font-sans">
                            No allocations logged yet. Run the Greedy Allocation Engine to generate dispatches.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Greedy Allocation Results */}
          {allocationPlan.length > 0 && (
            <div className="bg-slate-900/40 border border-red-900/60 rounded-2xl p-5 shadow-sm space-y-3 animate-in fade-in">
              <div className="border-b border-slate-800 pb-3">
                <h2 className="text-sm font-bold tracking-wider text-red-400 uppercase flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" /> Multi-Item Greedy Allocation Results
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Supplies distributed to highest-priority sectors until state inventory is exhausted.
                </p>
              </div>

              <div className="space-y-3">
                {allocationPlan.map((areaPlan, idx) => (
                  <div key={idx} className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-white">{areaPlan.area}</span>
                      <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-800">
                        Priority: {areaPlan.severity_score} pts
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                      {areaPlan.items.map((it, i) => (
                        <div key={i} className="p-2 rounded bg-slate-900 border border-slate-800 text-xs font-mono">
                          <p className="font-semibold text-slate-300 truncate">{it.resource}</p>
                          <div className="flex justify-between items-center pt-1">
                            <span>Req: {it.requested_qty} | <strong className="text-white">Alloc: {it.allocated_qty}</strong></span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              it.status.includes('FULLY') ? 'bg-green-950/60 text-green-400 border border-green-800' :
                              it.status.includes('PARTIALLY') ? 'bg-amber-950/60 text-amber-400 border border-amber-800' :
                              'bg-red-950/60 text-red-400 border border-red-800'
                            }`}>
                              {it.status.split(' ')[0]}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </section>
      </main>

      {/* Admin Restock Modal */}
      {restockItem && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-amber-400" /> Restock Warehouse Item
            </h3>
            <p className="text-xs text-slate-400">
              Update inventory stock count for <strong className="text-white">{restockItem.name}</strong>.
            </p>

            <form onSubmit={handleRestockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">New Total Quantity</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-red-500 font-mono"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRestockItem(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition"
                >
                  Save Stock Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
