import type { ReactNode } from "react";

/** Every screen says what it is and what to do next (requirement V-12). */
export function Screen({ title, next, children }: { title: string; next: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-1 text-gray-600">{next}</p>
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-gray-500">{children}</div>;
}
