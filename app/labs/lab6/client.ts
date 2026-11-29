import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const LAB6_API = `${HTTP_SERVER}/lab6`;
const TODOS_API = `${LAB6_API}/todos`;

export type Todo = { _id: string; title: string; completed: boolean };

export const fetchStatus = async () => {
  const response = await axios.get(`${LAB6_API}/status`);
  return response.data;
};

export const fetchTodos = async (completed?: boolean): Promise<Todo[]> => {
  const response = await axios.get(TODOS_API, { params: { completed } });
  return response.data;
};

export const fetchTodoById = async (todoId: string): Promise<Todo> => {
  const response = await axios.get(`${TODOS_API}/${todoId}`);
  return response.data;
};

export const createTodo = async (todo: Omit<Todo, "_id">): Promise<Todo> => {
  const response = await axios.post(TODOS_API, todo);
  return response.data;
};

export const updateTodo = async (todo: Todo): Promise<Todo> => {
  const response = await axios.put(`${TODOS_API}/${todo._id}`, todo);
  return response.data;
};

export const deleteTodo = async (todoId: string) => {
  const response = await axios.delete(`${TODOS_API}/${todoId}`);
  return response.data;
};
