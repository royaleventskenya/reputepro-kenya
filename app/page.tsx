"use client";

import { useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Building2, CalendarDays,
  Check, ChevronDown, ChevronRight, CircleHelp, ClipboardList, Download,
  Filter, LayoutDashboard, LifeBuoy, Menu, MessageSquare, MoreHorizontal,
  Search, Send, Settings, ShieldCheck, Star, TrendingUp, Users, X
} from "lucide-react";

type Review = {
  id: number;
  name: string;
  source: string;
  rating: number;
  date: string;
  text: string;
  status: "Needs reply" | "Replied";
  initials: string;
};

const initialReviews: Review[] = [
  { id: 1, name: "Amina Wanjiku", source: "Google", rating: 5, date: "Today, 10:42 AM", text: "Excellent service from the team. They were professional, punctual and made the whole experience easy.", status: "Needs reply", initials: "AW" },
  { id: 2, name: "Brian Otieno", source: "Google", rating: 4, date: "Today, 9:18 AM", text: "Good experience overall. Communication was clear and the staff were helpful.", status: "Needs reply", initials: "BO" },
  { id: 3, name: "Faith Njeri", source: "Facebook", rating: 5, date: "Yesterday", text: "I would definitely recommend this business. Great attention to detail!", status: "Replied", initials: "FN" },
  { id: 4, name: "Kevin Mwangi", source: "Google", rating: 3, date: "Yesterday", text: "The service was okay, but the waiting time could be improved.", status: "Needs reply", initials: "KM" }
];

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Reviews", icon: MessageSquare, count: "12" },
  { label: "Customers", icon: Users },
  { label: "Insights", icon: TrendingUp },
  { label: "Reports", icon: ClipboardList }
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [reviews, setReviews] = useState(initialReviews);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All reviews");
  const [replyFor, setReplyFor] = useState<number | null>(null);
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");

  const filteredReviews = useMemo(() => reviews.filter((review) => {
    const matchesQuery = (review.name + review.text + review.source).toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "All reviews" || (filter === "Needs reply" ? review.status === "Needs reply" : review.status === "Replied");
    return matchesQuery && matchesFilter;
  }), [reviews, query, filter]);

  function sendReply(id: number) {
    if (!reply.trim()) return;
    setReviews((items) => items.map((item) => item.id === id ? { ...item, status: "Replied" } : item));
    setReply("");
    setReplyFor(null);
    setNotice("Reply saved in this demo. Connect a review provider to publish replies.");
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">R</div><div><strong>ReputePro</strong><span>KENYA</span></div></div>
        <div className="workspace"><div className="workspace-icon"><Building2 size={18}/></div><div><strong>Demo Business</strong><small>Business workspace</small></div><ChevronDown size={15}/></div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="nav-list">
          {navItems.map(({ label, icon: Icon, count }) => <button key={label} className={active === label ? "nav-item active" : "nav-item"} onClick={() => { setActive(label); setNotice(label === "Overview" ? "" : label + " preview — this section is coming next."); }}><Icon size={18}/><span>{label}</span>{count && <em>{count}</em>}</button>)}
        </nav>
        <p className="nav-caption second-caption">PREFERENCES</p>
        <nav className="nav-list">
          <button className="nav-item" onClick={() => setNotice("Settings will be available in a later release.")}><Settings size={18}/><span>Settings</span></button>
          <button className="nav-item" onClick={() => setNotice("Help centre will be available in a later release.")}><LifeBuoy size={18}/><span>Help centre</span></button>
        </nav>
        <div className="sidebar-bottom"><div className="support-card"><div className="support-icon"><ShieldCheck size={17}/></div><strong>Your reputation matters</strong><p>Bring customer feedback into one clear view.</p><button onClick={() => setNotice("Your demo workspace is ready to explore.")}>Explore workspace <ChevronRight size={14}/></button></div><div className="profile"><div className="avatar user-avatar">RO</div><div><strong>Workspace Admin</strong><small>Administrator</small></div><MoreHorizontal size={18}/></div></div>
      </aside>

      <section className="main-area">
        <header className="topbar"><button className="mobile-menu" aria-label="Open menu"><Menu/></button><div className="breadcrumbs">Workspace <ChevronRight size={14}/> <strong>{active}</strong></div><div className="top-actions"><button className="icon-button" aria-label="Help"><CircleHelp size={19}/></button><button className="icon-button notification" aria-label="Notifications"><Bell size={19}/><i/></button><div className="avatar user-avatar">RO</div></div></header>
        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow">MONDAY, 14 DECEMBER 2026</div><h1>Good afternoon, Admin <span>✦</span></h1><p>Here’s what’s happening with your online reputation.</p></div><button className="export-button" onClick={() => setNotice("Report export will be enabled when reporting is connected.")}><Download size={16}/> Export report</button></div>
          {notice && <div className="notice"><Check size={16}/>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
          <div className="section-heading"><div><h2>Reputation overview</h2><p>Your business performance at a glance</p></div><button className="period-button"><CalendarDays size={16}/> Last 30 days <ChevronDown size={15}/></button></div>
          <div className="stats-grid">
            <article className="stat-card"><div className="stat-top"><span>Reputation score</span><span className="stat-icon purple"><ShieldCheck size={18}/></span></div><div className="stat-value">86<span className="out-of">/100</span></div><div className="stat-foot positive"><ArrowUpRight size={15}/> 6.4% <span>vs. last month</span></div><div className="score-track"><div/></div></article>
            <article className="stat-card"><div className="stat-top"><span>Average rating</span><span className="stat-icon gold"><Star size={18}/></span></div><div className="stat-value">4.7<span className="out-of">/5.0</span></div><div className="stat-foot positive"><ArrowUpRight size={15}/> 0.3 <span>vs. last month</span></div><div className="mini-stars">★★★★★</div></article>
            <article className="stat-card"><div className="stat-top"><span>Total reviews</span><span className="stat-icon blue"><MessageSquare size={18}/></span></div><div className="stat-value">248</div><div className="stat-foot positive"><ArrowUpRight size={15}/> 18.2% <span>vs. last month</span></div><div className="sparkline"><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/><span/></div></article>
            <article className="stat-card"><div className="stat-top"><span>Needs your response</span><span className="stat-icon orange"><Activity size={18}/></span></div><div className="stat-value">12</div><div className="stat-foot warning"><ArrowDownRight size={15}/> 3 <span>since last week</span></div><div className="response-note"><span/> Keep your response time low</div></article>
          </div>

          <div className="dashboard-grid">
            <section className="panel reviews-panel"><div className="panel-header"><div><h2>Recent reviews</h2><p>Stay connected with your customers</p></div><button className="text-link" onClick={() => { setActive("Reviews"); setFilter("All reviews"); }}>View all reviews <ChevronRight size={15}/></button></div>
              <div className="review-toolbar"><div className="search-box"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search reviews..."/></div><div className="filter-wrap"><Filter size={15}/><select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All reviews</option><option>Needs reply</option><option>Replied</option></select></div></div>
              <div className="review-list">{filteredReviews.map((item) => <article className="review-item" key={item.id}><div className="avatar review-avatar">{item.initials}</div><div className="review-content"><div className="review-name-row"><strong>{item.name}</strong><span className="review-source">{item.source}</span><time>{item.date}</time></div><div className="rating">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={13} fill={i < item.rating ? "currentColor" : "none"}/>)}</div><p>{item.text}</p>{replyFor === item.id ? <div className="reply-editor"><textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a thoughtful response..." rows={2}/><div><button className="cancel-reply" onClick={() => { setReplyFor(null); setReply(""); }}>Cancel</button><button className="send-reply" onClick={() => sendReply(item.id)}><Send size={13}/> Save reply</button></div></div> : <div className="review-actions">{item.status === "Needs reply" ? <span className="status pending">Needs reply</span> : <span className="status replied"><Check size={12}/> Replied</span>}{item.status === "Needs reply" && <button onClick={() => { setReplyFor(item.id); setReply(""); }}>Reply <ChevronRight size={13}/></button>}</div>}</div></article>)}{filteredReviews.length === 0 && <div className="empty-state">No reviews match your search.</div>}</div>
            </section>
            <div className="right-column"><section className="panel channels-panel"><div className="panel-header"><div><h2>Review channels</h2><p>Where customers find you</p></div><button className="more-button" aria-label="More options"><MoreHorizontal size={19}/></button></div><div className="channel-total"><strong>248</strong><span>Total reviews</span></div><div className="channel-bar"><div/><div/></div><div className="channel-row"><span><i className="google-dot"/> Google</span><strong>186 <small>75%</small></strong></div><div className="channel-row"><span><i className="facebook-dot"/> Facebook</span><strong>62 <small>25%</small></strong></div></section>
              <section className="insight-card"><div className="insight-icon"><TrendingUp size={18}/></div><div className="insight-label">YOUR MONTHLY INSIGHT</div><h3>You're building trust!</h3><p>Your positive review trend is up. Keep responding to customers to strengthen loyalty.</p><button onClick={() => setNotice("More insights will appear once your business data is connected.")}>Explore insights <ChevronRight size={14}/></button><div className="insight-decoration">✳</div></section>
            </div>
          </div>
          <footer className="footer"><span>© 2026 ReputePro Kenya</span><span>Built for businesses that value trust.</span><span><span className="online-dot"/> Demo workspace</span></footer>
        </div>
      </section>
    </main>
  );
}