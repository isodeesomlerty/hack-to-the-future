import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">🚀 Ready to Build</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Your hackathon starter is deployed and working.
        </p>
        <Link
          href="/game"
          className="inline-block px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Play Game
        </Link>
      </div>
    </main>
  );
}
