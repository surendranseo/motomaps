import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Search, ArrowRight, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getBlogPosts } from "@/db/queries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "MotorMap Blog — Buying Advice, Document Guides & Vehicle Care",
  description: "Read automotive buying tips, TN RTO ownership transfer guides, maintenance articles, and seller checklists on MotorMap.",
};

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "all";
  const q = typeof sp.q === "string" ? sp.q : "";
  const allPosts = getBlogPosts();
  const categories = ["all", ...Array.from(new Set(allPosts.map((p) => p.category)))];
  const posts = getBlogPosts(category, q);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#0B2D6B] font-heading">MotorMap Journal &amp; Guides</h1>
            <p className="text-sm text-[#667085] mt-1">
              Practical automotive buying, selling, RTO transfer, and maintenance articles.
            </p>
          </div>
          <form method="GET" className="flex gap-2">
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Search articles..."
              className="px-3 py-2 text-sm bg-white border border-[#E4E7EC] rounded-md"
            />
            {category !== "all" && <input type="hidden" name="category" value={category} />}
            <button type="submit" className="px-4 py-2 rounded-md bg-[#0B2D6B] text-white text-sm font-semibold inline-flex items-center gap-1 cursor-pointer">
              <Search className="w-4 h-4" />
              Search
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <Link
              key={cat}
              href={cat === "all" ? "/blog/" : `/blog/?category=${encodeURIComponent(cat)}`}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border ${
                category === cat ? "bg-[#0B2D6B] text-white border-[#0B2D6B]" : "bg-white text-[#172033] border-[#E4E7EC]"
              }`}
            >
              {cat === "all" ? "All Categories" : cat}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article key={post.id} className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden flex flex-col justify-between">
              <div>
                <Link href={`/blog/${post.slug}/`} className="block aspect-video bg-[#EEF3FA] overflow-hidden">
                  <img
                    src={post.cover_image || "/vehicles/hero-banner.webp"}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-[#FF6B00] inline-flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      {post.category}
                    </span>
                    <span className="text-[#667085]">{formatDate(post.published_at)}</span>
                  </div>
                  <Link href={`/blog/${post.slug}/`} className="block text-lg font-bold text-[#0B2D6B] hover:text-[#00A3FF] font-heading leading-snug">
                    {post.title}
                  </Link>
                  <p className="text-xs text-[#667085] line-clamp-3 leading-relaxed">{post.excerpt}</p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <Link href={`/blog/${post.slug}/`} className="text-xs font-semibold text-[#0B2D6B] inline-flex items-center gap-1 hover:text-[#FF6B00]">
                  Read article <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
