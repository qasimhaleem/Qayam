import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Warden Sign In",
  description:
    "Sign in to the Qayam Warden Portal to manage your Peshawar hostel listings.",
  alternates: { canonical: "/login" },
};

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <LoginForm />
      </main>
      <Footer />
    </div>
  );
}
