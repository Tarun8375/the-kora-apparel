import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { SignInButton, SignOutButton } from "./sign-in-button";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  const googleAvailable = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  return <main className="auth-page"><div className="auth-panel"><p className="eyebrow">KORA APPAREL / ACCOUNT</p><h1>{session?.user ? "Your account" : "Sign in or create an account"}</h1><p>{session?.user ? "You are signed in." : googleAvailable ? "Continue with your Google account to sign in or register." : "Sign-in is currently unavailable."}</p>{session?.user ? <SignOutButton /> : googleAvailable ? <SignInButton /> : null}</div></main>;
}
