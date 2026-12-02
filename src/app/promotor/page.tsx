import { directoryMetadata, PromoterDirectoryPage, type DirectorySearchParams } from './promoter-directory';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ searchParams }: { searchParams: Promise<DirectorySearchParams> }) {
  return directoryMetadata(await searchParams);
}

export default PromoterDirectoryPage;
