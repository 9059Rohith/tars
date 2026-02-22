export default function ChatIndexPage() {
  return (
    <div className="hidden h-full items-center justify-center bg-[#16161e] p-6 md:flex">
      <div className="max-w-lg rounded-2xl border border-white/10 bg-[#1e1e2e] p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-500/30 to-violet-500/30 text-2xl">
          💬
        </div>
        <h2 className="mb-2 text-2xl font-semibold text-slate-100">No conversation selected</h2>
        <p className="text-slate-500">No conversations yet. Find someone to chat with!</p>
      </div>
    </div>
  );
}
