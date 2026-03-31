"use client";
import "@copilotkit/react-core/v2/styles.css";
import { CopilotSidebar, useAgent, useRenderTool } from "@copilotkitnext/react";
import { z } from "zod";
import { useEffect, useState } from "react";
import { type Task } from "@/app/db";

export default function Home() {
	// const [ tasks, setTasks ] = useState<Array<Task>>( [] );
	const { agent } = useAgent( { agentId: "default" } )

	useEffect( () => {
		const loadTasks = async () => {
			try {
				const response = await fetch( "/api/tasks" );
				if ( response.ok ) {
					const data = await response.json();
					agent.setState( {
						...agent.state,
						tasks: data,
						pending: data.length,
						completed: 0
					} );
				}
			} catch ( error ) {
				console.error( "Failed to load tasks:", error );
			}
		};
		loadTasks().then( () => console.log( "Tasks loaded" ) );
		let toolName = "";
		const subscription = agent.subscribe( {
			onToolCallEndEvent: ( { toolCallName } ) => {
				toolName = toolCallName;
			},
			onToolCallResultEvent: ( props ) => {
				console.log( "Tool call result event:", props.event.content, { toolName } );
				if ( toolName === "addTask" ) {
					const result = JSON.parse( props.event.content )?.task;
					if ( result ) {
						agent.setState( {
							...agent.state,
							tasks: [ ...agent.state.tasks, result ],
							pending: agent.state.pending + 1,
						} );
						console.log( "New task added to state:", agent.state.tasks );
					}
				}
			}
		} );
		const offCompleteTask = on<boolean>( "complete:task", ( isCompleted ) => {
			agent.setState( {
				...agent.state,
				pending: agent.state.pending + ( isCompleted ? -1 : +1 ),
				completed: agent.state.completed + ( isCompleted ? 1 : -1 )
			} );
		} );
		return () => {
			offCompleteTask();
			subscription.unsubscribe();
		};
	}, [ agent ] );

	useRenderTool( {
		name: "addTask",
		parameters: z.object( {
			title: z.string().describe( "The title of the task" ),
			description: z.string().optional().describe( "The description of the task" ),
			priority: z.enum( [ "Low", "Medium", "High" ] ).optional().describe( "The priority of the task" ),
			dueDate: z.string().optional().describe( "The due date of the task" ),
			category: z.string().optional().describe( "The category of the task" ),
		} ),
		// handler: async ( args ) => {
		// 	console.log( "[tool] Adding task:", args );
		// 	const response = await fetch( "/api/tasks", {
		// 		method: "POST",
		// 		headers: {
		// 			"Content-Type": "application/json",
		// 		},
		// 		body: JSON.stringify( args ),
		// 	} );
		// 	if ( !response.ok ) {
		// 		throw new Error( "Failed to add task" );
		// 	}
		// 	console.log( "[tool] Task added successfully" );
		// 	console.log( await response.json() )
		// },
		render: props => {
			if ( props.status !== "complete" ) {
				return <></>
			}
			console.log( props.parameters, agent.state.tasks )

			return <div className="inline-flex items-center justify-center gap-1 text-green-600">
				<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
				     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
				     className="lucide lucide-check-icon lucide-check rounded-full bg-green-500 p-1 text-white">
					<path d="M20 6 9 17l-5-5"/>
				</svg>
				Success
			</div>
		}
	} )
	return (
		<>
			<div className="size-full absolute bg-white">
				{ agent.state.tasks && <Tasks tasks={ agent.state.tasks as Array<Task> }
				                             pending={ agent.state.pending }
				                             completed={ agent.state.completed }/> }
			</div>
			<CopilotSidebar/>
		</>
	)
}

function Tasks( { tasks, pending, completed }: { tasks: Array<Task>, pending: number, completed: number } ) {
	return <div
		className="bg-white border border-slate-200 rounded-lg p-6 size-full">
		<div className="mb-6 pb-4 border-b border-slate-200"><h2
			className="text-xl font-semibold text-slate-900 mb-2">Your Tasks</h2>
		<div className="flex gap-4 text-sm text-slate-600">
			<span>Total: <strong className="text-slate-900">{ tasks.length }</strong></span>
			<span>Pending: <strong className="text-blue-600">{ pending }</strong></span>
			<span>Completed: <strong className="text-green-600">{ completed }</strong></span>
		</div>
		</div>
		<div className="space-y-3 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-auto">
			{ tasks.length > 0 ? tasks.map( ( task, index ) => ( <TaskItem key={ index } { ...task }/> ) ) :
				<span>No Tasks added</span> }
		</div>
	</div>
}

function TaskItem( task: Task ) {
	const [ completed, setCompleted ] = useState( false );
	return <div
		className={ "bg-white border border-slate-200 rounded-lg p-4 transition-all size-full " + completed ? "bg-slate-50 opacity-75" : "" }>
		<div className="flex items-start gap-3 mb-3">
			<button
				className={ "mt-1 text-slate-400 hover:text-blue-600 transition-colors shrink-0" }
				onClick={ () => {
					setCompleted( !completed );
					emit( "complete:task", !completed );
				} }>
				{ completed ?
					<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
					     stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
					     className="lucide lucide-circle-check-icon lucide-circle-check text-green-600">
						<circle cx="12" cy="12" r="10"/>
						<path d="m9 12 2 2 4-4"/>
					</svg> :
					<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"
					     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
					     className="lucide lucide-circle" aria-hidden="true">
						<circle cx="12" cy="12" r="10"></circle>
					</svg> }
			</button>
			<div className="flex-1 min-w-0"><h3 className="text-base font-semibold text-slate-900">{ task.title }</h3><p
				className="text-sm mt-1 text-slate-600">{ task.description }</p></div>
			<button className="text-slate-400 hover:text-red-600 transition-colors shrink-0">
				<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none"
				     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
				     className="lucide lucide-trash2 lucide-trash-2" aria-hidden="true">
					<path d="M10 11v6"></path>
					<path d="M14 11v6"></path>
					<path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
					<path d="M3 6h18"></path>
					<path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
				</svg>
			</button>
		</div>
		<div className="flex flex-wrap gap-2 mb-3"><span
			className={ "inline-block px-2 py-1 rounded-full text-xs font-medium capitalize " + getPriorityColor( task.priority ) }>{ task.priority }</span><span
			className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{ task.category }</span><span
			className="inline-block px-2 py-1 text-xs text-slate-600">Due: { task.dueDate }</span></div>
	</div>
}

const getPriorityColor = ( priority: Task["priority"] ) => {
	switch ( priority ) {
		case "High":
			return "bg-red-100 text-red-800";
		case "Medium":
			return "bg-yellow-100 text-yellow-800";
		case "Low":
			return "bg-green-100 text-green-800";
		default:
			return "bg-slate-100 text-slate-800";
	}
};

// eventBus.ts
const bus = new EventTarget();

export function emit<T>( type: string, detail: T ) {
	bus.dispatchEvent( new CustomEvent( type, { detail } ) );
}

export function on<T>( type: string, handler: ( detail: T ) => void ) {
	const listener = ( e: Event ) => handler( ( e as CustomEvent<T> ).detail );
	bus.addEventListener( type, listener );
	return () => bus.removeEventListener( type, listener );
}
