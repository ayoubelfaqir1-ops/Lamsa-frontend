import { useParams } from 'react-router';
import { ApiError } from '@/api/client';
import { NotFound } from '@/components/layout/ErrorPage';
import { Crumbs, PageBody, PageTitle } from '@/components/ui/Section';
import { LoadError, Loading } from '@/components/ui/Status';
import { usePageTitle } from '@/lib/usePageTitle';
import { usePage } from './queries';
import { toBlocks } from './toBlocks';

export function ContentPage() {
  const { slug = '' } = useParams();
  const { data: page, error, refetch } = usePage(slug);
  usePageTitle(page?.title);
  if (error instanceof ApiError && error.status === 404) return <NotFound />;
  if (error) return <LoadError error={error} retry={refetch} />;
  if (!page) return <Loading />;
  return (
    <PageBody>
      <Crumbs trail={[{ label: page.title }]} />
      <PageTitle>{page.title}</PageTitle>
      <div className="mx-auto grid max-w-3xl gap-4">
        {toBlocks(page.content).map((block, index) =>
          block.heading ? (
            <h2 key={index} className="mt-5 text-xl font-semibold">{block.text}</h2>
          ) : (
            <p key={index} className="reading whitespace-pre-line">{block.text}</p>
          ),
        )}
      </div>
    </PageBody>
  );
}
