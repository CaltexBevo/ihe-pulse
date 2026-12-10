import { notFound } from "next/navigation";
import WeeklyEditionView from "@/components/WeeklyEditionView";
import { getAllEpisodes, getEpisodeByDate, getEpisodeDates } from "@/lib/data/innovation-pulse";
import { pageMetadata } from "@/lib/og";

const edition23WeeklyXCard = {
  title: "What educators are trying, what researchers are finding, and where AI fits.",
  description:
    "Hear seven stories with Dr. Norma Jones, from three questions to guide reteaching to a reef survey that used 42 more days of photos.",
  imagePath: "/images/innovation-pulse/2026-10-30/edition23-weekly-x-card.jpg",
  imageAlt:
    "An illustrated fish passes from chalkboard linework into a reef scene beside the Innovating Higher Ed wordmark.",
};

// ISR: Revalidate every 60 seconds so new episodes appear quickly
export const revalidate = 60;

// Allow dynamic params for episodes added after build
export const dynamicParams = true;

// Static Params
export function generateStaticParams() {
  const dates = getEpisodeDates();
  return dates.map((date) => ({ date }));
}

// Metadata
export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ date: string }>;
  searchParams: Promise<{ share?: string | string[] }>;
}) {
  const { date } = await params;
  const episode = getEpisodeByDate(date);
  if (!episode) {
    return { title: "Edition Not Found | Innovation Pulse" };
  }
  const standardMetadata = pageMetadata({
    title: `${episode.editionNumber ? `Weekly Edition ${episode.editionNumber}` : episode.deepDive.title} | Innovation Pulse`,
    description: episode.editorialHook,
    path: `/innovation-pulse/${date}`,
    type: "article",
    publishedAt: episode.publishedAt,
    imagePath: episode.weeklyHeroImageUrl,
  });

  if (date !== "2026-10-30" || (await searchParams).share !== "edition23-weekly-x") {
    return standardMetadata;
  }

  const campaignMetadata = pageMetadata({
    ...edition23WeeklyXCard,
    path: "/innovation-pulse/2026-10-30",
    type: "article",
    publishedAt: episode.publishedAt,
    imageWidth: 1200,
    imageHeight: 630,
    twitterCard: "summary_large_image",
  });
  return {
    ...standardMetadata,
    openGraph: campaignMetadata.openGraph,
    twitter: {
      ...campaignMetadata.twitter,
      images: [{ url: edition23WeeklyXCard.imagePath, alt: edition23WeeklyXCard.imageAlt }],
    },
  };
}


export default async function InnovationPulseDatePage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const episode = getEpisodeByDate(date);
  if (!episode) notFound();
  const episodes = getAllEpisodes();
  const index = episodes.findIndex(item => item.date === date);
  return <WeeklyEditionView episode={episode} previousEdition={episodes[index + 1]} nextEdition={episodes[index - 1]} />;
}
