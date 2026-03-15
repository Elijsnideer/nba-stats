export default function Spinner() {
  return (
    <div className="flex items-center gap-3 text-slate-400">
      <div className="w-6 h-6 border-2 border-slate-700 border-t-amber-500 rounded-full animate-spin" />
      <span className="text-sm">Loading...</span>
    </div>
  );
}
