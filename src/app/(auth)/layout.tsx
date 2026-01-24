export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="flex min-h-screen items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">App Factory</h1>
            <p className="mt-2 text-sm text-gray-600">
              Build amazing apps with AI assistance
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}