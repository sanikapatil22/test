import { unstable_noStore as noStore } from "next/cache";
import Image from "next/image";
import Link from "next/link";

import { auth } from "@/auth";
import { SignInButton, SignOutButton } from "@/components/auth";
import { TodoForm, TodoListItem } from "@/components/todo";
import prisma from "@/lib/prisma";
import { formatName } from "@/lib/utils";

import type { Session } from "next-auth";

function UserMenu({ user }: { user: NonNullable<Session["user"]> }) {
  return (
    <div className="relative group">
      <button className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors">
        {user.image ? (
          <Image
            src={user.image}
            alt={formatName(user.name)}
            width={32}
            height={32}
            className="rounded-full"
          />
        ) : (
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-gray-500 text-sm font-medium">
              {(user.name || "U").charAt(0)}
            </span>
          </div>
        )}
        <span className="text-sm font-medium text-gray-700">
          {formatName(user.name)}
        </span>
        <svg
          className="w-4 h-4 text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>
      <div className="absolute right-0 mt-1 w-36 py-1 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
        <Link
          href={`/users/${user.id}`}
          className="block w-full text-left px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium hover:bg-gray-50 transition-colors"
        >
          View profile
        </Link>
        <SignOutButton />
      </div>
    </div>
  );
}

export default async function Home() {
  noStore();

  const session = await auth();
  const userTodos = session?.user?.email
    ? await prisma.todo.findMany({
        where: {
          user: {
            email: session.user.email,
          },
        },
        orderBy: [
          {
            completed: "asc",
          },
          {
            createdAt: "desc",
          },
        ],
      })
    : [];

  const todoStats = {
    total: userTodos.length,
    completed: userTodos.filter((todo) => todo.completed).length,
    open: userTodos.filter((todo) => !todo.completed).length,
  };

  const communityCount = await prisma.user.count({
    cacheStrategy: {
      ttl: 60,
      swr: 60,
    },
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <header className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-sm border-b border-gray-100 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900">
            TodoFlow
          </Link>
          <div>
            {session?.user ? (
              <UserMenu user={session.user} />
            ) : (
              <SignInButton />
            )}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-24 pb-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 font-[family-name:var(--font-geist-sans)]">
            TodoFlow
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Personal todos with Google and GitHub auth, powered by Next.js and
            Prisma.
          </p>
        </div>

        {!session?.user ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center shadow-sm">
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              Sign in to manage your todos
            </h2>
            <p className="text-gray-600 mb-6">
              Create tasks, mark them complete, and keep everything synced with
              your account.
            </p>
            <div className="flex justify-center">
              <SignInButton />
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-sm text-gray-500">Total</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {todoStats.total}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-sm text-gray-500">Open</p>
                <p className="text-3xl font-bold text-amber-600 mt-1">
                  {todoStats.open}
                </p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-sm text-gray-500">Completed</p>
                <p className="text-3xl font-bold text-emerald-600 mt-1">
                  {todoStats.completed}
                </p>
              </div>
            </div>

            <TodoForm />

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Your todo list
              </h2>
              {userTodos.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-500">
                  No todos yet. Add one above to get started.
                </div>
              ) : (
                <ul className="space-y-3">
                  {userTodos.map((todo) => (
                    <TodoListItem key={todo.id} todo={todo} />
                  ))}
                </ul>
              )}
            </section>

            <div className="text-sm text-gray-500">
              {communityCount} registered users on TodoFlow.
              {" "}
              <Link href={`/users/${session.user.id}`} className="text-gray-700 underline">
                View your profile
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
