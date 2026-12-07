import SearchResults from "@/components/search/searchResults";
import { getSearchToken, type SearchPageProps } from "@/lib/search";

async function SearchTracksPage(props: SearchPageProps) {
  const searchToken = await getSearchToken(props);
  return <SearchResults key={searchToken} searchToken={searchToken} tab="tracks" />;
}

export default SearchTracksPage;
