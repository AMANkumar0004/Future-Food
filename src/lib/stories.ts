/** Works out which stories really have a video, and shapes data for the player. */
import type { Story } from '../data/stories';

const files = new Set<string>(__VIDEO_FILES__);

export interface Sources {
  mp4: string;
  webm?: string;
}

/** Null when no video exists, so a missing file is never requested. */
export function videoSources(story: Story): Sources | null {
  if (story.remote) return story.remote;
  if (!files.has(`${story.id}.mp4`)) return null;
  return {
    mp4: `/videos/${story.id}.mp4`,
    ...(files.has(`${story.id}.webm`) && { webm: `/videos/${story.id}.webm` }),
  };
}

export const isReady = (story: Story): boolean => videoSources(story) !== null;

/** The slice of a story the browser needs. */
export interface PlayerStory {
  slug: string;
  name: string;
  title: string;
  description: string;
  duration: number;
  demonstration: boolean;
  sources: Sources | null;
}

export const toPlayerStory = (story: Story): PlayerStory => ({
  slug: story.slug,
  name: story.name,
  title: story.title,
  description: story.videoDescription,
  duration: story.duration,
  demonstration: story.footage === 'demonstration',
  sources: videoSources(story),
});

export const formatTime = (seconds: number): string => {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
};
