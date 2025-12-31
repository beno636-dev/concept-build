
import NextAuth from "next-auth";

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        {
            id: "monday",
            name: "Monday.com",
            type: "oauth",
            clientId: process.env.MONDAY_CLIENT_ID,
            clientSecret: process.env.MONDAY_CLIENT_SECRET,
            authorization: {
                url: "https://auth.monday.com/oauth2/authorize",
                params: {
                    scope: "me:read boards:read",
                },
            },
            token: {
                url: "https://auth.monday.com/oauth2/token",
            },
            client: {
                token_endpoint_auth_method: "client_secret_post",
            },
            userinfo: {
                url: "https://api.monday.com/v2",
                async request({ tokens }: { tokens: { access_token?: string } }) {
                    const response = await fetch("https://api.monday.com/v2", {
                        method: "POST",
                        headers: {
                            Authorization: tokens.access_token!,
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({ query: "{ me { id name email } }" }),
                    });
                    const { data } = await response.json();
                    return data.me;
                },
            },
            profile(profile) {
                return {
                    id: String(profile.id),
                    name: profile.name,
                    email: profile.email,
                };
            },
        },
    ],
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async session({ session, token }) {
            return session;
        },
        async jwt({ token, user }) {
            return token;
        },
    },
});
