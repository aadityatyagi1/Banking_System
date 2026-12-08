import { useEffect, useRef, useState } from "react";
import { createTransfer, getUserAccounts } from "../api";
import { errMsg } from "../api/axios";

export default function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({
    fromAccount: "",
    toAccount: "",
    amount: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // One key per attempt; reused on retry so the backend never double-charges
  const keyRef = useRef(crypto.randomUUID());

  useEffect(() => {
    getUserAccounts()
      .then((res) => {
        const d = res.data;
        const list = d.accounts ?? d.allAccount ?? d.account ?? d;
        const arr = Array.isArray(list) ? list : [];
        setAccounts(arr);
        if (arr[0]) setForm((f) => ({ ...f, fromAccount: arr[0]._id }));
      })
      .catch((e) => setError(errMsg(e)));
  }, []);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    keyRef.current = crypto.randomUUID(); // details changed = new transfer
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (form.fromAccount === form.toAccount.trim())
      return setError("Choose a different receiving account.");
    if (Number(form.amount) < 1) return setError("The minimum transfer is 1.");

    setBusy(true);
    try {
      const res = await createTransfer({
        fromAccount: form.fromAccount,
        toAccount: form.toAccount.trim(),
        ammount: Number(form.amount),
        idempotencyKey: keyRef.current,
      });
      setSuccess(res.data.message || "Transfer completed.");
      setForm({ ...form, toAccount: "", amount: "" });
      keyRef.current = crypto.randomUUID(); // success: next transfer gets a fresh key
    } catch (err) {
      setError(errMsg(err)); // key is kept so a retry is safe
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={onSubmit}>
      <h1>Send money</h1>
      <label>
        From
        <select
          name="fromAccount"
          value={form.fromAccount}
          onChange={onChange}
          required
        >
          {accounts.map((a) => (
            <option key={a._id} value={a._id}>
              {a._id} ({a.currency})
            </option>
          ))}
        </select>
      </label>
      <label>
        To account ID
        <input
          name="toAccount"
          value={form.toAccount}
          onChange={onChange}
          required
        />
      </label>
      <label>
        Amount
        <input
          name="amount"
          type="number"
          min="1"
          step="any"
          value={form.amount}
          onChange={onChange}
          required
        />
      </label>
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
      <button className="btn" disabled={busy || accounts.length === 0}>
        {busy ? "Sending…" : "Send money"}
      </button>
    </form>
  );
}
