"use client";

import { signIn, signOut } from "next-auth/react";
import { useState } from "react";

export function SignInButton() {
  const [pending, setPending] = useState(false);
  return <button className="auth-button" disabled={pending} onClick={() => { setPending(true); void signIn("google", { callbackUrl: "/login" }).catch(() => setPending(false)); }}>{pending ? "Redirecting…" : "Continue with Google"}</button>;
}

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  return <button className="auth-button" disabled={pending} onClick={() => { setPending(true); void signOut({ callbackUrl: "/login" }).catch(() => setPending(false)); }}>{pending ? "Signing out…" : "Sign out"}</button>;
}
