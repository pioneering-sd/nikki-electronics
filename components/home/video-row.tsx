import { ProductPlaceholder } from "@/components/product/product-visual";
import { VideoPlayer } from "@/components/video/video-player";
import { getSiteVideos } from "@/lib/content";

/** Left out until a video is published in the site_videos table. */
export async function VideoRow() {
  const videos = await getSiteVideos();
  if (videos.length === 0) return null;
  return (
    <section aria-labelledby="video-title" className="on-dark overflow-hidden bg-ink">
      <div className="container-site py-16 md:py-24">
        <h2 id="video-title" className="display text-[2rem] md:text-[2.75rem]">See it in action</h2>
        <ul className="-mx-4 mt-8 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-1 scrollbar-none md:mx-0 md:px-0">
          {videos.map((video) => (
            <li key={video.id} className="w-[82vw] shrink-0 snap-start md:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.667rem)]">
              <div className="relative aspect-video overflow-hidden rounded-md border border-line">
                <VideoPlayer video={video} fallback={<ProductPlaceholder category="led-headlights" />} />
              </div>
              <h3 className="heading mt-4 text-lg">{video.title}</h3>
              {video.note && <p className="text-[0.9375rem] text-soft">{video.note}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
