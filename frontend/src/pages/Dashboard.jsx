import { useEffect, useState, useCallback } from "react";
import { createAccount, getUserAccounts } from "../api";
import { errMsg } from "../api/axios";
import AccountCard from "../components/AccountCard";

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await getUserAccounts();
      const d = res.data;
      const list = d.accounts ?? d.allAccount ?? d.account ?? d;
      setAccounts(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onCreate = async () => {
    setCreating(true);
    setError("");
    try {
      await createAccount();
      await load();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="row between head">
        <h1>Your accounts</h1>
        <button className="btn" onClick={onCreate} disabled={creating}>
          {creating ? "Opening…" : "Open new account"}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">Loading accounts…</p>}

      {!loading && accounts.length === 0 && (
        <div className="card empty">
          <p>You don’t have an account yet. Open one to start sending and receiving money.</p>
        </div>
      )}

      <div className="grid">
        {accounts.map((a) => <AccountCard key={a._id} account={a} />)}
      </div>
    </>
  );
}