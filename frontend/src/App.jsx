import { useEffect, useState } from "react";
import { api } from "./api";
import "./styles.css";

export default function App() {
  const [view, setView] = useState("home");
  const [properties, setProperties] = useState([]);
  const [applications, setApplications] = useState([]);
  const [filters, setFilters] = useState({ location: "", max_price: "", beds: "", type: "" });
  const [selected, setSelected] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(Boolean(api.getAccess()));
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const loadProperties = async (params = filters) => {
    try {
      const data = await api.getProperties(params);
      setProperties(Array.isArray(data) ? data : data.results || []);
      setError("");
    } catch {
      setError("Could not reach http://127.0.0.1:8000/api/properties/");
    }
  };

  const loadApplications = async () => {
    if (!signedIn) return;
    try {
      const data = await api.getApplications();
      setApplications(Array.isArray(data) ? data : data.results || []);
    } catch {
      setApplications([]);
    }
  };

  useEffect(() => { loadProperties(); }, []);
  useEffect(() => { if (view === "dashboard") loadApplications(); }, [view, signedIn]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api.login(fd.get("username"), fd.get("password"));
      setSignedIn(true);
      setAuthOpen(false);
      notify("Signed in with JWT");
      loadApplications();
    } catch (err) {
      notify(err.message);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await api.createApplication({
        property: selected.id,
        applicant_name: fd.get("name"),
        applicant_email: fd.get("email"),
        move_in_date: fd.get("move_in_date"),
        monthly_income: fd.get("income"),
      });
      setSelected(null);
      notify("Application submitted");
      if (signedIn) loadApplications();
    } catch {
      notify("Failed to submit application");
    }
  };

  const handleAppStatus = async (id, status) => {
    try {
      await api.updateApplicationStatus(id, status);
      notify(`Application ${status.toLowerCase()}`);
      loadApplications();
      loadProperties();
    } catch {
      notify("Sign in as property owner to update status");
    }
  };

  const displayed = view === "hot" ? properties.filter((p) => p.hot) : properties;

  return (
    <div>
      <header className="site-header">
        <div className="nav-wrap">
          <button onClick={() => setView("home")} className="glass-pill brand-btn">
            <span className="brand-dot" />
            <span className="serif brand-name">Estate</span>
          </button>

          <nav className="glass-pill nav-links">
            {["home", "catalog", "hot", "dashboard"].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`nav-btn ${view === v ? "active" : ""}`}
              >
                {v === "hot" ? "Hot offers" : v === "home" ? "About" : v[0].toUpperCase() + v.slice(1)}
              </button>
            ))}
          </nav>

          <button
            className="glass-pill auth-btn"
            onClick={() => {
              if (signedIn) { api.logout(); setSignedIn(false); notify("Signed out"); }
              else setAuthOpen(true);
            }}
          >
            {signedIn ? "Sign out" : "Log in"}
          </button>
        </div>
      </header>

      {error && (
        <div className="container">
          <div className="alert-banner">{error}</div>
        </div>
      )}

      {view === "home" && (
        <main className="hero-outer">
          <section className="hero-card">
            <div className="hero-scrim" />
            <div className="hero-copy">
              <h1 className="serif hero-title">
                Redefining<br />
                <span className="italic indent">modern living</span>
              </h1>
              <p className="hero-sub">Connected live to your Django REST &amp; SimpleJWT backend.</p>
            </div>
            <div className="search-wrap">
              <form
                className="search-bar"
                onSubmit={(e) => { e.preventDefault(); loadProperties(filters); setView("catalog"); }}
              >
                <div className="search-field">
                  <span className="search-label">Location</span>
                  <input placeholder="Lalitpur..." value={filters.location} onChange={(e) => setFilters({ ...filters, location: e.target.value })} />
                </div>
                <div className="search-field">
                  <span className="search-label">Max rent ($)</span>
                  <input type="number" placeholder="2000" value={filters.max_price} onChange={(e) => setFilters({ ...filters, max_price: e.target.value })} />
                </div>
                <div className="search-field">
                  <span className="search-label">Bedrooms</span>
                  <select value={filters.beds} onChange={(e) => setFilters({ ...filters, beds: e.target.value })}>
                    <option value="">Any beds</option>
                    <option value="1">1+ bed</option>
                    <option value="2">2+ beds</option>
                    <option value="3">3+ beds</option>
                  </select>
                </div>
                <div className="search-field">
                  <span className="search-label">Type</span>
                  <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
                    <option value="">All types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Penthouse">Penthouse</option>
                    <option value="Villa">Villa</option>
                    <option value="Townhouse">Townhouse</option>
                  </select>
                </div>
                <button className="btn btn-dark">Search</button>
              </form>
            </div>
          </section>
        </main>
      )}

      {(view === "catalog" || view === "hot") && (
        <main className="section-pad container">
          <h1 className="serif page-title">
            Curated <span className="italic">{view === "hot" ? "hot offers" : "residences"}</span>
          </h1>
          <div className="cards-grid">
            {displayed.map((p) => (
              <article key={p.id} className="prop-card" onClick={() => setSelected(p)}>
                {p.image && <img src={p.image} alt={p.title} />}
                <div className="prop-body">
                  <div className="prop-top">
                    <h3 className="prop-title">{p.title}</h3>
                    <span className="serif prop-price">${Number(p.price).toLocaleString()}<span>/mo</span></span>
                  </div>
                  <p className="prop-meta">{p.location} · {p.property_type}</p>
                </div>
              </article>
            ))}
          </div>
        </main>
      )}

      {view === "dashboard" && (
        <main className="section-pad container">
          <h1 className="serif page-title">Property <span className="italic">dashboard</span></h1>
          {!signedIn ? (
            <button className="btn btn-dark" onClick={() => setAuthOpen(true)}>Sign in to manage applications</button>
          ) : (
            <div className="app-grid">
              {applications.map((a) => (
                <div key={a.id} className="app-card">
                  <div className="prop-top">
                    <strong>{a.applicant_name}</strong>
                    <span className="pill">{a.status}</span>
                  </div>
                  <p className="prop-meta">{a.property_title}</p>
                  {a.status === "Pending" && (
                    <div className="app-actions">
                      <button className="btn btn-dark" style={{ flex: 1 }} onClick={() => handleAppStatus(a.id, "Approved")}>Approve</button>
                      <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => handleAppStatus(a.id, "Rejected")}>Reject</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)}>✕</button>
            <h2 className="serif" style={{ fontSize: 32 }}>{selected.title}</h2>
            <p className="prop-meta" style={{ marginTop: 8 }}>{selected.description}</p>
            <form className="form-stack" onSubmit={handleApply}>
              <input name="name" className="input" required placeholder="Full name" />
              <input name="email" className="input" type="email" required placeholder="Email" />
              <input name="move_in_date" className="input" type="date" required />
              <input name="income" className="input" required placeholder="Monthly income" />
              <button className="btn btn-dark btn-block">Submit application</button>
            </form>
          </div>
        </div>
      )}

      {authOpen && (
        <div className="modal-backdrop" onClick={() => setAuthOpen(false)}>
          <form className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()} onSubmit={handleLogin}>
            <button type="button" className="modal-close" onClick={() => setAuthOpen(false)}>✕</button>
            <h2 className="serif" style={{ fontSize: 38 }}>Welcome <span className="italic">back</span></h2>
            <div className="form-stack">
              <input name="username" className="input" required placeholder="Username" />
              <input name="password" className="input" type="password" required placeholder="Password" />
              <button className="btn btn-dark btn-block">Log in</button>
            </div>
          </form>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}