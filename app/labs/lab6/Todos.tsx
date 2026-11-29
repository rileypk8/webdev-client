"use client";

import { useState } from "react";
import * as client from "./client";

export default function Todos() {
  const [todos, setTodos] = useState<client.Todo[]>([]);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Request failed");
    }
  };
  const findAll = () =>
    run(async () => {
      const todos = await client.fetchTodos();
      setTodos(todos);
      setMessage(`Retrieved ${todos.length} todos`);
    });
  const findCompleted = () =>
    run(async () => {
      const todos = await client.fetchTodos(true);
      setTodos(todos);
      setMessage(`Completed: ${todos.length}`);
    });
  const findById = (todoId: string) =>
    run(async () => {
      const todo = await client.fetchTodoById(todoId);
      setMessage(`Found by id: ${JSON.stringify(todo)}`);
    });
  const create = () =>
    run(async () => {
      await client.createTodo({ title, completed: false });
      setTitle("");
      await findAll();
    });
  const toggle = (todo: client.Todo) =>
    run(async () => {
      await client.updateTodo({ ...todo, completed: !todo.completed });
      await findAll();
    });
  const remove = (todoId: string) =>
    run(async () => {
      await client.deleteTodo(todoId);
      await findAll();
    });
  return (
    <div id="wd-lab6-todos">
      <h3 className="text-lg font-bold">Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mb-2 flex flex-wrap gap-2">
        <button
          type="button"
          id="wd-lab6-fetch-todos"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={findAll}
        >
          Find all
        </button>
        <button
          type="button"
          id="wd-lab6-fetch-completed"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          onClick={findCompleted}
        >
          Find completed
        </button>
        <button
          type="button"
          id="wd-lab6-create-todo"
          className="rounded bg-green-600 px-3 py-1.5 text-sm text-white disabled:opacity-50"
          disabled={!title.trim()}
          onClick={create}
        >
          Create
        </button>
      </div>
      <input
        id="wd-lab6-todo-title"
        className="mb-2 rounded border border-neutral-300 px-2 py-1"
        placeholder="New todo title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <p id="wd-lab6-todo-message" className="text-sm text-neutral-600">
        {message}
      </p>
      <ul className="m-0 list-none p-0">
        {todos.map((todo) => (
          <li
            key={todo._id}
            className="wd-lab6-todo flex items-center gap-2 border-b border-neutral-200 py-1"
          >
            <input
              type="checkbox"
              className="wd-lab6-todo-completed"
              checked={todo.completed}
              onChange={() => toggle(todo)}
            />
            <button
              type="button"
              className="wd-lab6-todo-title flex-1 text-left hover:underline"
              onClick={() => findById(todo._id)}
            >
              {todo.title}
            </button>
            <button
              type="button"
              className="wd-lab6-delete-todo rounded bg-red-600 px-2 py-1 text-xs text-white"
              onClick={() => remove(todo._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <hr className="my-4" />
    </div>
  );
}
