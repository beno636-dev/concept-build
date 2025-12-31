"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth";

const SITE_PASSWORD = process.env.SITE_PASSWORD;
const COOKIE_NAME = "site_access_token";

export async function login(formData: FormData) {
    const password = formData.get("password");

    if (password === SITE_PASSWORD) {
        const cookieStore = await cookies();
        cookieStore.set(COOKIE_NAME, "true", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 60 * 24 * 30, // 30 days
        });

        redirect("/");
    } else {
        return { error: "Invalid access code" };
    }
}

export async function logout() {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_NAME);
    redirect("/login");
}

export async function loginWithMonday() {
    await signIn("monday", { redirectTo: "/" });
}
