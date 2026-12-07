import { useState } from "react";
import { getBalance } from "../api";
import { errMsg } from "../api/axios";

export const formatMoney = (n, currency = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(
    Number(n) || 0,
  );

export default function AccountCard({ account }) {
  const [balance, setBalance] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const loadBalance = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await getBalance(account._id);
      const d = res.data;
      setBalance(d.balance ?? d.Balance ?? d.data ?? d);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const copyId = async () => {
    await navigator.clipboard.writeText(account._id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <article className="card account">
      <div className="row between">
        <span className={`pill ${account.status?.toLowerCase()}`}>
          {account.status}
        </span>
        <span className="muted">{account.currency}</span>
      </div>

      <p className="amount">
        {balance === null ? "••••••" : formatMoney(balance, account.currency)}
      </p>

      <button className="idbox" onClick={copyId} title="Copy account ID">
        {account._id} <span>{copied ? "Copied" : "Copy"}</span>
      </button>

      {error && <p className="error">{error}</p>}

      <button className="btn" onClick={loadBalance} disabled={busy}>
        {busy
          ? "Checking…"
          : balance === null
            ? "Show balance"
            : "Refresh balance"}
      </button>
    </article>
  );
}
