import { useEffect, useMemo, useState } from "react";
import { Button } from "antd";
import axios from "axios";
import { Link } from "react-router-dom";
import { CHROME_STORE_URL, CLIENT_RELEASES_URL, EDGE_STORE_URL } from "../site";

const LATEST = `${CLIENT_RELEASES_URL}/latest`;
const SETUP_NAME = "KeepPassword-Setup-win-x64.exe";
const PORTABLE_NAME = "KeepPassword-win-x64.zip";
const SETUP_URL = `${LATEST}/download/${SETUP_NAME}`;
const PORTABLE_URL = `${LATEST}/download/${PORTABLE_NAME}`;
const CHECKSUM_URL = `${LATEST}/download/${SETUP_NAME}.sha256`;

type LatestMirror = { filename: string | null; url?: string };
type ReleaseAsset = { name: string; size: number };
type LatestRelease = {
  tag_name?: string;
  published_at?: string;
  html_url?: string;
  assets?: ReleaseAsset[];
};

function formatSize(bytes: number | undefined) {
  if (!bytes) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string | undefined) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function DownloadPage() {
  const [mirror, setMirror] = useState<LatestMirror | null>(null);
  const [release, setRelease] = useState<LatestRelease | null>(null);

  useEffect(() => {
    axios
      .get<LatestMirror>("/api/admin/releases/latest")
      .then((r) => setMirror(r.data))
      .catch(() => setMirror({ filename: null }));

    axios
      .get<LatestRelease>("https://api.github.com/repos/a2king/keep-password/releases/latest")
      .then((r) => setRelease(r.data))
      .catch(() => setRelease(null));
  }, []);

  const assets = useMemo(() => {
    const map = new Map((release?.assets || []).map((item) => [item.name, item]));
    return {
      setup: map.get(SETUP_NAME),
      portable: map.get(PORTABLE_NAME),
    };
  }, [release]);

  const version = release?.tag_name || "最新版";
  const published = formatDate(release?.published_at);

  return (
    <div className="kp-download">
      <section className="kp-download-hero">
        <p className="kp-eyebrow">桌面客户端</p>
        <h1>下载 Keep Password</h1>
        <p className="lead">
          保险库默认留在本机。Windows 安装包是自包含的，装好就能用，不用另外安装 .NET。
        </p>
        <div className="kp-download-meta">
          <span>{version}</span>
          {published ? <span>{published} 发布</span> : null}
          <span>Windows 安装包与便携包</span>
        </div>
        <div className="kp-download-actions">
          <Button type="primary" size="large" href={SETUP_URL}>
            下载 Windows 安装包
          </Button>
          <Button size="large" href={PORTABLE_URL}>
            下载便携版
          </Button>
          <Button size="large" href={release?.html_url || LATEST} target="_blank" rel="noreferrer">
            查看全部发布文件
          </Button>
        </div>
        <p className="kp-download-note">
          安装包尚未做代码签名，首次运行时 Windows 可能提示未知发布者。可用{" "}
          <a href={CHECKSUM_URL}>SHA-256 校验文件</a>
          核对安装包。
        </p>
      </section>

      <section className="kp-download-section">
        <div className="kp-download-heading">
          <h2>选择安装方式</h2>
          <p>当前 GitHub 正式发布提供 Windows 安装包和便携包。macOS、Linux 请到发布页查看当期文件。</p>
        </div>
        <div className="kp-download-grid">
          <article className="kp-download-card is-primary">
            <p className="kp-download-kicker">推荐</p>
            <h3>Windows 安装版</h3>
            <p>运行安装程序，可选开始菜单、桌面快捷方式和开机启动。覆盖安装不会动本机保险库。</p>
            <ul>
              <li>{SETUP_NAME}</li>
              <li>{formatSize(assets.setup?.size) || "自包含运行时"}</li>
              <li>不需要另外安装 .NET</li>
            </ul>
            <Button type="primary" href={SETUP_URL}>
              下载安装包
            </Button>
          </article>
          <article className="kp-download-card">
            <p className="kp-download-kicker">免安装</p>
            <h3>Windows 便携版</h3>
            <p>解压后直接运行。便携版不会自动安装更新，需要时再到发布页下载新包。</p>
            <ul>
              <li>{PORTABLE_NAME}</li>
              <li>{formatSize(assets.portable?.size) || "解压即用"}</li>
              <li>适合放在固定目录里使用</li>
            </ul>
            <Button href={PORTABLE_URL}>下载便携包</Button>
          </article>
          <article className="kp-download-card">
            <p className="kp-download-kicker">其他系统</p>
            <h3>macOS 与 Linux</h3>
            <p>客户端可以在这三个系统上打开同一份保险库。Linux 的程序自动填充还在完善，浏览器扩展可以继续用。</p>
            <ul>
              <li>macOS 需允许辅助功能后才能做程序填充</li>
              <li>换电脑时可直接拷贝保险库文件</li>
              <li>以发布页当期附件为准</li>
            </ul>
            <Button href={LATEST} target="_blank" rel="noreferrer">
              打开发布页
            </Button>
          </article>
        </div>
      </section>

      <section className="kp-download-section">
        <div className="kp-download-heading">
          <h2>浏览器扩展</h2>
          <p>扩展要配合桌面端使用。商店版装好后，启动一次 Keep Password 就会完成本机连接，不必再跑注册脚本。</p>
        </div>
        <div className="kp-download-grid kp-download-grid--2">
          <article className="kp-download-card">
            <p className="kp-download-kicker">Google Chrome</p>
            <h3>Chrome 应用商店</h3>
            <p>打开登录页时提示补全。填充前可以核对账号，页面不会被自动提交。</p>
            <Button type="primary" href={CHROME_STORE_URL} target="_blank" rel="noreferrer">
              打开 Chrome 应用商店
            </Button>
          </article>
          <article className="kp-download-card">
            <p className="kp-download-kicker">Microsoft Edge</p>
            <h3>Edge 加载项</h3>
            <p>目前是私有上架，需要先通过商店页连接，才能看到安装按钮。</p>
            <Button type="primary" href={EDGE_STORE_URL} target="_blank" rel="noreferrer">
              打开 Microsoft Edge 加载项
            </Button>
          </article>
        </div>
      </section>

      <section className="kp-download-section">
        <div className="kp-download-heading">
          <h2>装好之后</h2>
          <p>先把保险库建在本机。同步可以以后再开，不注册也能用。</p>
        </div>
        <ol className="kp-download-steps">
          <li>
            <span>1</span>
            <h3>创建保险库</h3>
            <p>
              设置主密码和短密钥，并按提示把加密密钥 <code>.kpkey</code> 存到你选的文件夹。
            </p>
          </li>
          <li>
            <span>2</span>
            <h3>装上浏览器扩展</h3>
            <p>从商店安装后，重新打开桌面端和浏览器。点网页密码框即可看到匹配账号。</p>
          </li>
          <li>
            <span>3</span>
            <h3>按需打开同步</h3>
            <p>需要换电脑时，再注册同步账号。云端只保存密文，服务器无法解密。</p>
          </li>
        </ol>
      </section>

      <section className="kp-download-section kp-download-aside">
        <article className="kp-download-card">
          <h3>官网备用下载</h3>
          {mirror?.filename ? (
            <>
              <p>管理员已上传备用安装包：{mirror.filename}</p>
              <Button href={mirror.url || `/downloads/${mirror.filename}`}>下载备用包</Button>
            </>
          ) : (
            <p>管理员尚未上传备用安装包。请优先使用上面的 GitHub 发布文件。</p>
          )}
        </article>
        <article className="kp-download-card">
          <h3>还需要了解的</h3>
          <ul className="kp-download-links">
            <li>
              <Link to="/docs">使用文档</Link>
            </li>
            <li>
              <Link to="/security">安全设计</Link>
            </li>
            <li>
              <Link to="/changelog">更新日志</Link>
            </li>
          </ul>
        </article>
      </section>
    </div>
  );
}
