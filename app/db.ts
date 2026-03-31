import fs from "fs";
import path from "path";

export interface Task {
	id: string,
	title: string,
	description?: string,
	priority?: "Low" | "Medium" | "High",
	dueDate?: string,
	category?: string,
	createdAt: string,
}

const TASKS_FILE = path.join( process.cwd(), "tasks.json" );

// Ensure the file exists
const ensureFileExists = () => {
	if ( !fs.existsSync( TASKS_FILE ) ) {
		console.log( `[db] ${TASKS_FILE} not found, creating new file.` );
		fs.writeFileSync( TASKS_FILE, JSON.stringify( [], null, 2 ) );
	}
};

// Read all tasks from JSON file
export const readTasks = (): Task[] => {
	ensureFileExists();
	const data = fs.readFileSync( TASKS_FILE, "utf-8" );
	return JSON.parse( data );
};

// Write tasks to JSON file
export const writeTasks = ( tasks: Task[] ): void => {
	fs.writeFileSync( TASKS_FILE, JSON.stringify( tasks, null, 2 ) );
};

// Create a new task
export const createTask = ( taskData: Omit<Task, "id" | "createdAt"> ): Task => {
	const tasks = readTasks();
	const newTask: Task = {
		id: Date.now().toString(),
		...taskData,
		createdAt: new Date().toISOString(),
	};
	tasks.push( newTask );
	writeTasks( tasks );
	return newTask;
};

// Get a task by ID
export const getTaskById = ( id: string ): Task | undefined => {
	const tasks = readTasks();
	return tasks.find( task => task.id === id );
};

// Update a task by ID
export const updateTask = ( id: string, updates: Partial<Omit<Task, "id" | "createdAt">> ): Task | null => {
	const tasks = readTasks();
	const index = tasks.findIndex( task => task.id === id );
	if ( index === -1 ) return null;

	tasks[index] = { ...tasks[index], ...updates };
	writeTasks( tasks );
	return tasks[index];
};

// Delete a task by ID
export const deleteTask = ( id: string ): boolean => {
	const tasks = readTasks();
	const filteredTasks = tasks.filter( task => task.id !== id );
	if ( filteredTasks.length === tasks.length ) return false;

	writeTasks( filteredTasks );
	return true;
};
