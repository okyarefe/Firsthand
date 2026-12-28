import { Link, useLocation, useParams } from 'react-router';
import { Button } from '@/shared/ui/button';
import { CopyLink } from '../components/CopyLink';
import { customerPath, getCustomerLabel } from '../utils/customers';
import { updateRequest } from '../api/requests.api';
import { useRequests } from '../hooks/useRequests';
import { formatDay } from '../utils/formatDay';
import { VideoRow } from '../components/VideoRow';

export function RequestPage() {
  const { id } = useParams();
  const location = useLocation();
  const request = useRequests().find((item) => item.id === id);

  if (!request) {
    return <h1 className="text-heading">We can't find this request</h1>;
  }

  function markWatched(videoId: string) {
    if (!request) return;
    updateRequest({
      ...request,
      videos: request.videos.map((video) =>
        video.id === videoId ? { ...video, watched: true } : video,
      ),
    });
  }

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col items-start">
        <Link
          to={customerPath(request.customer)}
          className="flex min-h-11 items-center underline underline-offset-4"
        >
          {getCustomerLabel(request.customer)}
        </Link>
        <h1 className="text-heading">{request.question}</h1>
      </div>

      <div className="grid gap-9 lg:grid-cols-[1fr_260px]">
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">Videos</h2>
          {request.videos.length > 0 ? (
            <ul className="border-t">
              {request.videos.map((video) => (
                <VideoRow
                  key={video.id}
                  video={video}
                  startOpen={video.id === location.state?.openVideo}
                  onWatch={() => markWatched(video.id)}
                />
              ))}
            </ul>
          ) : (
            <p className="border-t py-5 text-muted-foreground">
              No video yet. When {request.customer.name} sends one, it
              shows up here.
            </p>
          )}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">Link</h2>
          <div className="flex flex-col items-start gap-4 border-t py-5">
            <p>
              {request.active
                ? 'On. They can send you videos.'
                : 'Off. Nobody can use it.'}
              <span className="block text-sm text-muted-foreground">
                Created {formatDay(request.createdAt)}
              </span>
            </p>
            {request.active && (
              <CopyLink
                key={request.id}
                link={request.link}
                variant="secondary"
              />
            )}
            <Button
              variant="link"
              className="px-0 underline"
              onClick={() =>
                updateRequest({ ...request, active: !request.active })
              }
            >
              {request.active ? 'Turn off link' : 'Turn on again'}
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
