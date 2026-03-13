"use client";

import Form from "next/form";
import { useFormStatus } from "react-dom";
import { createTodo, deleteTodo, toggleTodo, updateTodo } from "@/app/actions";

export interface TodoItem {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  dueDate: Date | null;
  createdAt: Date;
}

function SubmitButton({ isEdit }: { isEdit?: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white px-5 py-2 rounded-lg font-medium transition-colors"
    >
      {pending ? "Saving..." : isEdit ? "Save changes" : "Add todo"}
    </button>
  );
}

function dueDateInputValue(date: Date | null): string {
  if (!date) {
    return "";
  }

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

interface TodoFormProps {
  todo?: TodoItem;
}

export function TodoForm({ todo }: TodoFormProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-gray-900">
          {todo ? "Edit todo" : "Create a new todo"}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Keep your personal tasks organized in one place.
        </p>
      </div>

      <Form action={todo ? updateTodo : createTodo} className="space-y-5">
        {todo && <input type="hidden" name="todoId" value={todo.id} />}

        <div>
          <label
            htmlFor={todo ? `title-${todo.id}` : "title"}
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Title
          </label>
          <input
            id={todo ? `title-${todo.id}` : "title"}
            type="text"
            name="title"
            required
            defaultValue={todo?.title}
            placeholder="e.g. Finish project report"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
          />
        </div>

        <div>
          <label
            htmlFor={todo ? `description-${todo.id}` : "description"}
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Description
          </label>
          <textarea
            id={todo ? `description-${todo.id}` : "description"}
            name="description"
            rows={3}
            defaultValue={todo?.description ?? ""}
            placeholder="Optional details"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
          />
        </div>

        <div>
          <label
            htmlFor={todo ? `dueDate-${todo.id}` : "dueDate"}
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Due date
          </label>
          <input
            id={todo ? `dueDate-${todo.id}` : "dueDate"}
            type="date"
            name="dueDate"
            defaultValue={dueDateInputValue(todo?.dueDate ?? null)}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-shadow"
          />
        </div>

        <div className="flex justify-end pt-2">
          <SubmitButton isEdit={Boolean(todo)} />
        </div>
      </Form>
    </div>
  );
}

export function TodoListItem({ todo }: { todo: TodoItem }) {
  return (
    <li className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3
            className={`font-semibold ${
              todo.completed ? "text-gray-400 line-through" : "text-gray-900"
            }`}
          >
            {todo.title}
          </h3>
          {todo.description && (
            <p className="text-sm text-gray-600 mt-1">{todo.description}</p>
          )}
          {todo.dueDate && (
            <p className="text-xs text-gray-500 mt-2">
              Due:{" "}
              {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                todo.dueDate,
              )}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Form action={toggleTodo}>
            <input type="hidden" name="todoId" value={todo.id} />
            <input
              type="hidden"
              name="completed"
              value={todo.completed ? "false" : "true"}
            />
            <button
              type="submit"
              className="text-xs px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              {todo.completed ? "Mark open" : "Complete"}
            </button>
          </Form>

          <Form action={deleteTodo}>
            <input type="hidden" name="todoId" value={todo.id} />
            <button
              type="submit"
              className="text-xs px-3 py-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-700 transition-colors"
            >
              Delete
            </button>
          </Form>
        </div>
      </div>
    </li>
  );
}
