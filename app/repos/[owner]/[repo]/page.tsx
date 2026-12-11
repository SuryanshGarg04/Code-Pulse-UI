import { redirect } from 'next/navigation';

export default function RepoDetailRedirectPage({
  params,
}: {
  params: { owner: string; repo: string };
}) {
  redirect(
    `/repos/${encodeURIComponent(params.owner)}/${encodeURIComponent(params.repo)}/branches/main/runs`,
  );
}
