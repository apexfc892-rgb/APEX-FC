import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import { ArrowUpRight, ShieldCheck, Users, Menu, X, Trophy, Instagram, Mail, LogIn, LogOut, Trash2, Search, CheckCircle2, AlertCircle, ChevronDown } from 'lucide-react';
import './styles.css';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const positions = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'];
const sizes = ['S', 'M', 'L', 'XL', 'XXL'];

function App() {
  const [players, setPlayers] = useState([]);
  const [form, setForm] = useState({ full_name: '', age: '', jersey_number: '', position: 'Midfielder', shirt_size: 'M' });
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminRows, setAdminRows] = useState([]);
  const [query, setQuery] = useState('');
  const configured = Boolean(supabase);

  async function loadRoster() {
    if (!supabase) return;
    const { data, error } = await supabase.from('public_roster').select('*').order('jersey_number', { ascending: true });
    if (!error) setPlayers(data || []);
  }
  async function loadAdminRows() {
    if (!supabase || !session) return;
    const { data, error } = await supabase.from('players').select('*').order('created_at', { ascending: false });
    if (error) setNotice({ type: 'error', text: error.message }); else setAdminRows(data || []);
  }
  useEffect(() => {
    loadRoster();
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => listener.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (session) loadAdminRows(); else setAdminRows([]); }, [session]);

  const filteredPlayers = useMemo(() => players.filter(p => `${p.full_name} ${p.position} ${p.jersey_number}`.toLowerCase().includes(query.toLowerCase())), [players, query]);
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }));
  const showNotice = (type, text) => { setNotice({ type, text }); window.setTimeout(() => setNotice(null), 5000); };

  async function registerPlayer(event) {
    event.preventDefault();
    if (!configured) return showNotice('error', 'Website setup is not complete yet. Follow the setup guide to connect the database.');
    const age = Number(form.age), number = Number(form.jersey_number);
    if (!form.full_name.trim() || !Number.isInteger(age) || age < 5 || age > 99 || !Number.isInteger(number) || number < 1 || number > 99) return showNotice('error', 'Enter a name, age from 5–99 and jersey number from 1–99.');
    setBusy(true);
    const { error } = await supabase.from('players').insert([{ ...form, full_name: form.full_name.trim(), age, jersey_number: number }]);
    setBusy(false);
    if (error) return showNotice('error', error.code === '23505' ? 'That jersey number is already taken. Please choose another.' : error.message);
    setForm({ full_name: '', age: '', jersey_number: '', position: 'Midfielder', shirt_size: 'M' });
    showNotice('success', 'Registration received! Welcome to APEX_FC.');
    loadRoster();
  }
  async function adminLogin(event) {
    event.preventDefault();
    if (!supabase) return showNotice('error', 'Connect Supabase first using the setup guide.');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) showNotice('error', error.message); else { setPassword(''); showNotice('success', 'Signed in.'); }
  }
  async function removePlayer(id) {
    if (!window.confirm('Delete this player registration? This cannot be undone.')) return;
    const { error } = await supabase.from('players').delete().eq('id', id);
    if (error) showNotice('error', error.message); else { showNotice('success', 'Player deleted.'); loadAdminRows(); loadRoster(); }
  }
  async function signOut() { await supabase.auth.signOut(); setSession(null); }

  return <>
    <header className="topbar"><a href="#home" className="brand"><span className="brand-mark">A</span><span>APEX<span className="green">_FC</span><small>OFFICIAL FOOTBALL CLUB</small></span></a>
      <nav className={menuOpen ? 'nav open' : 'nav'}><a onClick={() => setMenuOpen(false)} href="#home">Home</a><a onClick={() => setMenuOpen(false)} href="#about">About</a><a onClick={() => setMenuOpen(false)} href="#players">Players</a><a onClick={() => setMenuOpen(false)} href="#register">Register</a><button className="nav-admin" onClick={() => { setAdminOpen(true); setMenuOpen(false); }}> <ShieldCheck size={16}/> Admin</button></nav>
      <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>
    <main>
      <section className="hero" id="home"><div className="hero-overlay"/><div className="hero-content"><div className="eyebrow"><span/> THE HOME OF AMBITION</div><h1>RISE ABOVE.<br/><em>PLAY BEYOND.</em></h1><p>One team. One dream. One family. We play with passion, discipline and determination.</p><div className="hero-actions"><a className="btn primary" href="#register">Join the squad <ArrowUpRight size={18}/></a><a className="btn ghost" href="#players">Meet the players</a></div><div className="hero-foot"><span><Trophy size={17}/> BUILT ON TEAMWORK</span><span>EST. 2026</span></div></div><div className="hero-tag">APEX<br/><b>FC</b></div></section>
      <section className="ticker"><div>PASSION <b>✳</b> DISCIPLINE <b>✳</b> TEAMWORK <b>✳</b> RESPECT <b>✳</b> PASSION <b>✳</b> DISCIPLINE <b>✳</b> TEAMWORK <b>✳</b> RESPECT</div></section>
      <section className="intro section" id="about"><div className="section-kicker">01 / WHO WE ARE</div><div className="intro-grid"><h2>MORE THAN<br/>A <span>CLUB.</span></h2><div><p className="lead">We are APEX_FC — a team united by the love of football and the drive to get better every day.</p><p className="muted">Our club is built on commitment, respect and the belief that every player has something to bring to the team. Train hard, support each other and enjoy the game.</p><a className="text-link" href="#register">Become part of the team <ArrowUpRight size={17}/></a></div></div><div className="stats"><div><strong>{players.length.toString().padStart(2,'0')}</strong><span>PUBLIC ROSTER</span></div><div><strong>01</strong><span>UNITED TEAM</span></div><div><strong>∞</strong><span>AMBITION</span></div></div></section>
      <section className="roster-section section" id="players"><div className="section-head"><div><div className="section-kicker">02 / THE SQUAD</div><h2>MEET THE <span>TEAM.</span></h2></div><div className="roster-count"><Users size={18}/><b>{players.length}</b> PLAYERS</div></div><div className="roster-toolbar"><p className="muted">Every number has a name. Every player has a place.</p><label className="search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search players"/></label></div>
        {!configured ? <div className="empty-state"><Users size={28}/><h3>THE SQUAD IS GETTING READY</h3><p>Connect the club database to publish player registrations here.</p></div> : filteredPlayers.length ? <div className="player-grid">{filteredPlayers.map(player => <article className="player-card" key={player.id}><div className="player-number">{String(player.jersey_number).padStart(2,'0')}</div><div className="player-card-bottom"><span>{player.position}</span><h3>{player.full_name}</h3></div><div className="card-arrow"><ArrowUpRight size={19}/></div></article>)}</div> : <div className="empty-state"><Users size={28}/><h3>NO PLAYERS FOUND</h3><p>Be the first to join the APEX_FC squad.</p></div>}
      </section>
      <section className="register-section section" id="register"><div className="register-copy"><div className="section-kicker">03 / YOUR NEXT CHAPTER</div><h2>YOUR<br/>GAME.<br/><span>YOUR</span><br/><span>APEX.</span></h2><p>Ready to wear the badge? Complete the registration form and take your first step with APEX_FC.</p><div className="form-note"><ShieldCheck size={19}/><span>Your age and T-shirt size are kept private and are only visible to club administrators.</span></div></div><form className="register-form" onSubmit={registerPlayer}><div className="form-heading"><span>PLAYER REGISTRATION</span><span className="required">* REQUIRED</span></div><label>FULL NAME *<input required maxLength="70" value={form.full_name} onChange={e => update('full_name', e.target.value)} placeholder="Enter your full name"/></label><div className="form-row"><label>AGE *<input required type="number" min="5" max="99" value={form.age} onChange={e => update('age', e.target.value)} placeholder="Your age"/></label><label>JERSEY NUMBER *<input required type="number" min="1" max="99" value={form.jersey_number} onChange={e => update('jersey_number', e.target.value)} placeholder="01–99"/></label></div><label>PLAYING POSITION<select value={form.position} onChange={e => update('position', e.target.value)}>{positions.map(p => <option key={p}>{p}</option>)}</select><ChevronDown className="select-icon" size={16}/></label><div className="size-label">T-SHIRT SIZE * <span>Choose your fit</span></div><div className="sizes">{sizes.map(s => <button type="button" key={s} className={form.shirt_size === s ? 'size active' : 'size'} onClick={() => update('shirt_size', s)}>{s}</button>)}</div><button className="btn primary submit" disabled={busy || !configured}>{busy ? 'Submitting...' : 'Submit registration'} <ArrowUpRight size={18}/></button>{!configured && <p className="setup-warning">Database connection required before registrations can be submitted. See README.md.</p>}<small>By submitting, you confirm that the details are correct and that you have permission to register.</small></form></section>
      <section className="closing"><div className="closing-mark">A</div><h2>ONE TEAM.<br/><span>ONE DREAM.</span></h2><p>THIS IS APEX_FC.</p></section>
    </main>
    <footer><a href="#home" className="brand"><span className="brand-mark">A</span><span>APEX<span className="green">_FC</span><small>OFFICIAL FOOTBALL CLUB</small></span></a><span>© 2026 APEX_FC. ALL RIGHTS RESERVED.</span><a href="mailto:apexfc@example.com"><Mail size={15}/> CONTACT CLUB</a></footer>
    {notice && <div className={`toast ${notice.type}`}><span>{notice.type === 'success' ? <CheckCircle2/> : <AlertCircle/>}</span>{notice.text}<button onClick={() => setNotice(null)}><X size={16}/></button></div>}
    {adminOpen && <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) setAdminOpen(false); }}><section className="admin-modal"><button className="modal-close" onClick={() => setAdminOpen(false)}><X/></button><div className="section-kicker">APEX_FC / PRIVATE AREA</div><h2>ADMIN <span>PANEL.</span></h2>{!configured ? <p className="muted">Connect Supabase using the setup guide before signing in.</p> : !session ? <form onSubmit={adminLogin} className="admin-login"><label>ADMIN EMAIL<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com"/></label><label>PASSWORD<input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password"/></label><button className="btn primary submit">Sign in <LogIn size={17}/></button><p className="muted tiny">Admin accounts must be created and approved by the club website owner in Supabase.</p></form> : <div className="admin-content"><div className="admin-bar"><span>Signed in: {session.user.email}</span><button className="btn ghost small" onClick={signOut}><LogOut size={15}/> Sign out</button></div><div className="admin-summary"><strong>{adminRows.length}</strong><span>TOTAL REGISTRATIONS</span></div><div className="admin-table-wrap"><table><thead><tr><th>PLAYER</th><th>AGE</th><th>NO.</th><th>POSITION</th><th>SIZE</th><th></th></tr></thead><tbody>{adminRows.map(p => <tr key={p.id}><td>{p.full_name}</td><td>{p.age}</td><td>{p.jersey_number}</td><td>{p.position}</td><td>{p.shirt_size}</td><td><button className="delete" title="Delete player" onClick={() => removePlayer(p.id)}><Trash2 size={16}/></button></td></tr>)}</tbody></table>{!adminRows.length && <p className="muted">No registrations yet.</p>}</div></div>}</section></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);
