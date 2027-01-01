import type { Request } from '../types';

export function getTitle(request: Request) {
  return request.questions[0].text;
}

// Newest first
export function getRecordings(request: Request) {
  return request.questions
    .flatMap((question) => question.recordings)
    .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
}

export function lastActivity(request: Request) {
  return getRecordings(request)[0]?.uploadedAt ?? request.createdAt;
}

export function isWaiting(request: Request) {
  const newestQuestion = request.questions.at(-1);
  return !request.turnedOffAt && newestQuestion?.recordings.length === 0;
}

export function countNewVideos(request: Request) {
  return getRecordings(request).filter((recording) => !recording.watchedAt)
    .length;
}
