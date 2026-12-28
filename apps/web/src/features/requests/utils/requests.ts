import type { Request } from '../types';

export function lastActivity(request: Request) {
  return request.videos[0]?.receivedAt ?? request.createdAt;
}

export function isWaiting(request: Request) {
  return request.active && request.videos.length === 0;
}

export function countNewVideos(request: Request) {
  return request.videos.filter((video) => !video.watched).length;
}
