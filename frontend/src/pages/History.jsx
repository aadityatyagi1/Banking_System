import { useEffect, useState } from "react";
import { getUserAccounts, getHistory } from "../api";
import { errMsg } from "../api/axios";
import { formatMoney } from "../components/AccountCard";

export default function History() {
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState("");
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getUserAccounts()
      .then((res) => {
        const d = res.data;
        const list = d.accounts ?? d.allAccount ?? d.account ?? d;
        const arr = Array.isArray(list) ? list : [];
        setAccounts(arr);
        if (arr[0]) setAccountId(arr[0]._id);
      })
      .catch((e) => setError(errMsg(e)));
  }, []);

  useEffect(() => {
  if (!accountId) return;
  getHistory(accountId)
    .then((res) => setEntries(res.data.ladgerEntries || []))
    .catch((e) => setError(errMsg(e)));
}, [accountId]);

  return (
    <>
      <h1>History</h1>
      <label style={{ maxWidth: 440, margin: "1rem 0" }}>Account
        <select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          {accounts.map((a) => <option key={a._id} value={a._id}>{a._id}</option>)}
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      <div className="card">
        {entries.length === 0 ? (
          <p className="muted">No transactions on this account yet.</p>
        ) : (
          <table>
            <thead><tr><th>Date</th><th>Type</th><th>Amount</th></tr></thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e._id}>
                  <td>{new Date(e.createdAt).toLocaleString("en-IN")}</td>
                  <td className={e.type === "CREDIT" ? "credit" : "debit"}>{e.type}</td>
                  <td>{formatMoney(e.ammount ?? e.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}