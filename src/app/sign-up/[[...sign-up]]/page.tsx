import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="min-h-screen w-full bg-[#0f0f13] bg-[radial-gradient(circle_at_top,_rgba(139,92,246,0.2),_transparent_45%)] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1e1e2e]/70 backdrop-blur p-4">
        <SignUp path="/sign-up" routing="path" signInUrl="/sign-in" />
      </div>
    </main>
  );
}
