import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { findNewsById, newsData } from "@/entities/news/model/data";
import { attachGlossaryTerms } from "@/entities/news/lib/glossary";
import { getRelatedArticles } from "@/entities/news/lib/related";
import { NewsDetailContainer } from "@/page-components/news-detail/ui/NewsDetailContainer";

interface PageProps {
  params: Promise<{ newsId: string }>;
}

export function generateStaticParams() {
  return newsData.map((article) => ({ newsId: article.id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { newsId } = await params;
  const article = findNewsById(newsId);
  if (!article) return {};

  const description = article.cards[0]?.body ?? article.notificationHook;
  const image = article.thumbnail.imageUrl;
  return {
    title: article.headline,
    description,
    openGraph: {
      title: article.headline,
      description,
      images: image ? [{ url: image, alt: article.thumbnail.alt }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.headline,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function Page({ params }: PageProps) {
  const { newsId } = await params;
  const article = findNewsById(newsId);
  if (!article) notFound();

  return (
    <NewsDetailContainer
      article={attachGlossaryTerms(article)}
      relatedArticles={getRelatedArticles(article, newsData)}
    />
  );
}
