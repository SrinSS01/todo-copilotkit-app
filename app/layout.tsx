"use client"
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CopilotKit } from "@copilotkit/react-core/v2";
import React from "react";
import { a2uiTheme } from "@/app/theme"

const geistSans = Geist( {
	variable: "--font-geist-sans",
	subsets: [ "latin" ],
} );

const geistMono = Geist_Mono( {
	variable: "--font-geist-mono",
	subsets: [ "latin" ],
} );

export default function RootLayout( {
									   children,
								   }: Readonly<{
	children: React.ReactNode;
}> ) {
	return (
		<html
			lang="en"
			className={ `${geistSans.variable} ${geistMono.variable} h-full antialiased` }
		>
			<body className="min-h-full flex flex-col">
				<CopilotKit
					agent="default"
					useSingleEndpoint={ false }
					showDevConsole={ true }
					a2ui={ { theme: a2uiTheme } }
					runtimeUrl={ "/api/copilotkit" }>{ children }</CopilotKit>
			</body>
		</html>
	);
}
