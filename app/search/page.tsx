import SearchResults from "@/components/search/searchResults";
import { getSearchToken, type SearchPageProps } from "@/lib/search";

async function SearchAllPage(props: SearchPageProps) {
  const searchToken = await getSearchToken(props);
  return <SearchResults key={searchToken} searchToken={searchToken} tab="all" />;
}

export default SearchAllPage;
