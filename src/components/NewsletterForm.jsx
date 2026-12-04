import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMsg("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Unable to subscribe.");
        return;
      }
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  };

  if (status === "done") {
    return (
      <div className="inline-flex items-center gap-3 border border-champagne/60 bg-ivory-light px-6 py-4 text-xs uppercase tracking-[0.18em] text-charcoal">
        <Check className="w-4 h-4 text-champagne-dark" />
        Thank you. You are on the AVÉL private list.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          aria-label="Email address"
          className="input-luxury flex-1"
        />
        <button type="submit" disabled={status === "submitting"} className="btn-primary shrink-0 gap-2">
          {status === "submitting" ? "Joining..." : "Subscribe"}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
      {status === "error" && <p className="text-xs text-red-700 mt-2.5 text-left">{errorMsg}</p>}
    </form>
  );
}
