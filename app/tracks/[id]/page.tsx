import TrackData from '@/components/track/trackData';

interface Props {
  params: Promise<{ id: number }>;
  searchParams: Promise<{ commentId?: string }>;
}

async function TrackPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { commentId } = await searchParams;

  return (
    <TrackData trackId={id} commentId={commentId ? Number(commentId) : undefined} />
  )
}

export default TrackPage