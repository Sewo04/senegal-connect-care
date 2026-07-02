import { useEffect, useState } from "react";

export function QuickToast({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setVisible(false), 2400);
    return () => window.clearTimeout(t);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60]">
      <div className="px-4 py-2 rounded-xl border border-border bg-background/90 backdrop-blur-md shadow-[var(--shadow-soft)] text-sm font-medium">
        {message}
      </div>
    </div>
  );
}

