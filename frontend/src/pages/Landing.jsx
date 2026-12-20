import { useNavigate } from "react-router-dom";
import { FiBookOpen, FiUsers, FiPieChart, FiRotateCcw } from "react-icons/fi";

const FEATURES = [
  {
    icon: FiBookOpen,
    title: "Double-entry by design",
    text: "Every transaction must balance. Debits equal credits, or it is never saved.",
  },
  {
    icon: FiRotateCcw,
    title: "Reversals, not deletes",
    text: "Mistakes are corrected with offsetting entries, so the audit trail stays complete.",
  },
  {
    icon: FiUsers,
    title: "Teams and roles",
    text: "Run several organizations, each with Owner, Admin, Analyst and Viewer access.",
  },
  {
    icon: FiPieChart,
    title: "Live insights",
    text: "Income, expenses, category breakdown and running balances on one dashboard.",
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landingpage">
      <header className="landingnavbar">
        <div className="logobox">
          <img src="/logo.svg" alt="LedgerFlow" />
        </div>
        <div className="landingnavbtn">
          <button className="loginnavbtn" onClick={() => navigate("/login")}>
            Log in
          </button>
          <button className="signupnavbtn" onClick={() => navigate("/signup")}>
            Sign up
          </button>
        </div>
      </header>

      <main className="hero">
        <span className="hero-badge">Multi-tenant accounting for small teams</span>
        <h1>
          Books that always <span>balance</span>.
        </h1>
        <p>
          LedgerFlow keeps a double-entry ledger for every organization you run, with
          role-based access for your team and a live view of where the money goes.
        </p>
        <div className="hero-actions">
          <button className="hero-primary" onClick={() => navigate("/signup")}>
            Create your organization
          </button>
          <button className="hero-secondary" onClick={() => navigate("/login")}>
            I already have an account
          </button>
        </div>

        <section className="feature-grid">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <article className="feature-card" key={title}>
              <Icon className="feature-icon" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
