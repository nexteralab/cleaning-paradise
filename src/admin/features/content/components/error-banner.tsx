/** Inline error box for modals and forms (CMS convention: mutation errors are shown inside the modal). */
export function ErrorBanner({ error }: { error?: string | null }) {
  if (!error) return null
  return (
    <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
      {error}
    </p>
  )
}
