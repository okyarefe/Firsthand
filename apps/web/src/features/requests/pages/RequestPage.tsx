import { Link, useLocation, useParams } from 'react-router';
import { Button } from '@/shared/ui/button';
import { CopyLink } from '../components/CopyLink';
import { customerPath, getCustomerLabel } from '../utils/customers';
import { useRequests } from '../hooks/useRequests';
import { useUpdateRequest } from '../hooks/useUpdateRequest';
import { formatDay } from '../utils/formatDay';
import { getTitle } from '../utils/requests';
import { VideoRow } from '../components/VideoRow';

export function RequestPage() {
  const { id } = useParams();
  const location = useLocation();
  const updateRequest = useUpdateRequest();
  const request = useRequests().find((item) => item.id === id);

  if (!request) {
    return <h1 className="text-heading">We can't find this request</h1>;
  }

  const active = !request.turnedOffAt;

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col items-start">
        <Link
          to={customerPath(request.customer)}
          className="flex min-h-11 items-center underline underline-offset-4"
        >
          {getCustomerLabel(request.customer)}
        </Link>
        <h1 className="text-heading">{getTitle(request)}</h1>
      </div>

      <div className="grid gap-9 lg:grid-cols-[1fr_260px]">
        <div className="flex flex-col gap-9">
          {request.questions.map((question) => (
            <section key={question.id} className="flex flex-col gap-3">
              <h2 className="text-base font-semibold">
                {request.questions.length > 1 ? question.text : 'Videos'}
              </h2>
              {question.recordings.length > 0 ? (
                <ul className="border-t">
                  {question.recordings.map((recording) => (
                    <VideoRow
                      key={recording.id}
                      recording={recording}
                      startOpen={recording.id === location.state?.openVideo}
                    />
                  ))}
                </ul>
              ) : (
                <p className="border-t py-5 text-muted-foreground">
                  No video yet. When {request.customer.name} sends one, it shows
                  up here.
                </p>
              )}
            </section>
          ))}
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">Link</h2>
          <div className="flex flex-col items-start gap-4 border-t py-5">
            <p>
              {active
                ? 'On. They can send you videos.'
                : 'Off. Nobody can use it.'}
              <span className="block text-sm text-muted-foreground">
                Created {formatDay(request.createdAt)}
              </span>
            </p>
            {active && (
              <CopyLink
                key={request.id}
                link={request.link}
                variant="secondary"
              />
            )}
            <Button
              variant="link"
              className="px-0 underline"
              disabled={updateRequest.isPending}
              onClick={() =>
                updateRequest.mutate({ id: request.id, active: !active })
              }
            >
              {active ? 'Turn off link' : 'Turn on again'}
            </Button>
            {updateRequest.isError && (
              <p role="alert" className="text-sm">
                We couldn't change this. Try again.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
