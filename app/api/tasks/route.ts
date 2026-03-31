import { NextResponse } from "next/server";
import { readTasks } from "@/app/db";

export async function GET() {
	try {
		const tasks = readTasks();
		return NextResponse.json( tasks );
	} catch ( error ) {
		console.error( "Failed to read tasks:", error );
		return NextResponse.json( { error: "Failed to read tasks" }, { status: 500 } );
	}
}
