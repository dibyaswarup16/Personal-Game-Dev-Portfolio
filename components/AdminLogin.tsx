"use client";

import { FormEvent, useState } from "react";
import { Lock, Mail } from "lucide-react";
import { ADMIN_AUTH_KEY, createAdminEntryToken, createAdminSession, verifyAdminLogin } from "@/lib/adminAuth";

export function AdminLogin() {
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("Temporary development authentication. Replace with real auth before launch.");
  const [showReset, setShowReset] = useState(false);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (await verifyAdminLogin(identity, password)) {
      window.localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(createAdminSession("owner")));
      createAdminEntryToken();
      window.location.href = "/admin/dashboard";
      return;
    }

    setMessage("Incorrect username/email or password.");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-5 text-white">
      <form onSubmit={login} className="glass w-full max-w-md rounded-lg p-7">
        <div className="grid h-12 w-12 place-items-center rounded-lg bg-cyan text-ink">
          <Lock size={22} />
        </div>
        <h1 className="mt-6 font-display text-3xl font-black">Admin Login</h1>
        <p className="mt-2 text-sm leading-6 text-white/62">{message}</p>

        <label className="mt-6 block text-sm font-bold text-white/70" htmlFor="identity">
          Username or Email
        </label>
        <input
          id="identity"
          value={identity}
          onChange={(event) => setIdentity(event.target.value.trim())}
          className="mt-2 w-full rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-white outline-none focus:border-cyan"
          placeholder="Enter username or email"
        />

        <label className="mt-4 block text-sm font-bold text-white/70" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-white outline-none focus:border-cyan"
          type="password"
          placeholder="Enter password"
        />

        <button className="btn mt-5 w-full bg-cyan text-ink" type="submit">
          Login
        </button>

        <button
          onClick={() => setShowReset(true)}
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-ember hover:text-white"
          type="button"
        >
          <Mail size={16} /> Forgot Password?
        </button>

        {showReset ? (
          <div className="mt-4 rounded-md border border-ember/30 bg-ember/10 p-4 text-sm leading-6 text-white/72">
            Password reset is available only for the website owner. A reset request will be sent to Dibya Swarup.
            <br />
            Reset request email: dibyaswarup16@gmail.com
            <br />
            Phone recovery option: 8*******31
          </div>
        ) : null}
      </form>
    </main>
  );
}
