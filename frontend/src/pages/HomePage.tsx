import { Button } from "antd";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { CHROME_STORE_URL, EDGE_STORE_URL } from "../site";

const features = [
  { title: "本地加密", body: "AES-256，数据不出本机" },
  { title: "运维条目", body: "服务器、数据库、SSH 一处管" },
  { title: "零知识同步", body: "只上传密文，服务端解不开" },
  { title: "安全审计", body: "弱密码与泄露检查" },
];

const steps = [
  { title: "安装客户端", body: "创建保险库，主密码只留在本机。" },
  { title: "装上浏览器扩展", body: "打开登录页时提示补全，填之前再验证短密钥。" },
  { title: "按需打开同步", body: "注册网站账号后，多台设备只交换密文。" },
];

const kinds = ["网站登录", "服务器", "数据库", "SSH 密钥", "API 凭据", "验证码"];

function reveal(reduce: boolean | null) {
  if (reduce) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      transition: { duration: 0 },
    };
  }
  return {
    initial: { opacity: 1, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: "easeOut" as const },
  };
}

export function HomePage() {
  const reduce = useReducedMotion();

  return (
    <>
      <motion.section className="kp-hero" {...reveal(reduce)}>
        <div className="kp-hero__inner">
          <div className="kp-hero__copy">
            <p className="kp-eyebrow">给开发和运维用的本地密码库</p>
            <h1>
              网站、服务器、SSH，
              <br />
              <span className="kp-nowrap">都锁在你自己的电脑上</span>
            </h1>
            <p className="lead">AES-256 本地加密。需要多设备时再开零知识同步，云端只保存密文。</p>
            <div className="kp-hero-actions">
              <Link to="/download">
                <Button type="primary" size="large">
                  下载客户端
                </Button>
              </Link>
              <a href={CHROME_STORE_URL} target="_blank" rel="noreferrer">
                <Button size="large">Chrome 扩展</Button>
              </a>
              <a href={EDGE_STORE_URL} target="_blank" rel="noreferrer">
                <Button size="large">Edge 扩展</Button>
              </a>
            </div>
            <p className="kp-hero-meta">
              Windows · macOS · Linux · 开源 · <Link to="/register">注册同步账号</Link>
            </p>
          </div>
          <div className="kp-hero__media" aria-hidden="true">
            <div className="kp-vault">
              <div className="kp-vault__bar">
                <span />
                <span />
                <span />
                <strong>Keep Password</strong>
              </div>
              <div className="kp-vault__body">
                <aside className="kp-vault__side">
                  <img src="/brand/logo-256.png" alt="" width={22} height={22} />
                  <b>条目</b>
                  <i>生成器</i>
                  <i>验证码</i>
                  <i>审计</i>
                  <i>设置</i>
                </aside>
                <div className="kp-vault__main">
                  <div className="kp-vault__search">搜索名称、网址、账号、备注</div>
                  <div className="kp-vault__chips">
                    <em>全部 18</em>
                    <em>服务器</em>
                    <em>数据库</em>
                    <em>SSH</em>
                  </div>
                  <div className="kp-vault__item is-on">
                    <div>
                      <b>pay-es-prod</b>
                      <small>MySQL · 生产 · 10.0.3.17</small>
                    </div>
                    <span>数据库</span>
                  </div>
                  <div className="kp-vault__item">
                    <div>
                      <b>github.com</b>
                      <small>登录 · 开发</small>
                    </div>
                    <span>网站</span>
                  </div>
                  <div className="kp-vault__item">
                    <div>
                      <b>crm-prod-ssh</b>
                      <small>SSH 密钥 · 生产</small>
                    </div>
                    <span>SSH</span>
                  </div>
                  <div className="kp-vault__secret">
                    <div>
                      <small>账号</small>
                      <b>pay_ro</b>
                    </div>
                    <div>
                      <small>密码</small>
                      <b>••••••••••</b>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section className="kp-section kp-trust" {...reveal(reduce)}>
        <div className="kp-feature-grid">
          {features.map((item) => (
            <article key={item.title} className="kp-feature-card">
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </motion.section>

      <motion.section className="kp-section" {...reveal(reduce)}>
        <h2>三步就能用起来</h2>
        <ol className="kp-steps">
          {steps.map((item, index) => (
            <li key={item.title}>
              <span>{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </li>
          ))}
        </ol>
      </motion.section>

      <motion.section className="kp-section kp-kinds" {...reveal(reduce)}>
        <div>
          <h2>专门收开发和运维会碰到的东西</h2>
          <p className="sub">网站登录只是其中一类。服务器、数据库、SSH 密钥、API 凭据和验证码，放在同一本库里按环境查找。</p>
        </div>
        <ul>
          {kinds.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </motion.section>

      <motion.section className="kp-cta" {...reveal(reduce)}>
        <div>
          <h2>先在本机建库，同步可以以后再开</h2>
          <p>不注册也能用。需要换电脑时，再创建同步账号。</p>
        </div>
        <Link to="/download">
          <Button size="large">下载客户端</Button>
        </Link>
      </motion.section>
    </>
  );
}
