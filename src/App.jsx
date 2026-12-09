import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  Activity, ArrowDown, ArrowRight, Bell, CalendarDays, Check, ChevronDown,
  ChevronRight, CircleHelp, Clock3, Compass, Flame, Footprints, Heart, MapPin,
  LogIn, LogOut, Menu, MessageCircle, Moon, Mountain, Plus, Search, Share2, Shield, Sun,
  SlidersHorizontal, Sparkles, Target, TrendingUp, Trophy, UserRound, Users, X, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ComposedChart, Line, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts'
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db, firebaseReady } from './firebase'
import './App.css'

const avatar = (id) => `https://i.pravatar.cc/100?img=${id}`

const seedActivities = [
  { id: 'run-1', athlete: 'Maya Chen', avatar: avatar(47), time: 'Today at 7:12 AM', location: 'Golden Gate Park, San Francisco', title: 'Tuesday tempo, legs are finally back ⚡', description: 'Kept it controlled through the middle miles. The last 2K felt so good.', distance: 8.42, pace: '4:52', duration: '41:00', elevation: 68, sport: 'Run', kudos: 24, liked: false, comments: [{ name: 'Sofia M.', text: 'Flying! 🔥' }, { name: 'Alex R.', text: 'That pace is unreal.' }], pr: 'New 5K PR', route: 0 },
  { id: 'run-2', athlete: 'Jordan Lee', avatar: avatar(12), time: 'Yesterday at 6:38 PM', location: 'Lake Merritt, Oakland', title: 'Easy laps around the lake', description: 'Golden hour miles with the crew. Could get used to this.', distance: 6.18, pace: '5:42', duration: '35:16', elevation: 22, sport: 'Run', kudos: 18, liked: false, comments: [{ name: 'Maya C.', text: 'Such a perfect evening for it' }], route: 1 },
  { id: 'run-3', athlete: 'Sofia Martinez', avatar: avatar(44), time: 'Monday at 8:05 AM', location: 'Redwood Regional Park, Oakland', title: 'Redwood trails never disappoint 🌲', description: 'A little muddy, a lot of climbing, and not a single regret.', distance: 12.26, pace: '6:18', duration: '1:17:12', elevation: 412, sport: 'Trail Run', kudos: 36, liked: true, comments: [{ name: 'Jordan L.', text: 'Adding this route to my list!' }, { name: 'Maya C.', text: 'That climb though 😮‍💨' }], pr: 'Biggest climb', route: 2 },
  { id: 'run-4', athlete: 'Alex Rivera', avatar: avatar(68), time: 'Sunday at 9:21 AM', location: 'Embarcadero, San Francisco', title: 'Sunday long run ☀️', description: '12K with a few friends and a well-earned coffee at the end.', distance: 12.04, pace: '5:31', duration: '1:06:28', elevation: 104, sport: 'Run', kudos: 42, liked: false, comments: [{ name: 'Sam K.', text: 'Sunday well spent!' }], route: 3 },
  { id: 'run-5', athlete: 'Sam Kim', avatar: avatar(33), time: 'Saturday at 4:48 PM', location: 'Presidio, San Francisco', title: 'A little shakeout before race day', description: 'Short and sweet. Feeling ready for tomorrow!', distance: 4.82, pace: '5:07', duration: '24:38', elevation: 57, sport: 'Run', kudos: 15, liked: false, comments: [], route: 4 },
  { id: 'run-6', athlete: 'Maya Chen', avatar: avatar(47), time: 'Friday at 6:54 AM', location: 'Crissy Field, San Francisco', title: 'Sunrise miles by the bay', description: 'Foggy start, clear skies by the bridge. My favorite kind of morning.', distance: 7.03, pace: '5:24', duration: '37:59', elevation: 35, sport: 'Run', kudos: 29, liked: false, comments: [{ name: 'Sofia M.', text: 'This view!!' }], route: 1 },
]

const routePaths = [
  'M77 136 C90 120 90 104 105 93 C119 82 130 90 140 70 C152 48 170 57 178 74 C186 92 208 92 219 76 C232 57 249 71 244 91 C240 109 225 115 229 133 C233 150 211 155 195 144 C177 132 166 144 150 151 C133 159 122 143 105 150 C92 155 84 150 77 136Z',
  'M52 93 C72 87 85 102 101 106 C121 110 128 94 145 99 C159 104 163 123 180 128 C199 134 214 121 227 131 C242 143 230 160 209 155 C185 149 176 138 157 148 C136 159 124 146 108 139 C92 132 72 141 61 128 C51 116 40 105 52 93Z',
  'M79 142 C87 123 103 124 106 103 C110 78 129 82 138 99 C149 119 165 118 169 91 C173 66 192 55 203 73 C216 94 195 105 206 122 C218 140 241 135 239 151 C237 168 214 165 199 153 C182 139 169 151 151 147 C133 143 120 160 105 150 C95 143 89 153 79 142Z',
  'M59 134 C72 118 67 95 88 88 C110 80 121 95 133 83 C145 71 145 52 162 56 C180 60 178 82 190 96 C205 114 224 99 235 115 C247 132 228 142 211 137 C191 132 184 151 164 147 C143 143 130 132 114 144 C95 158 77 153 59 134Z',
  'M68 134 C82 121 86 103 104 108 C122 114 127 132 145 127 C163 122 170 99 186 102 C204 104 207 122 225 119 C245 116 250 137 234 146 C216 157 197 141 180 148 C161 155 145 145 128 153 C109 162 81 153 68 134Z',
]

function RouteMap({ variant = 0, large = false, zoom = 1 }) {
  const path = routePaths[variant % routePaths.length]
  return <div className={`route-map ${large ? 'route-map-large' : ''}`}>
    <div className="map-label map-label-one"><span className="park-dot" />{variant === 2 ? 'REDWOOD REGIONAL PARK' : 'GOLDEN GATE PARK'}</div>
    <div className="map-label map-label-two">SF</div>
    <svg viewBox="0 0 300 210" role="img" aria-label="GPS running route map" style={{ transform: `scale(${zoom})` }}>
      <path className="waterway" d="M-20 177 C38 151 22 136 82 135 C143 134 130 171 189 168 C243 164 257 185 322 162 L322 230 L-20 230Z" />
      <path className="park" d="M27 29 Q80 8 118 28 T207 29 Q252 54 273 89 L250 142 Q214 178 169 163 T91 170 Q42 153 29 111Z" />
      <path className="road road-a" d="M-6 69 C48 85 62 47 108 59 S174 105 211 75 S260 53 315 76" />
      <path className="road road-b" d="M45 -10 C61 30 88 45 82 85 S57 138 88 220" />
      <path className="road road-c" d="M191 -10 C171 31 189 49 177 84 S224 131 212 215" />
      <path className="road road-b" d="M6 156 C60 132 97 170 129 144 S208 125 294 152" />
      <path className="route-shadow" d={path} />
      <path className="route-line" d={path} />
      <circle className="start-marker" cx="77" cy="136" r="6" />
      <circle className="finish-marker" cx="244" cy="91" r="6" />
      {large && <g className="map-km-markers"><circle cx="142" cy="68" r="10" /><text x="142" y="71">1</text><circle cx="214" cy="126" r="10" /><text x="214" y="129">2</text><circle cx="108" cy="149" r="10" /><text x="108" y="152">3</text></g>}
    </svg>
    <div className="map-legend"><span><i className="legend-start" /> Start</span><span><i className="legend-finish" /> Finish</span><span className="map-distance">2.4 km loop</span></div>
  </div>
}

function Header({ user, onLogout }) {
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('stridepulse.theme') || 'light')
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('stridepulse.theme', theme)
  }, [theme])
  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark')
  const links = [
    { to: '/', label: 'Dashboard', icon: Activity },
    { to: '/training', label: 'Training', icon: TrendingUp },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/challenges', label: 'Challenges', icon: Trophy },
  ]
  return <header className="topbar">
    <div className="topbar-inner">
      <Link to="/" className="brand"><img className="brand-mark" src="/favicon.svg?v=4" alt="" /><span>Lace<span className="brand-light">Up</span></span></Link>
      <div className={`search-wrap ${searchOpen ? 'search-active' : ''}`}>
        <Search size={16} />
        <input aria-label="Search athletes, clubs, or routes" placeholder="Search athletes, clubs, routes..." value={query} onFocus={() => setSearchOpen(true)} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && query) { navigate(`/explore?search=${encodeURIComponent(query)}`); setSearchOpen(false) } if (e.key === 'Escape') setSearchOpen(false) }} />
        {query && <button className="icon-btn search-clear" onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}
        {searchOpen && query && <div className="search-result"><Search size={15} /><span>Search for <b>“{query}”</b></span><ArrowRight size={14} /></div>}
      </div>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(({ to, label }) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive && (to === '/' ? location.pathname === '/' : true) ? 'nav-active' : ''}`}><span>{label}</span></NavLink>)}
      </nav>
      <button className="icon-btn theme-toggle" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
        {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
      </button>
      <div className="header-actions">
        <Link to="/upload" className="log-button"><Plus size={17} strokeWidth={2.5} /><span>Log activity</span></Link>
        <div className="notification-wrap"><button className="icon-btn notification-btn" aria-label="Notifications" onClick={() => setNotificationsOpen(!notificationsOpen)}><Bell size={19} /><i /></button>{notificationsOpen && <div className="notification-dropdown"><div><b>You're all caught up</b><span>Your running community is cheering you on.</span></div><Link to="/challenges" onClick={() => setNotificationsOpen(false)}>Explore challenges <ArrowRight size={13} /></Link></div>}</div>
        <div className="profile-control">
          <button className="profile-photo" onClick={() => { setMenuOpen(false); navigate(user ? '/profile' : '/login') }} aria-label={user ? 'Open my profile' : 'Open log in'}>
            {user ? <img src={avatar(47)} alt={user.name} /> : <span className="profile-menu-guest"><UserRound size={17} /></span>}
          </button>
          <button className="profile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Open profile menu"><ChevronDown size={14} /></button>
        </div>
        {menuOpen && (user
          ? <div className="profile-dropdown"><div className="dropdown-user"><img src={avatar(47)} alt="" /><div><b>{user.name}</b><span>{user.email}</span></div></div><Link to="/profile" onClick={() => setMenuOpen(false)}>View my profile</Link><Link to="/training" onClick={() => setMenuOpen(false)}>Training log</Link><Link to="/upload" onClick={() => setMenuOpen(false)}>Log an activity</Link><button className="profile-dropdown-action" onClick={() => { setMenuOpen(false); onLogout() }}><LogOut size={14} /> Log out</button></div>
          : <div className="profile-dropdown"><div className="dropdown-user"><span className="dropdown-user-icon"><UserRound size={18} /></span><div><b>Guest account</b><span>Sign in to LaceUp</span></div></div><Link to="/login" onClick={() => setMenuOpen(false)}><LogIn size={14} /> Log in</Link></div>)}
      </div>
      <button className="mobile-menu icon-btn" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={21} /></button>
    </div>
    {menuOpen && <div className="mobile-nav">{links.map(({ to, label }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}</div>}
  </header>
}

function AthleteAvatar({ src, name, size = 'normal', className = '' }) {
  return <img className={`avatar avatar-${size} ${className}`} src={src} alt={name} />
}

function SidebarProfile({ activities }) {
  const [editingGoal, setEditingGoal] = useState(false)
  const [goal, setGoal] = useState(() => Number(localStorage.getItem('stridepulse.goal')) || 40)
  const [goalDraft, setGoalDraft] = useState(String(goal))
  const [goalError, setGoalError] = useState('')
  const weeklyKm = 24.5 + activities.filter((a) => a.createdAt).reduce((sum, a) => sum + a.distance, 0)
  const latestActivity = activities[0]
  const saveGoal = () => {
    const next = Number(goalDraft)
    if (!Number.isFinite(next) || next < 1) {
      setGoalError('Enter a goal of at least 1 km.')
      return
    }
    setGoal(next)
    localStorage.setItem('stridepulse.goal', String(next))
    setGoalError('')
    setEditingGoal(false)
  }
  return <div className="left-sidebar">
    <section className="card profile-card">
      <div className="profile-cover"><span className="cover-sun" /><span className="cover-hill cover-hill-back" /><span className="cover-hill cover-hill-front" /></div>
      <div className="profile-content"><AthleteAvatar src={avatar(47)} name="Maya Chen" size="large" /><div className="profile-name-row"><h2>Maya Chen</h2><span className="verified"><Check size={11} /></span></div><p className="profile-location"><MapPin size={13} /> San Francisco, CA</p>
        <div className="profile-stats"><div><b>284</b><span>Following</span></div><div><b>1.2k</b><span>Followers</span></div><div><b>{16 + activities.length}</b><span>Activities</span></div></div>
        <div className="goal-widget"><div className="widget-title"><span><Target size={15} /> Weekly goal</span><button aria-label="Edit weekly goal" onClick={() => { setGoalDraft(String(goal)); setGoalError(''); setEditingGoal(!editingGoal) }}><SlidersHorizontal size={14} /></button></div>{editingGoal ? <><div className="goal-edit"><input type="number" min="1" value={goalDraft} onChange={(e) => setGoalDraft(e.target.value)} aria-label="Weekly goal in kilometers" /><span>km</span><button onClick={saveGoal}><Check size={14} /></button></div>{goalError && <span className="goal-error">{goalError}</span>}</> : <><div className="goal-numbers"><b>{weeklyKm.toFixed(1)} <small>km</small></b><span>of {goal} km</span></div><div className="progress-track"><span style={{ width: `${Math.min(100, (weeklyKm / goal) * 100)}%` }} /></div><div className="goal-caption"><span>{Math.min(100, Math.round(weeklyKm / goal * 100))}% complete</span><span>{Math.max(0, goal - weeklyKm).toFixed(1)} km to go</span></div></>}</div>
        {latestActivity && <Link className="latest-activity-link" to={`/activity/${latestActivity.id}`}><span>Latest activity <ArrowRight size={12} /></span><b>{latestActivity.title}</b><i>{latestActivity.distance.toFixed(2)} km · {latestActivity.pace} /km</i></Link>}
      </div>
    </section>
    <section className="card gear-card"><div className="section-heading"><span className="gear-icon"><Footprints size={15} /></span><div><h3>Your gear</h3><span>RUNNING SHOES</span></div></div><div className="shoe-info"><div className="shoe-emoji">👟</div><div><b>Nike Pegasus 41</b><span>312 km <i>/ 800 km</i></span></div></div><div className="gear-progress"><span /></div></section>
    <div className="side-links"><a href="#about"><CircleHelp size={14} /> About LaceUp</a><a href="#privacy"><Shield size={14} /> Privacy · Terms</a><span>© 2025 LaceUp</span></div>
  </div>
}

function RightSidebar({ activities }) {
  const [joined, setJoined] = useState(false)
  const [clubJoined, setClubJoined] = useState(false)
  const [followed, setFollowed] = useState({})
  const challengeDistance = 32.8 + activities.filter((activity) => activity.createdAt).reduce((sum, activity) => sum + activity.distance, 0)
  const challengeProgress = Math.min(100, Math.round(challengeDistance / 50 * 100))
  return <aside className="right-sidebar">
    <section className="card challenge-card"><div className="challenge-top"><div className="challenge-icon"><Flame size={17} fill="currentColor" /></div><span className="challenge-tag">DECEMBER CHALLENGE</span></div><h3>Run 50K this month</h3><p>Make every mile count. You’re closer than you think.</p><div className="challenge-progress"><div className="challenge-progress-label"><b>{challengeDistance.toFixed(1)} <small>km</small></b><span>of 50 km</span></div><div className="progress-track"><span style={{ width: `${challengeProgress}%` }} /></div></div><button className={`challenge-join ${joined ? 'is-joined' : ''}`} onClick={() => setJoined(!joined)}>{joined ? <><Check size={15} /> Joined challenge</> : 'Join challenge'}</button><div className="challenge-social"><div className="avatar-stack">{[12, 44, 68, 33].map((id) => <AthleteAvatar key={id} src={avatar(id)} name="Runner" size="tiny" />)}</div><span><b>2.4k</b> athletes in</span></div></section>
    <section className="card suggestions-card"><div className="sidebar-heading"><h3>Runners to follow</h3><Link to="/explore">See all</Link></div>{[{ id: 12, name: 'Jordan Lee', note: 'Oakland · 18 activities' }, { id: 44, name: 'Sofia Martinez', note: 'Trail runner · 35 activities' }, { id: 68, name: 'Alex Rivera', note: 'San Francisco · 12 activities' }].map((person) => <div className="suggested-person" key={person.id}><AthleteAvatar src={avatar(person.id)} name={person.name} /><div className="suggested-copy"><b>{person.name}</b><span>{person.note}</span></div><button className={`follow-btn ${followed[person.id] ? 'following' : ''}`} aria-label={`${followed[person.id] ? 'Unfollow' : 'Follow'} ${person.name}`} onClick={() => setFollowed({ ...followed, [person.id]: !followed[person.id] })}>{followed[person.id] ? <Check size={14} /> : <Plus size={14} />}</button></div>)}</section>
    <section className="card club-card"><div className="club-emblem"><Mountain size={19} /></div><div><span>LOCAL CLUB</span><h3>Bay Area Run Club</h3><p>4.8k members · Oakland</p></div><button className={`club-join ${clubJoined ? 'joined' : ''}`} onClick={() => setClubJoined(!clubJoined)}>{clubJoined ? 'Joined' : 'Join'}</button></section>
    <div className="sidebar-footnote"><span>Made for the miles that move you.</span><span>Built for every kind of runner <Heart size={11} fill="currentColor" /></span></div>
  </aside>
}

function ActivityCard({ activity, onActivityUpdate, notify }) {
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [comment, setComment] = useState('')
  const submitComment = (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    onActivityUpdate(activity.id, { comments: [...activity.comments, { name: 'You', text: comment.trim() }] })
    setComment('')
  }
  const toggleLike = () => onActivityUpdate(activity.id, { liked: !activity.liked, kudos: activity.kudos + (activity.liked ? -1 : 1) })
  return <article className="card activity-card">
    <div className="activity-header"><AthleteAvatar src={activity.avatar} name={activity.athlete} /><div className="activity-byline"><b>{activity.athlete}</b><span>{activity.time} <i>·</i> <MapPin size={12} /> {activity.location}</span></div></div>
    <div className="activity-body"><Link to={`/activity/${activity.id}`} className="activity-title">{activity.title}</Link><p className="activity-description">{activity.description}</p>
      <div className="activity-metrics"><div className="primary-metric"><span className="metric-label">DISTANCE</span><b>{activity.distance.toFixed(2)} <small>km</small></b></div><div><span className="metric-label">PACE</span><b>{activity.pace} <small>/km</small></b></div><div><span className="metric-label">MOVING TIME</span><b>{activity.duration}</b></div><div><span className="metric-label">ELEVATION</span><b>{activity.elevation} <small>m</small></b></div></div>
      <Link to={`/activity/${activity.id}`} className="map-link" aria-label={`View ${activity.title} details`}><RouteMap variant={activity.route} /></Link>
      {activity.pr && <div className="achievement"><span className="achievement-icon"><Trophy size={14} fill="currentColor" /></span><b>{activity.pr}</b><span>Nice work!</span></div>}
    </div>
    <div className="social-actions"><button className={`social-action ${activity.liked ? 'liked' : ''}`} onClick={toggleLike}><Heart size={17} fill={activity.liked ? 'currentColor' : 'none'} /><span>Kudos</span></button><button className={`social-action ${commentsOpen ? 'active' : ''}`} onClick={() => setCommentsOpen(!commentsOpen)}><MessageCircle size={17} /><span>Comment</span></button><button className="social-action share-action" onClick={() => { navigator.clipboard?.writeText(`${window.location.origin}/activity/${activity.id}`); notify('Activity link copied') }}><Share2 size={16} /><span>Share</span></button><div className="kudos-total"><div className="avatar-stack">{[44, 12, 68].slice(0, activity.kudos ? 3 : 0).map((id) => <AthleteAvatar key={id} src={avatar(id)} name="Runner" size="tiny" />)}</div><span><b>{activity.kudos}</b> kudos</span></div></div>
    {commentsOpen && <div className="comments-panel">{activity.comments.map((item, index) => <div className="comment-row" key={`${item.name}-${index}`}><span className="comment-avatar">{item.name === 'You' ? 'Y' : item.name.slice(0, 1)}</span><p><b>{item.name}</b> {item.text}</p></div>)}<form className="comment-form" onSubmit={submitComment}><AthleteAvatar src={avatar(47)} name="You" size="tiny" /><input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Add a comment..." aria-label="Write a comment" /><button disabled={!comment.trim()} aria-label="Post comment"><ArrowRight size={16} /></button></form></div>}
  </article>
}

function Dashboard({ activities, updateActivity, notify }) {
  const [filter, setFilter] = useState('All activities')
  const [sort, setSort] = useState('Recent')
  const filtered = useMemo(() => {
    const list = filter === 'My runs' ? activities.filter((a) => a.athlete === 'Maya Chen' || a.athlete === 'You') : filter === 'Following' ? activities.filter((a) => a.athlete !== 'Maya Chen') : activities
    return sort === 'Popular' ? [...list].sort((a, b) => b.kudos - a.kudos) : list
  }, [activities, filter, sort])
  return <main className="page-shell dashboard-grid">
    <SidebarProfile activities={activities} />
    <section className="feed-column"><div className="page-intro"><div><div className="eyebrow"><span className="live-dot" /> YOUR COMMUNITY</div><h1>Your feed<span className="intro-period">.</span></h1><p>A little inspiration for your next big effort.</p></div><button className="feed-sort" onClick={() => setSort(sort === 'Recent' ? 'Popular' : 'Recent')}><SlidersHorizontal size={15} /> {sort} <ChevronDown size={14} /></button></div>
      <div className="feed-tabs" role="tablist">{['All activities', 'My runs', 'Following'].map((tab) => <button key={tab} role="tab" aria-selected={filter === tab} className={filter === tab ? 'selected' : ''} onClick={() => setFilter(tab)}>{tab}<span>{tab === 'All activities' ? activities.length : tab === 'My runs' ? activities.filter((a) => a.athlete === 'Maya Chen' || a.athlete === 'You').length : activities.filter((a) => a.athlete !== 'Maya Chen').length}</span></button>)}</div>
      <div className="feed-list">{filtered.length ? filtered.map((activity) => <ActivityCard key={activity.id} activity={activity} onActivityUpdate={updateActivity} notify={notify} />) : <div className="card empty-feed"><Users size={25} /><h3>Your feed is quiet</h3><p>Follow more runners to see their latest activities.</p></div>}</div>
    </section>
    <RightSidebar activities={activities} />
  </main>
}

function Training({ activities }) {
  const [metric, setMetric] = useState('Distance')
  const [period, setPeriod] = useState('12 weeks')
  const loggedActivities = activities.filter((activity) => activity.createdAt)
  const loggedKm = loggedActivities.reduce((sum, activity) => sum + activity.distance, 0)
  const loggedElevation = loggedActivities.reduce((sum, activity) => sum + activity.elevation, 0)
  const loggedHours = loggedActivities.reduce((sum, activity) => {
    const parts = activity.duration.split(':').map(Number)
    return sum + (parts.length === 3 ? parts[0] + parts[1] / 60 + parts[2] / 3600 : parts[0] / 60 + parts[1] / 3600)
  }, 0)
  const weeklyKm = 38.6 + loggedKm
  const weeklyHours = 3.7 + loggedHours
  const weeklyElevation = 618 + loggedElevation
  const monthlyMileage = [
    { week: 'Jan', distance: 94, time: 9.1, elevation: 1240 }, { week: 'Feb', distance: 108, time: 10.4, elevation: 1535 },
    { week: 'Mar', distance: 126, time: 12.1, elevation: 1840 }, { week: 'Apr', distance: 112, time: 10.8, elevation: 1610 },
    { week: 'May', distance: 138, time: 13.2, elevation: 2075 }, { week: 'Jun', distance: 121, time: 11.6, elevation: 1720 },
    { week: 'Jul', distance: 146, time: 14.0, elevation: 2310 }, { week: 'Aug', distance: 132, time: 12.6, elevation: 1950 },
    { week: 'Sep', distance: 154, time: 14.8, elevation: 2480 }, { week: 'Oct', distance: 139, time: 13.3, elevation: 2145 },
    { week: 'Nov', distance: 162, time: 15.5, elevation: 2670 }, { week: 'Dec', distance: 148, time: 14.2, elevation: 2390 },
  ]
  const mileage = [
    { week: 'Oct 7', distance: 25.2, time: 2.4, elevation: 330 }, { week: 'Oct 14', distance: 31.6, time: 3.1, elevation: 462 },
    { week: 'Oct 21', distance: 22.8, time: 2.2, elevation: 281 }, { week: 'Oct 28', distance: 35.4, time: 3.5, elevation: 542 },
    { week: 'Nov 4', distance: 28.1, time: 2.7, elevation: 398 }, { week: 'Nov 11', distance: 39.2, time: 3.8, elevation: 627 },
    { week: 'Nov 18', distance: 32.7, time: 3.2, elevation: 481 }, { week: 'Nov 25', distance: 26.4, time: 2.5, elevation: 356 },
    { week: 'Dec 2', distance: 42.8, time: 4.2, elevation: 694 }, { week: 'Dec 9', distance: 36.1, time: 3.6, elevation: 573 },
    { week: 'Dec 16', distance: 29.5, time: 2.9, elevation: 410 }, { week: 'Dec 23', distance: 38.6, time: 3.7, elevation: 618 },
  ]
  const chartData = (period === '12 weeks' ? mileage : monthlyMileage).map((week, index, rows) => index === rows.length - 1 ? { ...week, distance: week.distance + loggedKm, time: week.time + loggedHours, elevation: week.elevation + loggedElevation } : week)
  const calendar = Array.from({ length: 91 }, (_, i) => ({ day: i, level: [0, 0, 1, 0, 2, 1, 0, 3, 0, 1, 0, 2, 0, 3, 1, 0, 2, 0, 1, 0, 3, 1, 0, 2, 0, 1, 0, 3, 2, 0, 1, 0, 2, 0, 3, 0, 1, 0, 2, 1, 0, 3, 0, 2, 0, 1, 3, 0, 2, 0, 1, 0, 2, 3, 0, 1, 0, 3, 0, 2, 1, 0, 3, 0, 1, 2, 0, 1, 0, 3, 0, 2, 0, 3, 1, 0, 2, 3, 0, 1, 0, 2, 0, 3, 1, 0, 2, 0, 3, 1, 2][i] }))
  const records = [{ event: '400 m', time: '1:18', pace: '3:15 /km', date: 'Sep 14, 2025', icon: Zap }, { event: '1 kilometer', time: '3:42', pace: '3:42 /km', date: 'Oct 02, 2025', icon: Flame }, { event: '5 kilometers', time: '21:18', pace: '4:16 /km', date: 'Nov 16, 2025', icon: MedalIcon }, { event: '10 kilometers', time: '45:36', pace: '4:34 /km', date: 'Aug 24, 2025', icon: TrendingUp }, { event: 'Half marathon', time: '1:43:52', pace: '4:55 /km', date: 'May 18, 2025', icon: Mountain }]
  const activeKey = metric.toLowerCase()
  return <main className="page-shell analytics-page"><div className="page-intro"><div><div className="eyebrow"><span className="live-dot" /> YOUR PROGRESS</div><h1>Training log<span className="intro-period">.</span></h1><p>Small steps add up. Look how far you’ve come.</p></div><button className="period-button" onClick={() => setPeriod(period === '12 weeks' ? '12 months' : '12 weeks')}><CalendarDays size={15} /> {period} <ChevronDown size={14} /></button></div>
    <div className="training-summary"><div className="summary-card"><span className="summary-icon orange"><Footprints size={17} /></span><div><span>THIS WEEK</span><b>{weeklyKm.toFixed(1)} <small>km</small></b><i><ArrowDown size={12} /> 8% vs. last week</i></div></div><div className="summary-card"><span className="summary-icon purple"><Clock3 size={17} /></span><div><span>TIME ON FEET</span><b>{Math.floor(weeklyHours)}h {String(Math.round((weeklyHours % 1) * 60)).padStart(2, '0')}m</b><i>Across {6 + loggedActivities.length} activities</i></div></div><div className="summary-card"><span className="summary-icon green"><Mountain size={17} /></span><div><span>ELEVATION GAIN</span><b>{Math.round(weeklyElevation)} <small>m</small></b><i>That's a good climb</i></div></div><div className="summary-card"><span className="summary-icon blue"><Activity size={17} /></span><div><span>ACTIVITIES</span><b>{6 + loggedActivities.length}</b><i>Looking consistent ✨</i></div></div></div>
    <section className="card chart-card"><div className="chart-heading"><div><h2>Your mileage</h2><p>A steady rhythm beats a perfect week.</p></div><div className="segmented-control">{['Distance', 'Time', 'Elevation'].map((item) => <button key={item} className={metric === item ? 'active' : ''} onClick={() => setMetric(item)}>{item}</button>)}</div></div><div className="chart-stat"><b>{metric === 'Distance' ? weeklyKm.toFixed(1) : metric === 'Time' ? weeklyHours.toFixed(1) : Math.round(weeklyElevation)}</b><span>{metric === 'Distance' ? 'km this week' : metric === 'Time' ? 'hours this week' : 'meters this week'}</span><span className="stat-trend"><TrendingUp size={13} /> 12% <i>vs. last month</i></span></div><div className="main-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf0f3" strokeDasharray="3 5" /><XAxis dataKey="week" axisLine={false} tickLine={false} tick={{ fill: '#9aa1ad', fontSize: 11 }} dy={10} interval={period === '12 weeks' ? 1 : 0} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#9aa1ad', fontSize: 11 }} /><Tooltip cursor={{ fill: '#edf8f3' }} contentStyle={{ border: '1px solid #eef0f3', borderRadius: 10, fontSize: 12 }} formatter={(value) => [`${value} ${metric === 'Distance' ? 'km' : metric === 'Time' ? 'hrs' : 'm'}`, metric]} /><Bar dataKey={activeKey} fill="#169b62" radius={[5, 5, 1, 1]} maxBarSize={24} /></BarChart></ResponsiveContainer></div></section>
    <div className="training-bottom"><section className="card heatmap-card"><div className="chart-heading"><div><h2>Consistency is everything</h2><p>Your training activity over the last 13 weeks.</p></div><a className="calendar-link" href="#training-calendar">Training log <ArrowRight size={14} /></a></div><div className="heatmap-months"><span>Oct</span><span>Nov</span><span>Dec</span></div><div className="heatmap-body" id="training-calendar"><div className="heatmap-weekdays"><span>Mon</span><span>Wed</span><span>Fri</span></div><div className="heatmap-grid">{calendar.map(({ day, level }) => <span key={day} className={`heat-cell level-${level}`} title={`${level ? level * 3 : 0} km on training day ${day + 1}`} />)}</div></div><div className="heatmap-legend"><span>Less</span>{[0, 1, 2, 3].map((i) => <i key={i} className={`heat-cell level-${i}`} />)}<span>More</span></div></section>
      <section className="card records-card"><div className="chart-heading"><div><h2>Personal records</h2><p>Your best efforts. Ever.</p></div><Trophy className="records-trophy" size={20} /></div><div className="records-list">{records.map(({ event, time, pace, date, icon: Icon }) => <div className="record-row" key={event}><span className="record-icon"><Icon size={15} /></span><span className="record-event"><b>{event}</b><i>{date}</i></span><span className="record-time"><b>{time}</b><i>{pace}</i></span></div>)}</div></section></div>
  </main>
}

function MedalIcon(props) { return <Trophy {...props} /> }

function Explore() {
  const [searchParams] = useSearchParams()
  const [distance, setDistance] = useState('Any distance')
  const [terrain, setTerrain] = useState('All terrain')
  const [surface, setSurface] = useState('All surfaces')
  const [zoom, setZoom] = useState(1)
  const segments = [
    { name: 'JFK Promenade Loop', area: 'Golden Gate Park · 5.2 km', distance: 5.2, terrain: 'Flat', surface: 'Road', athlete: 'Elena P.', time: '18:42', pace: '3:36', date: 'Today', avatar: avatar(44) },
    { name: 'Lake Merritt Grand Loop', area: 'Oakland · 3.1 km', distance: 3.1, terrain: 'Flat', surface: 'Road', athlete: 'David R.', time: '11:06', pace: '3:35', date: 'Yesterday', avatar: avatar(12) },
    { name: 'Strawberry Hill Climb', area: 'Golden Gate Park · 1.8 km', distance: 1.8, terrain: 'Hilly', surface: 'Trail', athlete: 'Alex M.', time: '8:14', pace: '4:34', date: 'Dec 04', avatar: avatar(68) },
    { name: 'Crissy Field Waterfront', area: 'Presidio · 4.6 km', distance: 4.6, terrain: 'Flat', surface: 'Road', athlete: 'Sofia M.', time: '16:38', pace: '3:37', date: 'Dec 02', avatar: avatar(47) },
    { name: 'Bayview Ridge Trail', area: 'Redwood Regional · 8.5 km', distance: 8.5, terrain: 'Hilly', surface: 'Trail', athlete: 'Jordan L.', time: '37:12', pace: '4:22', date: 'Nov 29', avatar: avatar(33) },
    { name: 'Presidio Coastal Climb', area: 'Presidio · 6.7 km', distance: 6.7, terrain: 'Rolling', surface: 'Road', athlete: 'Nina K.', time: '27:54', pace: '4:10', date: 'Nov 27', avatar: avatar(21) },
    { name: 'Kezar Stadium Repeats', area: 'Golden Gate Park · 400 m', distance: 0.4, terrain: 'Flat', surface: 'Track', athlete: 'Chris W.', time: '1:16', pace: '3:10', date: 'Nov 24', avatar: avatar(56) },
    { name: 'Redwood Skyline Loop', area: 'Redwood Regional · 11.6 km', distance: 11.6, terrain: 'Hilly', surface: 'Trail', athlete: 'Morgan T.', time: '52:31', pace: '4:32', date: 'Nov 20', avatar: avatar(25) },
    { name: 'Berkeley Fire Trails', area: 'Berkeley Hills · 9.2 km', distance: 9.2, terrain: 'Rolling', surface: 'Trail', athlete: 'Priya S.', time: '41:08', pace: '4:28', date: 'Nov 18', avatar: avatar(49) },
    { name: 'Ferry Building to Pier 39', area: 'Embarcadero · 2.4 km', distance: 2.4, terrain: 'Flat', surface: 'Road', athlete: 'Leo D.', time: '8:52', pace: '3:42', date: 'Nov 14', avatar: avatar(15) },
  ]
  const searchQuery = searchParams.get('search')?.toLowerCase().trim() || ''
  const shown = segments.filter((s) => (distance === 'Any distance' || distance === '0–5 km' && s.distance <= 5 || distance === '5–10 km' && s.distance > 5 && s.distance <= 10 || distance === '10+ km' && s.distance > 10) && (terrain === 'All terrain' || s.terrain === terrain) && (surface === 'All surfaces' || s.surface === surface) && (!searchQuery || `${s.name} ${s.area} ${s.athlete}`.toLowerCase().includes(searchQuery)))
  return <main className="page-shell explore-page"><div className="page-intro"><div><div className="eyebrow"><span className="live-dot" /> FIND YOUR NEXT ROUTE</div><h1>Explore<span className="intro-period">.</span></h1><p>Good routes. Better reasons to get outside.</p></div><button className="explore-map-btn"><MapPin size={15} /> Routes near me</button></div>
    <div className="explore-grid"><div className="explore-main"><section className="card explore-map-card"><RouteMap variant={0} large zoom={zoom} /><div className="map-float-card"><span className="map-float-icon"><Compass size={17} /></span><div><b>San Francisco Bay Area</b><span>128 routes nearby</span></div><ChevronRight size={17} /></div><div className="map-zoom"><button aria-label="Zoom in" onClick={() => setZoom(Math.min(1.5, zoom + .1))}>+</button><button aria-label="Zoom out" onClick={() => setZoom(Math.max(.8, zoom - .1))}>−</button></div><div className="map-credit">Map data © OpenStreetMap · Mock route preview</div></section><div className="route-filter-row"><h2>Popular segments <span>{shown.length}</span></h2><div className="route-filters"><select aria-label="Filter by distance" value={distance} onChange={(e) => setDistance(e.target.value)}>{['Any distance', '0–5 km', '5–10 km', '10+ km'].map((x) => <option key={x}>{x}</option>)}</select><select aria-label="Filter by elevation" value={terrain} onChange={(e) => setTerrain(e.target.value)}>{['All terrain', 'Flat', 'Rolling', 'Hilly'].map((x) => <option key={x}>{x}</option>)}</select><select aria-label="Filter by surface" value={surface} onChange={(e) => setSurface(e.target.value)}>{['All surfaces', 'Road', 'Trail', 'Track'].map((x) => <option key={x}>{x}</option>)}</select></div></div>
      <section className="card segments-card"><div className="segment-table-head"><span>SEGMENT</span><span>LEADER</span><span>TIME</span><span>PACE</span></div>{shown.length ? shown.map((segment, i) => <div className="segment-row" key={segment.name}><span className="segment-name"><span className={`rank-badge ${i === 0 ? 'rank-gold' : ''}`}>{i === 0 ? <Trophy size={13} /> : String(i + 1).padStart(2, '0')}</span><span><b>{segment.name}</b><i>{segment.area}</i></span></span><span className="segment-leader"><AthleteAvatar src={segment.avatar} name={segment.athlete} size="tiny" /><b>{segment.athlete}</b></span><span className="segment-time">{segment.time}<i>{segment.date}</i></span><span className="segment-pace">{segment.pace} <small>/km</small></span></div>) : <div className="no-segments">No segments match those filters. Try broadening your search.</div>}</section></div>
      <aside className="explore-aside"><section className="card explore-tip"><span className="tip-icon"><Sparkles size={16} /></span><span className="tip-label">THE LOCAL LOWDOWN</span><h3>Routes worth lacing up for.</h3><p>From waterfront flats to redwood climbs, there's a little something for every kind of run.</p><div className="tip-stats"><div><b>128</b><span>ROUTES</span></div><div><b>4.8<span>★</span></b><span>AVG RATING</span></div><div><b>12k</b><span>RUNNERS</span></div></div><button className="tip-link" onClick={() => { setTerrain('Hilly'); setSurface('Trail') }}>Find a new trail <ArrowRight size={15} /></button></section><section className="card nearby-club"><div className="club-mini-icon"><Users size={17} /></div><span className="tip-label">RUN WITH OTHERS</span><h3>Bay Area Run Club</h3><p>Weekly group runs, good people, no drop-offs.</p><div className="club-mini-avatars">{[12, 44, 68, 33, 47].map((id) => <AthleteAvatar key={id} src={avatar(id)} name="Club member" size="tiny" />)}<span>+4.8k</span></div><Link to="/challenges" className="tip-link">Discover the club <ArrowRight size={15} /></Link></section></aside></div>
  </main>
}

function Challenges({ activities }) {
  const [joined, setJoined] = useState({})
  const loggedActivities = activities.filter((activity) => activity.createdAt)
  const challengeKm = 32.8 + loggedActivities.reduce((sum, activity) => sum + activity.distance, 0)
  const elevationGain = 618 + loggedActivities.reduce((sum, activity) => sum + activity.elevation, 0)
  const list = [{ name: 'Run 50K this month', desc: 'A little at a time adds up. Get out there and find your December stride.', progress: Math.min(100, Math.round(challengeKm / 50 * 100)), done: `${challengeKm.toFixed(1)} km`, goal: '50 km', badge: 'MONTHLY', icon: Flame, color: 'orange', days: '12 days left' }, { name: 'Rise & Run', desc: 'Run before 8 AM on 8 different days this month. Early miles, better days.', progress: 50, done: '4 days', goal: '8 days', badge: 'COMMUNITY', icon: Zap, color: 'purple', days: '12 days left' }, { name: 'Climb Every Mountain', desc: 'Earn 1,000 meters of elevation. Find a hill and make it yours.', progress: Math.min(100, Math.round(elevationGain / 1000 * 100)), done: `${elevationGain} m`, goal: '1,000 m', badge: 'ELEVATION', icon: Mountain, color: 'green', days: '12 days left' }]
  return <main className="page-shell challenges-page"><div className="page-intro"><div><div className="eyebrow"><span className="live-dot" /> A LITTLE FRIENDLY MOTIVATION</div><h1>Challenges<span className="intro-period">.</span></h1><p>Pick a goal. Find your people. See what you can do.</p></div></div><div className="challenge-hero"><div className="challenge-hero-text"><span><Flame size={15} /> THIS MONTH</span><h2>December miles.<br />Made together.</h2><p>Show up for yourself and the community. Every run counts.</p><div className="hero-avatars">{[12, 44, 68, 33, 47].map((id) => <AthleteAvatar key={id} src={avatar(id)} name="Runner" size="small" />)}<span>+2,408 runners joined</span></div></div><div className="hero-graphic"><span className="hero-ring ring-one" /><span className="hero-ring ring-two" /><span className="hero-ring ring-three" /><div className="hero-runner"><Activity size={48} /></div><div className="hero-mileage">32.8 <small>KM</small></div></div></div><div className="challenges-title"><div><h2>Made for your kind of effort</h2><p>Join a challenge and keep your momentum going.</p></div><span><Users size={15} /> 2,408 taking part</span></div><div className="challenge-grid">{list.map(({ name, desc, progress, done, goal, badge, icon: Icon, color, days }, i) => <article className="card challenge-detail-card" key={name}><div className={`challenge-detail-icon ${color}`}><Icon size={19} /></div><span className={`challenge-badge ${color}`}>{badge}</span><h3>{name}</h3><p>{desc}</p><div className="challenge-detail-progress"><div><b>{done}</b><span>of {goal}</span></div><b>{progress}%</b></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div><div className="challenge-card-foot"><span><Clock3 size={13} /> {days}</span><button className={`challenge-join ${joined[i] ? 'is-joined' : ''}`} onClick={() => setJoined({ ...joined, [i]: !joined[i] })}>{joined[i] ? <><Check size={14} /> Joined</> : 'Join challenge'}</button></div></article>)}</div><section className="card challenge-friends"><div className="challenge-friends-icon"><Trophy size={19} /></div><div><h3>Better together</h3><p>Challenge a friend to see who can run the most this week.</p></div><Link to="/explore">Find your next running buddy <ArrowRight size={15} /></Link></section></main>
}

function ActivityDetail({ activities }) {
  const { id } = useParams()
  const activity = activities.find((a) => a.id === id) || activities[0]
  const [chartTab, setChartTab] = useState('Pace & heart rate')
  const splits = Array.from({ length: Math.max(4, Math.floor(activity.distance)) }, (_, i) => ({ km: i + 1, pace: 4.5 + ((i * 13 + activity.id.length) % 12) / 10, elevation: [-4, 12, 8, -9, 15, -3, 6, -7][i % 8], hr: 144 + (i * 7) % 24 }))
  const chartData = splits.map((s, i) => ({ distance: s.km, pace: 4.3 + ((i * 11) % 16) / 10, heartRate: s.hr, elevation: 22 + Math.sin(i * 1.4) * 19 + i * 4 }))
  return <main className="page-shell detail-page"><Link to="/" className="back-link"><ArrowRight size={14} /> Back to your feed</Link><div className="detail-heading"><div className="activity-header"><AthleteAvatar src={activity.avatar} name={activity.athlete} /><div className="activity-byline"><b>{activity.athlete}</b><span>{activity.time} · {activity.location}</span></div></div><h1>{activity.title}</h1><p>{activity.description}</p></div><div className="detail-summary">{[['DISTANCE', `${activity.distance.toFixed(2)} km`], ['AVG PACE', `${activity.pace} /km`], ['MOVING TIME', activity.duration], ['ELEVATION GAIN', `${activity.elevation} m`]].map(([label, value]) => <div key={label}><span>{label}</span><b>{value}</b></div>)}</div><section className="card detail-map-card"><RouteMap variant={activity.route} large /><div className="detail-map-meta"><span><i className="detail-start-dot" /> Start</span><span><i className="detail-end-dot" /> Finish</span><span><MapPin size={14} /> {activity.location}</span></div></section><div className="detail-analytics-grid"><section className="card splits-card"><div className="detail-card-heading"><div><h2>Splits</h2><p>Steady effort, one kilometer at a time.</p></div><span>KM SPLITS</span></div><div className="split-table"><div className="split-head"><span>KM</span><span>PACE</span><span>ELEV.</span><span>HEART RATE</span></div>{splits.map((split) => <div className="split-row" key={split.km}><b>{split.km}</b><span className="split-pace-value">{`4:${String(Math.round((split.pace % 1) * 60)).padStart(2, '0')}`}<i style={{ width: `${Math.min(100, 54 + split.km * 4)}%` }} /></span><span className={split.elevation > 0 ? 'elevation-up' : 'elevation-down'}>{split.elevation > 0 ? '+' : ''}{split.elevation} m</span><span>{split.hr} <small>bpm</small></span></div>)}</div></section><section className="card performance-card"><div className="detail-card-heading"><div><h2>Performance</h2><p>How the run unfolded.</p></div><select aria-label="Choose performance chart" value={chartTab} onChange={(e) => setChartTab(e.target.value)}><option>Pace & heart rate</option><option>Elevation profile</option></select></div>{chartTab === 'Elevation profile' ? <div className="performance-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData}><CartesianGrid vertical={false} stroke="#eff0f2" strokeDasharray="3 4" /><XAxis dataKey="distance" tickFormatter={(x) => `${x} km`} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8a909b' }} /><YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8a909b' }} /><Tooltip /><Area dataKey="elevation" name="Elevation" stroke="#92b39c" fill="#e1eee5" strokeWidth={2} /></AreaChart></ResponsiveContainer></div> : <div className="performance-chart"><ResponsiveContainer width="100%" height="100%"><ComposedChart data={chartData}><CartesianGrid vertical={false} stroke="#eff0f2" strokeDasharray="3 4" /><XAxis dataKey="distance" tickFormatter={(x) => `${x} km`} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8a909b' }} /><YAxis yAxisId="pace" reversed axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8a909b' }} /><YAxis yAxisId="hr" orientation="right" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#8a909b' }} /><Tooltip /><Line yAxisId="pace" type="monotone" dataKey="pace" name="Pace (min/km)" stroke="#169b62" strokeWidth={2.5} dot={false} /><Area yAxisId="hr" type="monotone" dataKey="heartRate" name="Heart rate" stroke="#e9a1a1" fill="#fff1f1" strokeWidth={1.5} /></ComposedChart></ResponsiveContainer></div>}<div className="chart-legend"><span><i className="legend-orange" /> {chartTab === 'Elevation profile' ? 'Elevation (m)' : 'Pace (min/km)'}</span>{chartTab === 'Pace & heart rate' && <span><i className="legend-pink" /> Heart rate (bpm)</span>}</div><div className="detail-record"><span><Trophy size={14} fill="currentColor" /></span><div><b>{activity.pr || 'A solid effort'}</b><i>Keep showing up. It adds up.</i></div></div></section></div></main>
}

function ProfilePage({ activities, user }) {
  return <main className="page-shell profile-page">
    <div className="page-intro"><div><div className="eyebrow"><span className="live-dot" /> MY PROFILE</div><h1>{user?.name || 'Maya Chen'}<span className="intro-period">.</span></h1><p>Your running profile, goals, and latest progress.</p></div></div>
    <div className="profile-page-grid">
      <SidebarProfile activities={activities} />
      <section className="card profile-details-card">
        <div className="detail-card-heading"><div><h2>Profile details</h2><p>Account information</p></div></div>
        <div className="profile-detail-row"><span>Name</span><b>{user?.name || 'Maya Chen'}</b></div>
        <div className="profile-detail-row"><span>Email</span><b>{user?.email || 'maya@laceup.run'}</b></div>
        <div className="profile-detail-row"><span>Location</span><b>San Francisco, CA</b></div>
        <div className="profile-detail-row"><span>Activities</span><b>{16 + activities.length}</b></div>
        <Link className="profile-edit-link" to="/training">View training log <ArrowRight size={14} /></Link>
      </section>
    </div>
  </main>
}

function UploadActivity({ onAdd, notify }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [sport, setSport] = useState('Run')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16))
  const [distance, setDistance] = useState('')
  const [hours, setHours] = useState('0')
  const [minutes, setMinutes] = useState('30')
  const [seconds, setSeconds] = useState('0')
  const [elevation, setElevation] = useState('0')
  const [effort, setEffort] = useState(5)
  const [notes, setNotes] = useState('')
  const [gear, setGear] = useState('Nike Pegasus 41')
  const [fileName, setFileName] = useState('')
  const totalMinutes = Number(hours) * 60 + Number(minutes) + Number(seconds) / 60
  const pace = Number(distance) > 0 && totalMinutes > 0 ? `${Math.floor(totalMinutes / Number(distance))}:${String(Math.round((totalMinutes / Number(distance) % 1) * 60)).padStart(2, '0')}` : '—:——'
  const handleGpxFile = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const xml = new DOMParser().parseFromString(await file.text(), 'application/xml')
      if (xml.querySelector('parsererror')) {
        notify('This file is not valid GPX. Choose a valid route file.')
        return
      }
      const points = Array.from(xml.querySelectorAll('trkpt, rtept')).map((point) => ({
        lat: Number(point.getAttribute('lat')),
        lon: Number(point.getAttribute('lon')),
        elevation: Number(point.querySelector('ele')?.textContent),
      })).filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lon))
      if (points.length < 2) {
        notify('This GPX file needs at least two valid route points.')
        return
      }
      const radians = (degrees) => degrees * Math.PI / 180
      let meters = 0
      let elevationGain = 0
      points.forEach((point, index) => {
        if (index === 0) return
        const previous = points[index - 1]
        const latDistance = radians(point.lat - previous.lat)
        const lonDistance = radians(point.lon - previous.lon)
        const haversine = Math.sin(latDistance / 2) ** 2 + Math.cos(radians(previous.lat)) * Math.cos(radians(point.lat)) * Math.sin(lonDistance / 2) ** 2
        meters += 6371000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
        if (Number.isFinite(point.elevation) && Number.isFinite(previous.elevation)) elevationGain += Math.max(0, point.elevation - previous.elevation)
      })
      setFileName(file.name)
      setDistance((meters / 1000).toFixed(2))
      setElevation(String(Math.round(elevationGain)))
      notify(`GPX route loaded: ${(meters / 1000).toFixed(2)} km`)
    } catch {
      notify('Could not read this GPX file. Choose a valid route file.')
    }
  }
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!Number(distance) || Number(distance) <= 0 || !title.trim()) {
      notify('Add an activity title and a valid distance to continue.')
      return
    }
    const durationSeconds = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)
    if (durationSeconds <= 0) {
      notify('Add a duration greater than zero to calculate your pace.')
      return
    }
    const activity = { id: `activity-${Date.now()}`, athlete: 'You', avatar: avatar(47), time: new Date(date).toLocaleString(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' }), location: 'San Francisco, CA', title: title.trim(), description: notes.trim() || `A ${sport.toLowerCase()} logged with LaceUp. Effort: ${effort}/10.`, distance: Number(distance), pace, duration: `${String(Math.floor(durationSeconds / 3600)).padStart(2, '0')}:${String(Math.floor(durationSeconds % 3600 / 60)).padStart(2, '0')}:${String(durationSeconds % 60).padStart(2, '0')}`, elevation: Number(elevation) || 0, sport, kudos: 0, liked: false, comments: [], route: Math.floor(Math.random() * routePaths.length), createdAt: true, gear }
    onAdd(activity)
    notify('Activity added to your feed')
    navigate('/')
  }
  return <main className="page-shell upload-page"><Link to="/" className="back-link"><ArrowRight size={14} /> Back to your feed</Link><div className="page-intro"><div><div className="eyebrow"><span className="live-dot" /> EVERY MILE COUNTS</div><h1>Log an activity<span className="intro-period">.</span></h1><p>Big effort or easy miles. It all belongs here.</p></div></div><form className="upload-layout" onSubmit={handleSubmit}><div className="upload-form-column"><section className="card form-card"><div className="form-section-title"><span className="form-icon"><Activity size={17} /></span><div><h2>The basics</h2><p>Tell us a little about your activity.</p></div></div><label className="field-label">Activity title<input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Morning miles by the bay" /></label><div className="form-row"><label className="field-label">Sport type<select value={sport} onChange={(e) => setSport(e.target.value)}>{['Run', 'Walk', 'Trail Run', 'Ride'].map((x) => <option key={x}>{x}</option>)}</select></label><label className="field-label">Date & time<input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} /></label></div><div className="form-row form-row-distance"><label className="field-label">Distance<div className="input-with-unit"><input aria-label="Distance" required type="number" min="0.1" step="0.01" value={distance} onChange={(e) => setDistance(e.target.value)} placeholder="0.00" /><span>km</span></div></label><div className="field-label">Duration<div className="duration-inputs"><label><input aria-label="Hours" type="number" min="0" value={hours} onChange={(e) => setHours(e.target.value)} /><span>hr</span></label><label><input aria-label="Minutes" type="number" min="0" max="59" value={minutes} onChange={(e) => setMinutes(e.target.value)} /><span>min</span></label><label><input aria-label="Seconds" type="number" min="0" max="59" value={seconds} onChange={(e) => setSeconds(e.target.value)} /><span>sec</span></label></div></div></div><div className="form-row"><label className="field-label">Elevation gain<div className="input-with-unit"><input type="number" min="0" value={elevation} onChange={(e) => setElevation(e.target.value)} /><span>m</span></div></label><label className="field-label">Gear used<select value={gear} onChange={(e) => setGear(e.target.value)}><option>Nike Pegasus 41</option><option>Hoka Clifton 9</option><option>Adidas Adizero Boston 12</option><option>No gear selected</option></select></label></div><div className="pace-preview"><span><Zap size={15} /> Calculated average pace</span><b>{pace} <small>/km</small></b></div></section>
      <section className="card form-card effort-card"><div className="form-section-title"><span className="form-icon effort-icon"><Flame size={17} /></span><div><h2>How did it feel?</h2><p>Your effort is personal. No wrong answers.</p></div></div><div className="effort-slider-label"><span>Easy does it</span><b>{effort} <small>/ 10</small></b><span>All-out effort</span></div><input className="effort-slider" aria-label="Perceived exertion" type="range" min="1" max="10" value={effort} onChange={(e) => setEffort(Number(e.target.value))} /><label className="field-label">Notes<textarea rows="3" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything you want to remember about this one?" /></label></section><div className="form-submit-row"><span><Shield size={14} /> Your activities are only shared with your community.</span><button type="submit" className="log-button submit-activity"><Plus size={17} /> Save activity</button></div></div>
      <aside className="upload-side"><section className="card upload-map-preview"><div className="upload-map-label"><MapPin size={14} /> ROUTE PREVIEW</div><RouteMap variant={2} /><div className="route-note"><Sparkles size={14} /><span>Your route will appear on your activity after saving.</span></div></section><section className="card gpx-card"><div className="gpx-icon"><ArrowDown size={17} /></div><h3>Already have a route?</h3><p>Upload a GPX file and we’ll add it to your activity.</p><label className="gpx-upload">{fileName ? <><Check size={15} /> {fileName}</> : <><Plus size={15} /> Choose a GPX file</>}<input type="file" accept=".gpx,application/gpx+xml" onChange={handleGpxFile} /></label><span className="gpx-help">GPX files up to 25 MB</span></section><div className="privacy-note"><Shield size={16} /><p><b>Your activity, your audience.</b><br />You’re in control of who sees every run you share.</p></div></aside></form></main>
}

function LoginPage({ onLogin }) {
  const navigate = useNavigate()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your name.')
      return
    }
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    setSubmitting(true)
    const cleanEmail = email.trim().toLowerCase()
    try {
      if (!firebaseReady) {
        onLogin({
          name: mode === 'signup' ? name.trim() : cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
          email: cleanEmail,
        })
      } else if (mode === 'signup') {
        const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password)
        await updateProfile(credential.user, { displayName: name.trim() })
        try {
          await setDoc(doc(db, 'users', credential.user.uid), {
            uid: credential.user.uid,
            displayName: name.trim(),
            email: cleanEmail,
            createdAt: serverTimestamp(),
          })
        } catch {
          setError('Your account was created, but we could not save your profile. Please try logging in again.')
          return
        }
        onLogin({ name: name.trim(), email: cleanEmail })
      } else {
        const credential = await signInWithEmailAndPassword(auth, cleanEmail, password)
        const profile = await getDoc(doc(db, 'users', credential.user.uid))
        onLogin({
          name: profile.exists()
            ? profile.data().displayName || credential.user.displayName || cleanEmail.split('@')[0]
            : credential.user.displayName || cleanEmail.split('@')[0],
          email: cleanEmail,
        })
      }
      navigate('/')
    } catch (authError) {
      const messages = {
        'auth/email-already-in-use': 'An account already exists for this email. Please log in instead.',
        'auth/invalid-credential': 'That email or password is incorrect.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/weak-password': 'Choose a password with at least 6 characters.',
        'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
        'auth/network-request-failed': 'Network error. Check your connection and try again.',
        'auth/operation-not-allowed': 'Email and password sign-in is not enabled in Firebase yet.',
      }
      setError(messages[authError.code] || 'Unable to complete sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return <main className="page-shell auth-page">
    <section className="card auth-card">
      <div className="auth-brand"><img className="brand-mark" src="/favicon.svg?v=4" alt="" /><span>Lace<span className="brand-light">Up</span></span></div>
      <div className="auth-heading"><div className="eyebrow"><span className="live-dot" /> YOUR NEXT MILE STARTS HERE</div><h1>{mode === 'login' ? 'Welcome back.' : 'Create an account.'}</h1><p>{mode === 'login' ? 'Log in to get back to your running community.' : 'Join LaceUp and keep every run connected.'}</p></div>
      {!firebaseReady && <p className="auth-config-note">Firebase isn’t configured yet. This is demo mode; set up Firebase to enable real accounts.</p>}
      <div className="auth-tabs" role="tablist" aria-label="Account options">
        <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError('') }}><LogIn size={15} /> Log in</button>
        <button type="button" role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'selected' : ''} onClick={() => { setMode('signup'); setError('') }}><UserRound size={15} /> Create account</button>
      </div>
      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === 'signup' && <label className="field-label">Full name<input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" placeholder="Maya Chen" /></label>}
        <label className="field-label">Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" /></label>
        <label className="field-label">Password<input required minLength={firebaseReady ? 6 : 1} type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="Enter your password" /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" className="auth-submit" disabled={submitting} aria-label={mode === 'login' ? 'Submit login' : 'Submit account creation'}>{submitting ? 'Please wait…' : mode === 'login' ? <><LogIn size={16} /> Log in</> : <><UserRound size={16} /> Create account</>}</button>
      </form>
    </section>
  </main>
}

function AppLayout() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    if (firebaseReady) return null
    if (localStorage.getItem('stridepulse.loggedOut') === 'true') return null
    try {
      return JSON.parse(localStorage.getItem('stridepulse.user') || 'null') || { name: 'Maya Chen', email: 'maya@laceup.run' }
    } catch {
      return { name: 'Maya Chen', email: 'maya@laceup.run' }
    }
  })
  useEffect(() => {
    if (!firebaseReady) return undefined
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null)
        return
      }
      setUser({
        name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
        email: firebaseUser.email,
      })
    })
  }, [])
  const [activities, setActivities] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('stridepulse.activities') || 'null')
      return Array.isArray(saved) && saved.length ? saved : seedActivities
    } catch { return seedActivities }
  })
  const [toast, setToast] = useState('')
  const notify = (message) => { setToast(message); window.clearTimeout(window.toastTimer); window.toastTimer = window.setTimeout(() => setToast(''), 2600) }
  const updateActivity = (id, patch) => setActivities((current) => {
    const next = current.map((a) => a.id === id ? { ...a, ...patch } : a)
    localStorage.setItem('stridepulse.activities', JSON.stringify(next))
    return next
  })
  const addActivity = (activity) => setActivities((current) => {
    const next = [activity, ...current]
    localStorage.setItem('stridepulse.activities', JSON.stringify(next))
    return next
  })
  const login = (nextUser) => {
    setUser(nextUser)
    localStorage.removeItem('stridepulse.loggedOut')
    localStorage.setItem('stridepulse.user', JSON.stringify(nextUser))
  }
  const logout = async () => {
    if (firebaseReady) {
      try {
        await signOut(auth)
      } catch {
        notify('Unable to log out. Please try again.')
        return
      }
    }
    setUser(null)
    localStorage.setItem('stridepulse.loggedOut', 'true')
    localStorage.removeItem('stridepulse.user')
    navigate('/login')
  }
  return <><Header user={user} onLogout={logout} /><Routes><Route path="/" element={<Dashboard activities={activities} updateActivity={updateActivity} notify={notify} />} /><Route path="/training" element={<Training activities={activities} />} /><Route path="/explore" element={<Explore />} /><Route path="/challenges" element={<Challenges activities={activities} />} /><Route path="/activity/:id" element={<ActivityDetail activities={activities} />} /><Route path="/profile" element={user ? <ProfilePage activities={activities} user={user} /> : <LoginPage onLogin={login} />} /><Route path="/upload" element={<UploadActivity onAdd={addActivity} notify={notify} />} /><Route path="/login" element={<LoginPage onLogin={login} />} /><Route path="*" element={<Dashboard activities={activities} updateActivity={updateActivity} notify={notify} />} /></Routes><footer className="site-footer"><span><img className="brand-mark" src="/favicon.svg?v=4" alt="" />LaceUp</span><span>Find your pace. Find your people.</span><span>© 2025 LaceUp</span></footer>{toast && <div className="toast-message"><Check size={15} /> {toast}</div>}</>
}

function App() {
  return <BrowserRouter><AppLayout /></BrowserRouter>
}

export default App
