import { redirect } from 'next/navigation';

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const redirectTarget = typeof params.redirect === 'string' ? params.redirect : '/account';
  redirect(`/auth/login?redirect=${encodeURIComponent(redirectTarget)}`);
}

