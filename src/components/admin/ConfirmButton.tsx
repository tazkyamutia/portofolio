"use client";

// Tombol hapus dengan konfirmasi agar data tidak terhapus tanpa sengaja.
export default function ConfirmButton({ action, label = "Hapus", message }: { action: () => Promise<void>; label?: string; message: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      <button type="submit" className="rounded-md px-2.5 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50">
        {label}
      </button>
    </form>
  );
}
