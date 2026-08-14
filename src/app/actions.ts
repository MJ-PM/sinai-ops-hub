"use server";

import { cookies } from "next/headers";

const DEMO_PASSWORD = "sinai123";

export interface SignInResult {
  ok: boolean;
  error?: string;
}

export async function signIn(
  _prevState: SignInResult | null,
  formData: FormData
): Promise<SignInResult> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email.includes("@")) {
    return { ok: false, error: "Enter a valid work email address." };
  }
  if (password !== DEMO_PASSWORD) {
    return {
      ok: false,
      error: "Incorrect password. For this demonstration, use: sinai123",
    };
  }

  const store = await cookies();
  store.set("sinai_session", Buffer.from(email).toString("base64url"), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return { ok: true };
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.delete("sinai_session");
}