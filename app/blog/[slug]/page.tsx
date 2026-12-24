import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Title from "@/components/ui/Title";
import FinalCTA from "@/components/home/FinalCTA";
import { blogPosts } from "@/lib/data";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <>
      <article data-tone="day" className="day bg-bg pb-[14vh] pt-[18vh]">
        <div className="page-light" aria-hidden />
        <div className="shell">
          <Link href="/blog" className="inline-flex items-center gap-2 py-2 font-semibold text-cool">
            <ArrowLeft size={18} aria-hidden />
            <span className="ulink">Tous les articles</span>
          </Link>
          <Title as="h1" className="t-hero mt-6 max-w-[20ch]">
            {post.title}
          </Title>
          <p className="mt-8 flex flex-wrap gap-x-5 text-muted">
            <span className="font-semibold text-warm">{post.category}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.readTime} de lecture</span>
          </p>
          <div className="mx-auto mt-[10vh] max-w-[40rem]">
            <p className="display t-lg !leading-[1.25]">{post.excerpt}</p>
            <div className="mt-12 flex flex-col gap-7 text-[1.1875rem] leading-[1.75]">
              {post.content.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
            <p className="mt-14 border-t border-line pt-6 text-muted">Par l’équipe Pro Genius AI</p>
          </div>
        </div>
      </article>
      <FinalCTA />
    </>
  );
}
