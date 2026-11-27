"use client";

import { useEffect, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type State = "loading" | "enroll" | "verify" | "complete" | "error";
export function AdminAuthPanel({ signedIn, isAdmin, googleAvailable }: { signedIn: boolean; isAdmin: boolean; googleAvailable: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<State>("loading");
  const [secret, setSecret] = useState("");
  const [qr, setQr] = useState("");
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!isAdmin) return;
    const controller = new AbortController();
    void fetch("/api/admin/mfa", { cache: "no-store", signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("Unable to check MFA status.");
      const data = await response.json() as { enrolled: boolean };
      setState(data.enrolled ? "verify" : "enroll");
    }).catch(() => { if (!controller.signal.aborted) setState("error"); });
    return () => controller.abort();
  }, [isAdmin]);
  async function call(action: "enroll" | "verify") {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/admin/mfa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(action === "verify" ? { action, code } : { action }) });
      const result = await response.json() as { error?: string; secret?: string; qr?: string; recoveryCodes?: string[] };
      if (!response.ok) throw new Error(result.error || "MFA request failed.");
      if (action === "enroll") { setSecret(result.secret ?? ""); setQr(result.qr ?? ""); }
      else {
        setSecret(""); setQr(""); setCode("");
        if (result.recoveryCodes?.length) { setCodes(result.recoveryCodes); setState("complete"); }
        else { router.replace("/admin"); router.refresh(); }
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : "MFA request failed."); }
    finally { setBusy(false); }
  }
  if (!signedIn) return <><p>Sign in with the owner’s Google account.</p>{googleAvailable && <button onClick={() => void signIn("google", { callbackUrl: "/admin-auth" })}>Continue with Google</button>}</>;
  if (!isAdmin) return <><p>This account does not have administrator access.</p><button onClick={() => void signOut({ callbackUrl: "/admin-auth" })}>Sign out</button></>;
  return <><p className="admin-auth-copy">Use your authenticator or a recovery code to continue.</p>{state === "loading" && <p role="status">Checking your account…</p>}{state === "error" && <p role="alert">Unable to check MFA status. Refresh and try again.</p>}{state === "enroll" && !secret && <button className="admin-auth-primary" disabled={busy} onClick={() => void call("enroll")}>Set up authenticator</button>}{state === "enroll" && secret && <div className="admin-auth-setup"><p>Scan with your authenticator, or enter this key manually.</p>{qr && <Image src={qr} alt="Authenticator setup QR code" width={200} height={200} unoptimized />}<p>Setup key<br /><code>{secret}</code></p></div>}{(state === "verify" || (state === "enroll" && secret)) && <form className="admin-auth-form" onSubmit={event => { event.preventDefault(); void call("verify"); }}><label htmlFor="mfa-code">{state === "enroll" ? "Authenticator code" : "Authenticator or recovery code"}</label><input id="mfa-code" autoComplete="one-time-code" value={code} onChange={event => setCode(event.target.value)} maxLength={32} required /><button className="admin-auth-primary" disabled={busy}>{busy ? "Verifying…" : "Verify"}</button></form>}{state === "complete" && codes.length > 0 && <><h2>Save your recovery codes</h2><p>These codes are shown once. Each can be used once.</p><ul className="admin-recovery-codes">{codes.map(value => <li key={value}><code>{value}</code></li>)}</ul><button className="admin-auth-primary" onClick={() => { router.replace("/admin"); router.refresh(); }}>I’ve saved my codes</button></>}<p role="alert">{message}</p><button className="admin-auth-logout" onClick={() => void signOut({ callbackUrl: "/admin-auth" })}>Sign out</button></>;
}
