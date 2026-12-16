import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getToken } from "@/lib/auth/adapter";
import { getBotToken } from "@/lib/github/token-pool";

export const dynamic = "force-dynamic";

const Schema = z.object({ username: z.string().min(1).max(100) });
const API_VERSION = "2022-11-28";

function graphqlHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": API_VERSION,
    "User-Agent": "GitTrek",
  };
}

async function resolveToken() {
  return (await getToken()) ?? getBotToken();
}

const PUBLIC_SPONSOR_QUERY = `
  query PublicSponsor($login: String!) {
    user(login: $login) {
      sponsoring {
        totalCount
      }
    }
  }
`;

export async function GET(req: NextRequest) {
  const parsed = Schema.safeParse({ username: req.nextUrl.searchParams.get("username") });
  if (!parsed.success) return NextResponse.json({ error: "username is required" }, { status: 400 });

  const { username } = parsed.data;
  const token = await resolveToken();
  if (!token) return NextResponse.json({ error: "Authentication required" }, { status: 401 });

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: graphqlHeaders(token),
      body: JSON.stringify({ query: PUBLIC_SPONSOR_QUERY, variables: { login: username } }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return NextResponse.json({ error: body.message ?? "GitHub API error" }, { status: res.status });
    }

    const { data, errors } = await res.json();
    if (errors?.length) return NextResponse.json({ error: errors[0].message }, { status: 400 });

    const count = data?.user?.sponsoring?.totalCount ?? 0;
    return NextResponse.json({ isEarned: count > 0, sponsoringCount: count });
  } catch (err) {
    console.error("[public-sponsor]", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
