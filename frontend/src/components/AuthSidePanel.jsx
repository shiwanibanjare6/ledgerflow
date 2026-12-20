import { FiCheckCircle } from "react-icons/fi";

const POINTS = [
  "Double-entry ledger that never saves an unbalanced transaction",
  "Separate books for every organization you run",
  "Owner, Admin, Analyst and Viewer roles for your team",
];

// Left half of the login and signup cards
export default function AuthSidePanel({ title }) {
  return (
    <div className="signupleft auth-panel">
      <h2>{title}</h2>
      <ul>
        {POINTS.map((point) => (
          <li key={point}>
            <FiCheckCircle />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
