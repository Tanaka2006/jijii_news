import { HomeContainer } from "@/page-components/home/ui/HomeContainer";
import {
  parseHomeTab,
  type HomeCategory,
} from "@/page-components/home/model/types";
import { isNewsCategory } from "@/entities/news/model/types";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const category = first(params.cat);

  return (
    <HomeContainer
      initialTab={parseHomeTab(first(params.tab))}
      initialQuery={first(params.q) ?? ""}
      initialCategory={
        (isNewsCategory(category) ? category : "すべて") as HomeCategory
      }
    />
  );
}
