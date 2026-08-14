import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  const store = await cookies();
  if (store.get("sinai_session")) {
    redirect("/dashboard");
  }
  return <LoginForm />;
}