import { PrismaClient, Prisma } from "@prisma/client"

const prisma = new PrismaClient()

const userData: Prisma.UserCreateInput[] = [
  {
    name: "Alice",
    email: "alice@prisma.io",
    todos: {
      create: [
        {
          title: "Buy groceries",
          description: "Milk, eggs, spinach, and oats",
          completed: false,
        },
        {
          title: "Review sprint board",
          description: "Prepare updates for Friday standup",
          completed: true,
        },
      ],
    },
  },
  {
    name: "Bob",
    email: "bob@prisma.io",
    todos: {
      create: [
        {
          title: "Book dentist appointment",
          description: "Prefer Tuesday afternoon",
          completed: false,
        },
      ],
    },
  },
]

export async function main() {
  await prisma.todo.deleteMany()
  await prisma.user.deleteMany()

  for (const u of userData) {
    await prisma.user.create({ data: u })
  }
}

main()