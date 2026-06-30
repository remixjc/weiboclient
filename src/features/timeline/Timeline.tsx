import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { weiboClient } from "../../api/client";
import type { TimelineTab } from "../../types/weibo";
import { PostCard } from "./PostCard";

interface TimelineProps {
  tab: TimelineTab;
}

export function Timeline({ tab }: TimelineProps) {
  const query = useQuery({
    queryKey: ["timeline", tab],
    queryFn: () => weiboClient.getTimeline(tab),
  });

  if (query.isLoading) {
    return (
      <div className="empty-state">
        <Loader2 className="spin" size={28} />
        正在加载微博
      </div>
    );
  }

  if (query.isError) {
    return <div className="empty-state">时间线加载失败，请稍后重试。</div>;
  }

  if (!query.data?.length) {
    return <div className="empty-state">这里暂时没有内容。</div>;
  }

  return (
    <section className="timeline">
      {query.data.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </section>
  );
}
