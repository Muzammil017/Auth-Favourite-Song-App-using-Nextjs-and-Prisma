"use client"

import { useState, useEffect } from "react"
import { useSession, signOut } from "next-auth/react"
import { useRouter } from "next/navigation"

interface Favorite {
  id: string
  songName: string
  createdAt: string
}

export default function Favorites() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [songName, setSongName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  useEffect(() => {
    if (status === "authenticated") {
      fetchFavorites()
    }
  }, [status])

  const fetchFavorites = async () => {
    try {
      const res = await fetch("/api/favorites")
      const data = await res.json()
      
      if (!res.ok) {
        console.error("API Error:", data.error)
        setFavorites([]) // Set to empty array on error
        return
      }
      
      // Ensure data is an array before setting it
      if (Array.isArray(data)) {
        setFavorites(data)
      } else {
        console.error("Invalid data format:", data)
        setFavorites([])
      }
    } catch (error) {
      console.error("Error fetching favorites:", error)
      setFavorites([]) // Set to empty array on error
    }
  }

  const handleAddFavorite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!songName.trim()) return

    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songName: songName.trim() }),
      })

      if (!res.ok) throw new Error("Failed to add favorite")

      setSongName("")
      fetchFavorites()
    } catch (error) {
      setError("Failed to add song")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`/api/favorites?id=${id}`, {
        method: "DELETE",
      })

      if (!res.ok) throw new Error("Failed to delete")

      fetchFavorites()
    } catch (error) {
      console.error("Error deleting favorite:", error)
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100">
        <div className="text-lg text-gray-900 animate-pulse">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6 border border-white/30">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">
              My Favorite Songs
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-600 text-sm">
                Welcome, {session.user?.name || session.user?.email}
              </span>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:-translate-y-1 shadow-sm"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 mb-6 border border-white/30">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Add a New Favorite
          </h2>

          <form onSubmit={handleAddFavorite} className="flex gap-4">
            <input
              type="text"
              value={songName}
              onChange={(e) => setSongName(e.target.value)}
              placeholder="Enter song name..."
              className="flex-1 px-4 py-3 bg-white/50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-300 text-gray-900 placeholder-gray-400 shadow-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-300 transform hover:-translate-y-1 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Adding...
                </span>
              ) : (
                "Add Song"
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-lg animate-slide-in">
              {error}
            </div>
          )}
        </div>

        <div className="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-6 border border-white/30">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Your Favorites ({Array.isArray(favorites) ? favorites.length : 0})
          </h2>

          {!Array.isArray(favorites) || favorites.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4 animate-bounce">🎵</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No favorite songs yet
              </h3>
              <p className="text-gray-500">
                Add your first favorite song above!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {Array.isArray(favorites) && favorites.map((favorite) => (
                <div
                  key={favorite.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50/50 group transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-2xl text-indigo-600">🎵</div>
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {favorite.songName}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Added {new Date(favorite.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(favorite.id)}
                    className="text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-all duration-300"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  )
}