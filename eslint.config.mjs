import {defineConfig, globalIgnores} from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig( [...nextVitals, ...nextTs, // Override default ignores of eslint-config-next.
	globalIgnores( [// Default ignores of eslint-config-next:
		".next/**", "out/**", "build/**", "next-env.d.ts",] ),
	
	// â”€â”€ Style rules mirroring .editorconfig [*] â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
	{
		rules: {
			// indent_style = tab  |  indent_size = 4
			"indent": ["error", "tab", {SwitchCase: 1}], // insert_final_newline = true
			"eol-last": ["error", "always"], // trim_trailing_whitespace = true
			"no-trailing-spaces": "error",
		},
	},
	
	// â”€â”€ Style rules mirroring .editorconfig [*.ts] â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
	{
		files: ["**/*.ts", "**/*.tsx", "**/*.mts"], rules: {
			// ij_typescript_use_double_quotes = false  â†’  single quotes
			"quotes": ["error", "double", {avoidEscape: true}],
			
			// ij_any_spaces_within_braces / ij_typescript_spaces_within_object_literal_braces
			// ij_typescript_spaces_within_object_type_braces / ij_typescript_spaces_within_imports
			"object-curly-spacing": ["error", "always"],
			
			// ij_any_spaces_within_brackets / ij_typescript_spaces_within_brackets
			// ij_typescript_spaces_within_array_initializer_brackets
			"array-bracket-spacing": ["error", "always"],
			
			// ij_any_spaces_within_parentheses / ij_any_spaces_within_if_parentheses
			// ij_any_spaces_within_for_parentheses / ij_typescript_spaces_within_if_parentheses
			// ij_typescript_spaces_within_for_parentheses / ij_typescript_spaces_within_catch_parentheses
			// ij_typescript_spaces_within_switch_parentheses
			"space-in-parens": ["error", "always"],
			
			// ij_typescript_spaces_within_interpolation_expressions  â†’  JSX curly braces
			// ij_angular-html_spaces_within_interpolation_expressions
			"react/jsx-curly-spacing": ["error", {when: "always", children: true}],
		},
	},] );

export default eslintConfig;
