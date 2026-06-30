import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import QRCode from "qrcode";
import { CheckCircle2, Copy, ExternalLink, Loader2, QrCode, ShieldCheck } from "lucide-react";
import { weiboClient } from "../../api/client";
import { useAuthStore } from "../../store/authStore";

export function LoginView() {
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);
  const isMock = import.meta.env.VITE_USE_MOCK !== "false";

  const sessionQuery = useQuery({
    queryKey: ["auth-session"],
    queryFn: weiboClient.createAuthSession,
  });

  const statusQuery = useQuery({
    queryKey: ["auth-session-status", sessionQuery.data?.sessionId],
    queryFn: () => weiboClient.getAuthSessionStatus(sessionQuery.data!.sessionId),
    enabled: !isMock && Boolean(sessionQuery.data?.sessionId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "authorized" || status === "expired" || status === "error" ? false : 1800;
    },
  });

  const loginMutation = useMutation({
    mutationFn: weiboClient.completeMockLogin,
    onSuccess: setUser,
  });

  const expiresAt = useMemo(() => {
    if (!sessionQuery.data) {
      return "";
    }

    return new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(sessionQuery.data.expiresAt));
  }, [sessionQuery.data]);

  useEffect(() => {
    if (!sessionQuery.data?.authorizeUrl) {
      return;
    }

    QRCode.toDataURL(sessionQuery.data.authorizeUrl, {
      width: 220,
      margin: 2,
      color: {
        dark: "#111827",
        light: "#ffffff",
      },
    }).then(setQrCodeUrl);
  }, [sessionQuery.data]);

  useEffect(() => {
    if (statusQuery.data?.status === "authorized") {
      setUser(statusQuery.data.user);
    }
  }, [setUser, statusQuery.data]);

  const loginStatusText = useMemo(() => {
    if (statusQuery.data?.status === "expired") {
      return "二维码已过期，请刷新页面重新生成。";
    }
    if (statusQuery.data?.status === "error") {
      return statusQuery.data.message;
    }
    if (!isMock) {
      return "等待手机授权，授权完成后会自动进入客户端。";
    }
    return "当前是 mock 模式，可以直接模拟完成登录。";
  }, [isMock, statusQuery.data]);

  async function openAuthorizeUrl() {
    const authorizeUrl = sessionQuery.data?.authorizeUrl;
    if (!authorizeUrl) {
      return;
    }

    try {
      const opener = await import("@tauri-apps/plugin-opener");
      await opener.openUrl(authorizeUrl);
    } catch {
      window.open(authorizeUrl, "_blank", "noopener,noreferrer");
    }
  }

  async function copyAuthorizeUrl() {
    const authorizeUrl = sessionQuery.data?.authorizeUrl;
    if (!authorizeUrl) {
      return;
    }

    await navigator.clipboard.writeText(authorizeUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="login-screen">
      <section className="login-hero">
        <div className="brand login-brand">
          <div className="brand-mark">微</div>
          <div>
            <strong>weiboclient</strong>
            <span>macOS / Windows</span>
          </div>
        </div>
        <h1>一个开源、轻量的微博桌面客户端</h1>
        <p>第一版先提供扫码授权、首页信息流、发布微博和基础互动入口。当前可使用 mock 模式体验完整界面流程。</p>
        <div className="login-badges">
          <span>
            <ShieldCheck size={16} />
            开放平台授权
          </span>
          <span>
            <CheckCircle2 size={16} />
            本地安全存储预留
          </span>
        </div>
      </section>

      <section className="login-panel">
        <div className="panel-heading">
          <QrCode size={22} />
          <div>
            <h2>扫码登录</h2>
            <p>使用微博 App 扫描二维码完成授权</p>
          </div>
        </div>

        <div className="qr-box">
          {sessionQuery.isLoading || !qrCodeUrl ? (
            <Loader2 className="spin" size={42} />
          ) : (
            <img src={qrCodeUrl} alt="微博授权二维码" />
          )}
        </div>

        <p className="login-meta">二维码有效期至 {expiresAt || "--:--"}</p>
        <p className="login-meta">{loginStatusText}</p>

        {sessionQuery.data?.authorizeUrl ? (
          <div className="login-actions">
            <button className="secondary-button" type="button" onClick={openAuthorizeUrl}>
              <ExternalLink size={16} />
              打开授权链接
            </button>
            <button className="secondary-button" type="button" onClick={copyAuthorizeUrl}>
              <Copy size={16} />
              {copied ? "已复制" : "复制链接"}
            </button>
          </div>
        ) : null}

        {isMock ? (
          <button className="primary-button" type="button" onClick={() => loginMutation.mutate()} disabled={loginMutation.isPending}>
            {loginMutation.isPending ? <Loader2 className="spin" size={18} /> : <CheckCircle2 size={18} />}
            模拟扫码完成登录
          </button>
        ) : (
          <button className="primary-button" type="button" disabled>
            <Loader2 className="spin" size={18} />
            等待手机授权
          </button>
        )}
      </section>
    </div>
  );
}
