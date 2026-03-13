"use server";

import { auth } from "@/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function normalizeNullableString(value: FormDataEntryValue | null): string | null {
  const text = (value as string | null)?.trim();
  return text ? text : null;
}

export async function createTodo(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  const title = formData.get("title") as string;
  const description = normalizeNullableString(formData.get("description"));
  const dueDateValue = normalizeNullableString(formData.get("dueDate"));

  if (!title?.trim()) {
    throw new Error("Title is required");
  }

  await prisma.todo.create({
    data: {
      title: title.trim(),
      description,
      dueDate: dueDateValue ? new Date(dueDateValue) : null,
      user: {
        connect: { email: session.user.email },
      },
    },
  });

  revalidatePath("/");
}

export async function updateTodo(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  const todoId = Number(formData.get("todoId"));
  const title = formData.get("title") as string;
  const description = normalizeNullableString(formData.get("description"));
  const dueDateValue = normalizeNullableString(formData.get("dueDate"));

  if (!todoId) {
    throw new Error("Todo ID is required");
  }

  if (!title?.trim()) {
    throw new Error("Title is required");
  }

  const result = await prisma.todo.updateMany({
    where: {
      id: todoId,
      user: { email: session.user.email },
    },
    data: {
      title: title.trim(),
      description,
      dueDate: dueDateValue ? new Date(dueDateValue) : null,
    },
  });

  if (result.count === 0) {
    throw new Error("Todo not found");
  }

  revalidatePath("/");
  revalidatePath(`/users/${session.user.id}`);
}

export async function toggleTodo(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  const todoId = Number(formData.get("todoId"));
  const completed = formData.get("completed") === "true";

  if (!todoId) {
    throw new Error("Todo ID is required");
  }

  const result = await prisma.todo.updateMany({
    where: {
      id: todoId,
      user: { email: session.user.email },
    },
    data: {
      completed,
    },
  });

  if (result.count === 0) {
    throw new Error("Todo not found");
  }

  revalidatePath("/");
  revalidatePath(`/users/${session.user.id}`);
}

export async function deleteTodo(formData: FormData) {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/");
  }

  const todoId = Number(formData.get("todoId"));
  if (!todoId) {
    throw new Error("Todo ID is required");
  }

  const result = await prisma.todo.deleteMany({
    where: {
      id: todoId,
      user: { email: session.user.email },
    },
  });

  if (result.count === 0) {
    throw new Error("Todo not found");
  }

  revalidatePath("/");
  revalidatePath(`/users/${session.user.id}`);
}
