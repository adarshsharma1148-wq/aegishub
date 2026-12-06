"use client";

import { useEffect, useRef, useState } from "react";
import { Smartphone, Loader2, AlertCircle } from "lucide-react";

const PHONE_EMAIL_SCRIPT_SRC = "https://www.phone.email/sign_in_button_v1.js";
const DEFAULT_CLIENT_ID = "15695407177920574360";

interface AuthenticatedUser {
  role: string;
  primary_domain?: string | null;
}

interface PhoneEmailSignInProps {
  onSuccess: (user: AuthenticatedUser) => Promise<void> | void;
}

declare global {
  interface Window {
    phoneEmailListener?: (userObj: { user_json_url?: string }) => void;
  }
}

export function PhoneEmailSignIn({ onSuccess }: PhoneEmailSignInProps) {
  const clientId = process.env.NEXT_PUBLIC_PHONE_EMAIL_CLIENT_ID || DEFAULT_CLIENT_ID;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const [verifying, setVerifying] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    window.phoneEmailListener = async (userObj: { user_json_url?: string }) => {
      if (cancelled) return;
      const url = userObj?.user_json_url;
      if (!url) {
        setError("Phone verification did not return a verification URL.");
        return;
      }

      setError("");
      setVerifying(true);
      try {
        const res = await fetch("/api/auth/phone-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_json_url: url }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Phone sign-in verification failed.");
        }
        if (!cancelled) {
          await onSuccessRef.current(data.user);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to verify phone sign-in.");
        }
      } finally {
        if (!cancelled) {
          setVerifying(false);
        }
      }
    };

    // Remove any stale script tag before appending so re-mounting /login always hydrates the button without duplicates
    document
      .querySelectorAll<HTMLScriptElement>(`script[src="${PHONE_EMAIL_SCRIPT_SRC}"]`)
      .forEach((el) => el.remove());

    const script = document.createElement("script");
    script.src = PHONE_EMAIL_SCRIPT_SRC;
    script.async = true;
    script.onload = () => {
      if (!cancelled) setScriptReady(true);
    };
    script.onerror = () => {
      if (!cancelled) {
        setError("Could not load Phone.email sign-in widget. Please check your connection.");
      }
    };
    document.body.appendChild(script);

    return () => {
      cancelled = true;
      delete window.phoneEmailListener;
      script.remove();
    };
  }, []);

  return (
    <div className="space-y-3">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-white/10" />
        <span className="mx-3 shrink-0 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
          Or sign in with phone
        </span>
        <div className="flex-grow border-t border-white/10" />
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-950/60 p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs text-slate-300">
          <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
          <span>Instant OTP verification via Phone.email</span>
        </div>

        {verifying ? (
          <div className="flex items-center gap-2 py-2 text-xs font-medium text-emerald-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verifying phone number &amp; creating session...</span>
          </div>
        ) : (
          <div ref={containerRef} className="min-h-[42px] flex items-center justify-center">
            <div className="pe_signin_button" data-client-id={clientId} />
          </div>
        )}

        {!scriptReady && !error && (
          <div className="text-[11px] text-slate-500">Loading phone sign-in button...</div>
        )}
      </div>
    </div>
  );
}
