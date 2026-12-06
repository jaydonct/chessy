export default function Placeholder({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-content-muted">Coming in a later phase.</p>
    </div>
  );
}
