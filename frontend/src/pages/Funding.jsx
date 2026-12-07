import { useRef, useState } from "react";
import { systemFunding } from "../api";
import { errMsg } from "../api/axios";

// Only works when logged in as the system user.
export default function Funding() {
  const [form, setForm] = useState({ toAccount: "", amount: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const keyRef = useRef(crypto.randomUUID());

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    keyRef.current = crypto.randomUUID();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const res = await systemFunding({
        toAccount: form.toAccount.trim(),
        amount: Number(form.amount),
        idempotencyKey: keyRef.current,
      });
      setSuccess(res.data.message || "Account funded.");
      keyRef.current = crypto.randomUUID();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={onSubmit}>
      <h1>Fund an account</h1>
      <p className="muted">
        Available to the system user only. Moves money from the system account.
      </p>
      <label>
        Account ID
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
          value={form.amount}
          onChange={onChange}
          required
        />
      </label>
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}
      <button className="btn" disabled={busy}>
        {busy ? "Funding…" : "Fund account"}
      </button>
    </form>
  );
}
