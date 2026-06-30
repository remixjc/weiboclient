import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, Bookmark, Compass, Home, LogOut, MessageCircle, Search, Settings, UserRound, Zap } from "lucide-react";
import { weiboClient } from "./api/client";
import { LoginView } from "./features/auth/LoginView";
import { Composer } from "./features/compose/Composer";
import { Timeline } from "./features/timeline/Timeline";
import { useAuthStore } from "./store/authStore";
import type { TimelineTab } from "./types/weibo";
import { formatCompactNumber } from "./utils/time";

const navItems: Array<{ id: TimelineTab; label: string; icon: typeof Home }> = [
  { id: "home", label: "首页", icon: Home },
  { id: "hot", label: "热门", icon: Zap },
  { id: "following", label: "关注", icon: Compass },
  { id: "nearby", label: "同城", icon: Bell },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TimelineTab>("home");
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logout = useAuthStore((state) => state.logout);

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: weiboClient.getMe,
  });

  useEffect(() => {
    if (meQuery.data) {
      setUser(meQuery.data);
    }
  }, [meQuery.data, setUser]);

  if (!user) {
    return <LoginView />;
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">微</div>
          <div>
            <strong>weiboclient</strong>
            <span>开源桌面客户端</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="主导航">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={activeTab === item.id ? "nav-item is-active" : "nav-item"}
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                title={item.label}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-tools">
          <button className="icon-row" type="button" title="搜索">
            <Search size={18} />
            <span>搜索</span>
          </button>
          <button className="icon-row" type="button" title="收藏">
            <Bookmark size={18} />
            <span>收藏</span>
          </button>
          <button className="icon-row" type="button" title="消息">
            <MessageCircle size={18} />
            <span>消息</span>
          </button>
          <button className="icon-row" type="button" title="设置">
            <Settings size={18} />
            <span>设置</span>
          </button>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">时间线</p>
            <h1>{navItems.find((item) => item.id === activeTab)?.label}</h1>
          </div>
          <div className="search-box">
            <Search size={18} />
            <input placeholder="搜索微博、用户或话题" aria-label="搜索微博、用户或话题" />
          </div>
        </header>

        <Composer />
        <Timeline tab={activeTab} />
      </main>

      <aside className="profile-panel">
        <section className="profile-card">
          <img className="profile-avatar" src={user.avatarUrl} alt={user.name} />
          <div className="profile-name">
            <UserRound size={16} />
            <strong>{user.name}</strong>
          </div>
          <p>@{user.handle}</p>
          <p className="profile-description">{user.description}</p>
          <div className="profile-stats">
            <span>
              <strong>{formatCompactNumber(user.followingCount)}</strong>
              关注
            </span>
            <span>
              <strong>{formatCompactNumber(user.followersCount)}</strong>
              粉丝
            </span>
          </div>
          <button className="secondary-button" type="button" onClick={logout}>
            <LogOut size={16} />
            退出登录
          </button>
        </section>

        <section className="trend-panel">
          <h2>基础分类</h2>
          <button type="button">热门微博</button>
          <button type="button">关注动态</button>
          <button type="button">同城内容</button>
          <button type="button">我的互动</button>
        </section>
      </aside>
    </div>
  );
}
