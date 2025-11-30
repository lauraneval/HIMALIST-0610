import { getUserSession } from "@/actions/auth";

export const dynamic = 'force-dynamic';
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const response = await getUserSession();
  if(response?.user) {
    redirect("/");
  }
  return <>{children}</>;
}
