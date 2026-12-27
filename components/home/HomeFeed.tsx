"use client";

import type { FeedMock } from "@/app/_data_mock";
import { AppShell } from "@/components/shared/AppShell";
import { FeedHeader } from "./FeedHeader";
import { NewPostPrompt } from "./NewPostPrompt";
import { PostCard } from "./PostCard";

export function HomeFeed({ feed }: { feed: FeedMock }) {
  return (
    <AppShell user={feed.currentUser} nav={feed.nav}>
      <div className="mx-auto w-full max-w-[760px] px-4 py-6 pb-20 sm:px-6 lg:px-10 lg:py-[34px] lg:pb-20">
        <FeedHeader
          roomLabel={feed.roomLabel}
          greeting={feed.greeting}
          summary={feed.summary}
        />
        <NewPostPrompt user={feed.currentUser} href="/publicaciones/nueva" />

        <div className="mb-[14px] flex items-center gap-[14px]">
          <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-[#8A7C6D]">
            {feed.sectionLabel}
          </span>
          <span className="h-px flex-1 bg-[#E7DAC8]" />
        </div>

        <div className="flex flex-col gap-4">
          {feed.posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
