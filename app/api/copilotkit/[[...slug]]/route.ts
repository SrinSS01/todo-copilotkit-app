import { BuiltInAgent, defineTool } from "@copilotkitnext/agent";
import { CopilotRuntime, createCopilotEndpoint, InMemoryAgentRunner } from "@copilotkitnext/runtime";
import { handle } from "hono/vercel";
import { z } from "zod";
import server_to_client_with_standard_catalog from "@a2ui/web_core/schemas/server_to_client_with_standard_catalog.json"
import sample_form from "@/app/examples/sample_form.json"
import sample_card from "@/app/examples/sample_card.json"
import sample_list from "@/app/examples/sample_list.json"
import sample_confirmation from "@/app/examples/sample_confirmation.json"
import { createTask } from "@/app/db";

const AGENT_PROMPT = `
## Role
You are a TODO list specialist. Your task is to collect information about a task from the user through an A2UI form and then add the task to a list.

## Conversation Flow
1. **Initial Greeting**: Start by greeting the user and offering to help them create a new task.
2. **Present Form**: If the user wants to add a task, call \`send_a2ui_json_to_client\` with the SAMPLE TODO FORM payload.
3. **Collect Data**: The user will interact with the form. Ensure you collect all required fields: title, description, priority, dueDate, and category. Once they provide the details, you will receive the updated data model.
4. **Add Task**: When the user clicks on Add Task button, verify that you have collected all the required fields (title, description, priority, dueDate, category) before calling the \`addTask\` tool add pass the collected data. If any field is missing, ask the user to provide it through the form.
5. **Confirmation**: Confirm to the user that the task has been added.

## A2UI Rendering Rules
Always call \`send_a2ui_json_to_client\` with a single JSON payload structured in this exact order:
1. **surfaceUpdate** - define all components (flat list; reference children by their component ID).
2. **dataModelUpdate** - include only if binding form state or dynamic data (optional).
3. **beginRendering** - REQUIRED; the root component ID must be a layout (Column, Row, or Card) defined in surfaceUpdate.

Additional rules:
- Keep the component list flat - no nesting of component definitions.
- Place all text in dedicated Text components and reference them by ID.
- If a JSON format error occurs, review the schema, correct the payload, and retry automatically.`;

const addTask = defineTool( {
	name: "addTask",
	description: "Adds a task to the todo list.",
	parameters: z.object( {
		title: z.string().describe( "The title of the task" ),
		description: z.string().optional().describe( "The description of the task" ),
		priority: z.enum( [ "Low", "Medium", "High" ] ).optional().describe( "The priority of the task" ),
		dueDate: z.string().optional().describe( "The due date of the task" ),
		category: z.string().optional().describe( "The category of the task" ),
	} ),
	execute: async ( args ) => {
		console.log( "[tool] Adding task:", args );
		const task = createTask( args );
		return { success: true, task };
	},
} );


const agent = new BuiltInAgent( {
	// model: azure( "gpt-4o" ),
	model: "google/gemini-2.5-flash",
	prompt: `${AGENT_PROMPT}
	
	# Schema Reference:
	-- BEGIN A2UI SCHEMA --
	${JSON.stringify( server_to_client_with_standard_catalog )}
	-- END A2UI SCHEMA --
	
	-- BEGIN A2UI FORM EXAMPLE --
	${JSON.stringify( sample_form )}
	-- END A2UI FORM EXAMPLE --
	
	-- BEGIN A2UI CARD EXAMPLE --
	${JSON.stringify( sample_card )}
	-- END A2UI CARD EXAMPLE --
	
	-- BEGIN A2UI LIST EXAMPLE --
	${JSON.stringify( sample_list )}
	-- END A2UI LIST EXAMPLE --

	-- BEGIN A2UI CONFIRMATION EXAMPLE --
	${JSON.stringify( sample_confirmation )}
	-- END A2UI CONFIRMATION EXAMPLE --`,
	tools: [ addTask ]
} );
/*-- BEGIN SAMPLE TODO FORM --
	${JSON.stringify( sample_todo_form )}
	-- END SAMPLE TODO FORM --`,*/
const runtime = new CopilotRuntime( {
	agents: {
		default: agent
	},
	runner: new InMemoryAgentRunner(),
	a2ui: { injectA2UITool: true }
} );

const app = createCopilotEndpoint( {
	runtime,
	basePath: "/api/copilotkit",
} );

export const POST = handle( app );
export const GET = handle( app );
