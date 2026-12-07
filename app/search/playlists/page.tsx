import SearchResults from "@/components/search/searchResults";
import { getSearchToken, type SearchPageProps } from "@/lib/search";

async function SearchPlaylistsPage(props: SearchPageProps) {
  const searchToken = await getSearchToken(props);
  return <SearchResults key={searchToken} searchToken={searchToken} tab="playlists" />;
}

export default SearchPlaylistsPage;
