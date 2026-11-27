import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getBlogPostBySlug, getBlogPosts } from "@/db/queries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: `${post.title} — Blog`,
    description: post.excerpt,
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) notFound();

  const related = getBlogPosts().filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FA]">
      <SiteHeader />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <Link href="/blog/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2D6B] hover:text-[#FF6B00]">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to all articles
        </Link>

        <article className="bg-white border border-[#E4E7EC] rounded-lg overflow-hidden">
          {post.cover_image && (
            <div className="aspect-video bg-[#EEF3FA] overflow-hidden">
              <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-6 sm:p-10 space-y-5">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-orange-50 text-[#FF6B00] font-semibold">
                <BookOpen className="w-3.5 h-3.5" />
                {post.category}
              </span>
              <span className="text-[#667085]">By {post.author_name}</span>
              <span className="text-[#667085]">· {formatDate(post.published_at)}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2D6B] font-heading leading-tight">
              {post.title}
            </h1>
            <p className="text-base text-[#667085] leading-relaxed border-l-4 border-[#FF6B00] pl-4">
              {post.excerpt}
            </p>
            <div className="pt-4 border-t border-[#E4E7EC] text-sm sm:text-base text-[#172033] whitespace-pre-line leading-relaxed">
              {post.content}
            </div>
          </div>
        </article>

        {related.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-extrabold text-[#0B2D6B] font-heading">Related Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link key={r.id} href={`/blog/${r.slug}/`} className="bg-white border border-[#E4E7EC] hover:border-[#0B2D6B] rounded-lg p-4 space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#FF6B00]">{r.category}</p>
                  <p className="text-sm font-bold text-[#0B2D6B] line-clamp-2">{r.title}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
