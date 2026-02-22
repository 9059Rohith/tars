import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="min-h-screen w-full bg-[#0f0f13] bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.15),_transparent_45%)] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#1e1e2e]/70 backdrop-blur p-4">
        <SignIn path="/sign-in" routing="path" signUpUrl="/sign-up" />
      </div>
    </main>
  );
}
