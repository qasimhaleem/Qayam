import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SignupForm from "@/components/SignupForm";

export const metadata: Metadata = {
  title: "List Your Hostel — Warden Sign Up",
  description:
    "Create a free warden account on Qayam to publish your boys or girls hostel in Peshawar with 0% commission.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-14">
        <SignupForm />
      </main>
      <Footer />
    </div>
  );
}
