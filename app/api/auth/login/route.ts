import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    const editorUser = process.env.AUTH_EDITOR_USER || "editor";
    const editorPass = process.env.AUTH_EDITOR_PASSWORD || "editor123";
    const adminUser = process.env.AUTH_ADMIN_USER || "admin";
    const adminPass = process.env.AUTH_ADMIN_PASSWORD || "admin123";

    if (username === editorUser && password === editorPass) {
      return NextResponse.json({
        success: true,
        user: { username, role: "editor" },
      });
    }

    if (username === adminUser && password === adminPass) {
      return NextResponse.json({
        success: true,
        user: { username, role: "admin" },
      });
    }

    return NextResponse.json(
      { success: false, error: "Credenciales incorrectas" },
      { status: 401 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
