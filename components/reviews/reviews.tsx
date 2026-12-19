import { Star } from "lucide-react";
import type { ProductExtras } from "@/lib/content/types";
import { summarize } from "@/lib/reviews";
import { cn } from "@/lib/utils";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Stars({ value }: { value: number }) {
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => <Star key={star} className={cn("size-4.5 text-ink", star <= Math.round(value) && "fill-current")} strokeWidth={1.5} aria-hidden />)}
    </span>
  );
}

/** Approved reviews only. Renders nothing when there are none. */
export function Reviews({ extras: { reviews, ratings } }: { extras: ProductExtras }) {
  const { count, average } = summarize(ratings);
  if (count === 0) return null;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="border-t border-line">
      <div className="container-site grid gap-x-14 gap-y-10 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="reviews-title" className="heading text-2xl md:text-[1.75rem]">Reviews</h2>
          <p className="mt-5 flex items-center gap-3"><span className="display text-5xl tabular-nums">{average.toFixed(1)}</span><span><Stars value={average} /><span className="block text-sm text-soft">{count} {count === 1 ? "review" : "reviews"}</span></span></p>
          <dl className="mt-6 space-y-2 text-sm">
            {[5, 4, 3, 2, 1].map((star) => (
              <div key={star} className="grid grid-cols-[3.5rem_1fr_2rem] items-center gap-3">
                <dt>{star} {star === 1 ? "star" : "stars"}</dt>
                <dd className="h-2 overflow-hidden rounded-full bg-rule" aria-hidden><span className="block h-full bg-ink" style={{ width: `${((ratings[star] ?? 0) / count) * 100}%` }} /></dd>
                <dd className="text-right text-soft tabular-nums">{ratings[star] ?? 0}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ul className="border-t border-line-strong lg:col-span-8">
          {reviews.map((review) => (
            <li key={review.id} className="border-b border-line py-6">
              <Stars value={review.rating} />
              {review.title && <h3 className="heading mt-3 text-lg">{review.title}</h3>}
              {review.body && <p className="mt-2 max-w-prose whitespace-pre-line text-soft">{review.body}</p>}
              <p className="mt-3 text-sm text-soft">{review.author}, {day.format(new Date(review.createdAt))}{review.verified && ". Verified purchase"}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
