import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="max-w-md w-full text-center space-y-8">
        <div>
          <h1 className="text-6xl mb-4">🎵</h1>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Favorite Songs
          </h1>
          <p className="text-lg text-gray-600">
            Save and manage your favorite songs
          </p>
        </div>
        
        <div className="space-y-4">
          <Link
            href="/login"
            className="w-full inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="w-full inline-block bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-6 rounded-lg transition"
          >
            Get Started
          </Link>
        </div>
      </div>
    </div>
  )
}
