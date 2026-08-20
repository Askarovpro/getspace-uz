import LoginForm from "./LoginForm";

interface PageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function AdminLoginPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return <LoginForm nextPath={params.next || "/admin"} />;
}
