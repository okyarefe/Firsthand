import { Link } from 'react-router';
import { buttonVariants } from '@/shared/ui/button';
import { useRequests } from '../hooks/useRequests';
import { isWaiting } from '../utils/requests';
import { NewVideoList } from '../components/NewVideoList';
import { RequestList } from '../components/RequestList';

function getTitle(newVideos: number) {
  if (newVideos === 0) return 'No new videos';
  if (newVideos === 1) return '1 new video';
  return `${newVideos} new videos`;
}

export function HomePage() {
  const requests = useRequests();

  if (requests.length === 0) {
    return (
      <div className="flex max-w-xl flex-col items-start gap-8">
        <div className="flex flex-col gap-3">
          <h1 className="text-heading">Ask someone to show you</h1>
          <p className="text-lg">
            Choose a customer, write what you want to see, and send the link. They record their
            screen, and the video shows up here.
          </p>
        </div>
        <Link to="/requests/new" className={buttonVariants()}>
          Request your first video
        </Link>
      </div>
    );
  }

  const newVideos = requests
    .flatMap((request) =>
      request.questions.flatMap((question) =>
        question.recordings
          .filter((recording) => !recording.watchedAt)
          .map((recording) => ({ request, question, recording })),
      ),
    )
    .sort(
      (a, b) =>
        b.recording.uploadedAt.getTime() - a.recording.uploadedAt.getTime(),
    );
  const waiting = requests.filter(isWaiting);

  return (
    <div className="flex flex-col gap-9">
      <div className="flex flex-col gap-6">
        <h1 className="text-heading">{getTitle(newVideos.length)}</h1>
        {newVideos.length > 0 && <NewVideoList newVideos={newVideos} />}
        {newVideos.length === 0 && waiting.length === 0 && (
          <p>You've watched everything, and you're not waiting for anyone.</p>
        )}
      </div>
      <RequestList title="Waiting for a video" requests={waiting} />
    </div>
  );
}
