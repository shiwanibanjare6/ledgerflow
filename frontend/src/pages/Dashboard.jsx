import { useEffect, useState } from "react";
import Dash from "../components/Dash";
import Transactions from "../components/Transactions";
import Accounts from "../components/Accounts";
import Ledger from "../components/Ledger";
import Users from "../components/Users";
import { getMyself } from "../api/auth";
import { FiGrid, FiRepeat, FiCreditCard, FiBookOpen, FiUsers } from "react-icons/fi";

const NAV_ITEMS = [
    { key: "dashboard", label: "Dashboard", icon: FiGrid },
    { key: "transactions", label: "Transactions", icon: FiRepeat },
    { key: "accounts", label: "Accounts", icon: FiCreditCard },
    { key: "ledger", label: "Ledger", icon: FiBookOpen },
    { key: "users", label: "Team", icon: FiUsers },
];

export default function Dashboard() {
    const [activeComponent, setActiveComponent] = useState("dashboard");
    const [orgs, setOrgs] = useState([]); // store all orgs with id & name
    const [selectedOrg, setSelectedOrg] = useState(null);

    const getButtonClass = (name) => (activeComponent === name ? "active" : "");

    const getOrgs = async () => {
        try {
            const res = await getMyself();

            if (res?.data?.user?.memberships && Array.isArray(res.data.user.memberships)) {
                const orgList = res.data.user.memberships.map((m) => ({
                    orgId: m.org.id,
                    orgName: m.org.name
                }));

                setOrgs(orgList);

                // Set first org as default selected
                if (orgList.length > 0) {
                    setSelectedOrg(orgList[0]);
                }
            } else {
                console.warn("No memberships found", res);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        getOrgs();
    }, []);

    return (
        <div className="wholepage">
            <div className="navbar">
                <img src="/logo.svg" alt="logo" />
                <select
                    className="org-selector"
                    value={selectedOrg?.orgId || ""}
                    onChange={(e) => {
                        const org = orgs.find((o) => o.orgId === e.target.value);
                        setSelectedOrg(org || null);
                    }}
                >
                    {orgs.map((org) => (
                        <option key={org.orgId} value={org.orgId}>
                            {org.orgName}
                        </option>
                    ))}
                    <option value="create">+ Create Organization</option>
                </select>
            </div>

            <div className="mainside">
                <nav className="leftside">
                    {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
                        <button key={key} className={getButtonClass(key)} onClick={() => setActiveComponent(key)}>
                            <Icon className="nav-icon" />
                            {label}
                        </button>
                    ))}
                </nav>

                <div className="rightside">
                    {activeComponent === "dashboard" && <Dash org={selectedOrg} />}
                    {activeComponent === "transactions" && <Transactions org={selectedOrg} />}
                    {activeComponent === "accounts" && <Accounts org={selectedOrg} />}
                    {activeComponent === "ledger" && <Ledger org={selectedOrg} />}
                    {activeComponent === "users" && <Users org={selectedOrg} />}
                </div>
            </div>
        </div>
    );
}