import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import Image from "next/image";
import Link from "next/link";
import { formatName } from "@/lib/utils";
import { TodoForm, TodoListItem } from "@/components/todo";

export default async function UserProfile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const user = await prisma.user.findUnique({
    where: { id: parseInt(id) },
    include: {
      todos: {
        orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!user) {
    notFound();
  }

  const isOwnProfile = session?.user?.email === user.email;
  const todos = isOwnProfile ? user.todos : user.todos.filter((todo) => !todo.completed);
  const completedTodos = user.todos.filter((todo) => todo.completed).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 mb-8">
          <div className="flex items-center gap-6">
            {user.image ? (
              <Image
                src={user.image}
                alt={formatName(user.name)}
                width={80}
                height={80}
                className="rounded-full"
              />
            ) : (
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-gray-500 text-2xl font-medium">
                  {(user.name || "User").charAt(0)}
                </span>
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {formatName(user.name)}
              </h1>
              <Link
                href="/"
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                ← Back to dashboard
              </Link>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {isOwnProfile ? "Your Todos" : `${formatName(user.name)}'s Open Todos`}
            </h2>
            <span className="text-sm text-gray-500">
              {completedTodos} completed / {user.todos.length} total
            </span>
          </div>

          {isOwnProfile && <TodoForm />}

          {todos.length === 0 ? (
            <div className="bg-white rounded-lg border border-gray-100 p-8 text-center">
              <p className="text-gray-500 mb-4">
                {isOwnProfile
                  ? "You have no todos yet."
                  : "No open todos right now."}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {todos.map((todo) => (
                <TodoListItem key={todo.id} todo={todo} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
