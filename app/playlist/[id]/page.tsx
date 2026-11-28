import PlaylistOverview from '@/components/playlist/playlistOverview';

async function PlaylistPage({ params }: { params: Promise<{ id: number }> }) {
  const { id } = await params;

  return (
    <PlaylistOverview playlistId={id} />
  )
}

export default PlaylistPage
