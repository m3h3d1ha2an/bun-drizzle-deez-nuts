import { eq } from "drizzle-orm";
import { db } from "./db";
import { usersTable } from "./db/schema";

const server = Bun.serve({
	port: process.env.PORT || 5000,
	routes: {
		"/": new Response("Welcome to bun server"),
		"/users": {
			GET: async () => {
				const users = await db.select().from(usersTable);
				if (users.length === 0) {
					return Response.json({ message: "No users found" }, { status: 404 });
				}
				return Response.json({
					message: "users retrieved successfully",
					data: users,
				});
			},
			POST: async (req) => {
				const body = (await req.json()) as { name: string };
				if (!body || !body.name) {
					return Response.json(
						{ message: "Name is required" },
						{ status: 400 },
					);
				}
				await db.insert(usersTable).values(body);
				return Response.json(
					{ message: "User created successfully." },
					{ status: 201 },
				);
			},
		},
		"/users/:id": {
			GET: async (req) => {
				const [user] = await db
					.select()
					.from(usersTable)
					.where(eq(usersTable.id, req.params.id));
				if (!user) {
					return Response.json({ message: "User not found" }, { status: 404 });
				}
				return Response.json(
					{ message: "User retrieved successfully", data: user },
					{ status: 200 },
				);
			},
			DELETE: async (req) => {
				const [user] = await db
					.select()
					.from(usersTable)
					.where(eq(usersTable.id, req.params.id));
				if (!user) {
					return Response.json({ message: "User not found" }, { status: 404 });
				}
				await db.delete(usersTable).where(eq(usersTable.id, req.params.id));
				return Response.json(
					{ message: "User deleted successfully" },
					{ status: 200 },
				);
			},
		},
	},
	fetch: () => new Response("Not Found", { status: 404 }),
});

console.log(`🚀 Server running on ${server.url}`);
