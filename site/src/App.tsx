import { useEffect } from "react";
import { useSnapshot } from "valtio";
import { DeveloperPage } from "./components/DeveloperPage";
import { FEATURE_LIST } from "./data/features";
import { PICPIN_FEATURE_LIST } from "./data/picpinFeatures";
import { useT } from "./i18n/useT";
import { t as translate } from "./i18n/t";
import {
  LATEST_RELEASE_PAGE,
  getCommandMarketDisplay,
  siteActions,
  siteState,
} from "./store/siteStore";
import sitePackage from "../package.json";

function App() {
  const { locale, setLocale, t } = useT();
  const snap = useSnapshot(siteState);

  useEffect(() => {
    if (snap.route !== "/picpin") return;
    const previousTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content ?? "";
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const previousFavicon = favicon?.href ?? "";
    const previousFaviconType = favicon?.type ?? "";
    document.title = translate(locale, "picpin.pageTitle");
    if (description) description.content = translate(locale, "picpin.desc");
    if (favicon) {
      favicon.href = "/picpin.svg";
      favicon.type = "image/svg+xml";
    }
    return () => {
      document.title = previousTitle;
      if (description) description.content = previousDescription;
      if (favicon) {
        favicon.href = previousFavicon;
        favicon.type = previousFaviconType;
      }
    };
  }, [snap.route, locale]);

  useEffect(() => {
    // 先显示本地版本，随后异步刷新为最新 release 版本。
    siteActions.setLocalVersion(sitePackage.version);
    siteActions.syncRouteFromLocation();
    const onHashChange = () => siteActions.syncRouteFromLocation();
    window.addEventListener("hashchange", onHashChange);
    void siteActions.loadLatestRelease();
    void siteActions.loadPicPinRelease();
    return () => {
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  function jumpToFeatures() {
    document
      .getElementById("features")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function jumpToFeature(id: number) {
    siteActions.setActiveFeature(id);
    document
      .getElementById(`feature-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function downloadWindowsInstaller() {
    const downloadUrl = await siteActions.resolveDownloadUrl();
    window.location.assign(downloadUrl);
  }

  function downloadPicPinWindowsInstaller() {
    window.location.assign(siteState.picpinDownloadUrl);
  }

  useEffect(() => {
    if (snap.route !== "/market") return;
    if (snap.commandMarketLoading) return;
    if (snap.commandMarketHasLoaded) return;
    void siteActions.loadCommandMarket();
  }, [snap.commandMarketHasLoaded, snap.commandMarketLoading, snap.route]);

  return (
    <div className="page-shell">
      <div className="bg-glow bg-glow-a" />
      <div className="bg-glow bg-glow-b" />

      <header className="topbar">
        <button
          type="button"
          className="brand brand-btn"
          onClick={() => siteActions.goToRoute("/")}
        >
          <img
            className="brand-icon"
            src="/icon.png"
            alt=""
            aria-hidden="true"
          />
          <span className="brand-name">{t("nav.brand")}</span>
        </button>
        <div className="topbar-actions">
          <button
            type="button"
            className={
              snap.route === "/" ? "topbar-nav-btn active" : "topbar-nav-btn"
            }
            onClick={() => siteActions.goToRoute("/")}
          >
            {t("nav.download")}
          </button>
          <button
            type="button"
            className={
              snap.route === "/market"
                ? "topbar-nav-btn active"
                : "topbar-nav-btn"
            }
            onClick={() => siteActions.goToRoute("/market")}
          >
            {t("nav.market")}
          </button>
          <button
            type="button"
            className={
              snap.route === "/developer"
                ? "topbar-nav-btn active"
                : "topbar-nav-btn"
            }
            onClick={() => siteActions.goToRoute("/developer")}
          >
            {t("nav.developer")}
          </button>
          <button
            type="button"
            className={
              snap.route === "/picpin"
                ? "topbar-nav-btn active"
                : "topbar-nav-btn"
            }
            onClick={() => siteActions.goToRoute("/picpin")}
          >
            {t("nav.picpin")}
          </button>
          <button
            type="button"
            className="topbar-nav-btn"
            aria-label={t("nav.language")}
            onClick={() => setLocale(locale === "zh" ? "en" : "zh")}
          >
            {locale === "zh" ? "EN" : "中文"}
          </button>
        </div>
      </header>

      <main className="content">
        {snap.route === "/" ? (
          <>
            <section className="hero">
              <div className="hero-copy">
                <p className="hero-badge">{t("hero.badge")}</p>
                <h1>{t("hero.title")}</h1>
                <p className="hero-subtitle">{t("hero.subtitle")}</p>
                <p className="hero-desc">{t("hero.desc")}</p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="hero-btn primary"
                    onClick={downloadWindowsInstaller}
                  >
                    {`${t("hero.primary")} ${t("hero.version", { version: snap.releaseVersion })}`}
                  </button>
                  <button
                    type="button"
                    className="hero-btn secondary"
                    onClick={jumpToFeatures}
                  >
                    {t("hero.secondary")}
                  </button>
                </div>
              </div>

              <div className="hero-stage">
                <div className="stage-orbit stage-orbit-a" />
                <div className="stage-orbit stage-orbit-b" />
                <div className="stage-card stage-main">
                  <img
                    src="/autoLayout.webp"
                    alt={t("features.imageAlt", { index: 1 })}
                  />
                </div>
                <div className="stage-card stage-secondary">
                  <img src="/stitch-export.webp" alt={t("hero.previewAlt")} />
                </div>
                <div className="stage-card stage-tertiary">
                  <img src="/image-search.webp" alt={t("hero.searchAlt")} />
                </div>
              </div>
            </section>

            <section className="feature-stage" id="features">
              <aside className="feature-sidebar">
                <p className="feature-sidebar-label">{t("features.jump")}</p>
                <h2>{t("features.title")}</h2>
                <p>{t("features.desc")}</p>
                <div className="feature-jump-list">
                  {FEATURE_LIST.map((feature) => (
                    <button
                      key={feature.id}
                      type="button"
                      className={
                        snap.activeFeatureId === feature.id
                          ? "jump-btn active"
                          : "jump-btn"
                      }
                      onClick={() => jumpToFeature(feature.id)}
                    >
                      <span>{feature.id.toString().padStart(2, "0")}</span>
                      <strong>{t(feature.titleKey)}</strong>
                    </button>
                  ))}
                </div>
              </aside>

              <div className="feature-canvas">
                {FEATURE_LIST.map((feature) => (
                  <article
                    key={feature.id}
                    id={`feature-${feature.id}`}
                    className={
                      snap.activeFeatureId === feature.id
                        ? `feature-card layout-${feature.layout} active`
                        : `feature-card layout-${feature.layout}`
                    }
                    onMouseEnter={() =>
                      siteActions.setActiveFeature(feature.id)
                    }
                    onFocus={() => siteActions.setActiveFeature(feature.id)}
                    tabIndex={0}
                  >
                    <div className="feature-card-top">
                      <p>{feature.id.toString().padStart(2, "0")}</p>
                      <h3>{t(feature.titleKey)}</h3>
                    </div>
                    <div className="feature-media">
                      <img
                        src={feature.image}
                        alt={t("features.imageAlt", { index: feature.id + 1 })}
                      />
                    </div>
                    <p className="feature-desc">{t(feature.descKey)}</p>
                    {feature.shortcutKeys &&
                      feature.shortcutKeys.length > 0 && (
                        <div className="feature-shortcuts">
                          <p>{t("features.shortcutLabel")}</p>
                          <ul>
                            {feature.shortcutKeys.map((shortcutKey) => (
                              <li key={shortcutKey}>{t(shortcutKey)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                  </article>
                ))}
              </div>
            </section>

            <section
              className="download-guide"
              aria-labelledby="download-guide-title"
            >
              <div className="download-guide-head">
                <p className="download-guide-badge">{t("download.badge")}</p>
                <h2 id="download-guide-title">{t("download.title")}</h2>
                <p>{t("download.desc")}</p>
                <div className="download-guide-actions">
                  <button
                    type="button"
                    className="hero-btn primary"
                    onClick={downloadWindowsInstaller}
                  >
                    {`${t("hero.primary")} ${t("hero.version", { version: snap.releaseVersion })}`}
                  </button>
                  <a
                    className="download-guide-release"
                    href={LATEST_RELEASE_PAGE}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("download.release")}
                  </a>
                </div>
              </div>
              <ol className="download-guide-list">
                <li>
                  <h3>{t("download.step.1.title")}</h3>
                  <p>{t("download.step.1.desc")}</p>
                </li>
                <li>
                  <h3>{t("download.step.2.title")}</h3>
                  <p>{t("download.step.2.desc")}</p>
                </li>
                <li>
                  <h3>{t("download.step.3.title")}</h3>
                  <p>{t("download.step.3.desc")}</p>
                </li>
              </ol>
              <div
                className="download-faq"
                aria-labelledby="download-faq-title"
              >
                <div className="download-faq-head">
                  <h3 id="download-faq-title">{t("download.faq.title")}</h3>
                </div>
                <p className="download-faq-desc">{t("download.faq.desc")}</p>
                <article className="download-faq-item">
                  <h4>{t("download.faq.win.title")}</h4>
                  <ol>
                    <li>{t("download.faq.win.step.1")}</li>
                    <li>{t("download.faq.win.step.2")}</li>
                  </ol>
                </article>
              </div>
            </section>
          </>
        ) : snap.route === "/market" ? (
          <section
            className="command-market command-market-page"
            aria-labelledby="command-market-title"
          >
            <div className="command-market-glow command-market-glow-a" />
            <div className="command-market-glow command-market-glow-b" />

            <div className="command-market-hero">
              <div className="command-market-head">
                <p className="command-market-badge">
                  {t("commandMarket.badge")}
                </p>
                <h2 id="command-market-title">{t("commandMarket.title")}</h2>
                <p>{t("commandMarket.desc")}</p>
              </div>

              <div className="command-market-stage" aria-hidden="true">
                <div className="market-orbit market-orbit-a" />
                <div className="market-orbit market-orbit-b" />
                <div className="market-stage-card market-stage-card-main">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="market-stage-card market-stage-card-secondary">
                  <span />
                  <span />
                </div>
                <div className="market-stage-card market-stage-card-tertiary">
                  <span />
                  <span />
                </div>
              </div>
            </div>

            {snap.commandMarketLoading && (
              <p className="command-market-status">
                {t("commandMarket.loading")}
              </p>
            )}

            {!snap.commandMarketLoading && snap.commandMarketError && (
              <div className="command-market-status error">
                <p>
                  {t("commandMarket.error", { error: snap.commandMarketError })}
                </p>
                <button
                  type="button"
                  className="command-link-btn"
                  onClick={() => {
                    void siteActions.loadCommandMarket();
                  }}
                >
                  {t("commandMarket.retry")}
                </button>
              </div>
            )}

            {!snap.commandMarketLoading &&
              snap.commandMarketItems.length === 0 &&
              !snap.commandMarketError && (
                <p className="command-market-status">
                  {t("commandMarket.empty")}
                </p>
              )}

            {!snap.commandMarketLoading &&
              snap.commandMarketItems.length > 0 && (
                <div className="command-market-grid">
                  {snap.commandMarketItems.map((command, index) => {
                    const display = getCommandMarketDisplay(
                      command,
                      snap.locale,
                    );
                    return (
                      <article
                        key={command.id}
                        className="command-card"
                        style={{ animationDelay: `${index * 70}ms` }}
                      >
                        <div className="command-card-head">
                          <h3>{display.name}</h3>
                          <button
                            type="button"
                            className="command-download-btn"
                            disabled={
                              snap.commandMarketDownloadingId === command.id
                            }
                            onClick={() => {
                              void siteActions.downloadCommand(command);
                            }}
                          >
                            {snap.commandMarketDownloadingId === command.id
                              ? t("commandMarket.downloading")
                              : t("commandMarket.download")}
                          </button>
                        </div>
                        <p className="command-desc">{display.description}</p>
                      </article>
                    );
                  })}
                </div>
              )}

            <figure className="command-shortcut-demo">
              <figcaption>
                <p>{t("commandMarket.shortcutDemo.badge")}</p>
                <h3>{t("commandMarket.shortcutDemo.title")}</h3>
                <span>{t("commandMarket.shortcutDemo.desc")}</span>
              </figcaption>
              <img
                src="/shortcut-binding-demo.webp"
                alt={t("commandMarket.shortcutDemo.alt")}
              />
            </figure>
          </section>
        ) : snap.route === "/developer" ? (
          <DeveloperPage />
        ) : (
          <section
            className="picpin-page"
            aria-labelledby="picpin-title"
          >
            <div className="picpin-copy">
              <div className="picpin-brand">
                <img src="/picpin.svg" className="picpin-logo" alt="" aria-hidden="true" />
                {t("picpin.brand")}
              </div>
              <h2 id="picpin-title">{t("picpin.title")}</h2>
              <p className="picpin-subtitle">{t("picpin.subtitle")}</p>
              <p className="picpin-desc">{t("picpin.desc")}</p>
              <div
                className="picpin-pill-list"
                aria-label={t("picpin.pillAria")}
              >
                <span>{t("picpin.pill.local")}</span>
                <span>{t("picpin.pill.tag")}</span>
                <span>{t("picpin.pill.search")}</span>
              </div>
              <ul
                className="picpin-feature-list"
                aria-label={t("picpin.featureAria")}
              >
                {PICPIN_FEATURE_LIST.map((feature) => (
                  <li key={feature.id} className="picpin-feature-item">
                    <h3>{t(feature.titleKey)}</h3>
                    <p>{t(feature.descKey)}</p>
                  </li>
                ))}
              </ul>
              <div className="picpin-actions">
                <button
                  type="button"
                  className="hero-btn primary"
                  onClick={downloadPicPinWindowsInstaller}
                >
                  {t("picpin.download")}
                  {snap.picpinReleaseVersion && ` ${t("hero.version", { version: snap.picpinReleaseVersion })}`}
                </button>
                <a
                  className="download-guide-release"
                  href={snap.picpinReleasePage}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("download.release")}
                </a>
              </div>
            </div>

            <figure className="picpin-preview">
              <img
                src="/picpin-preview.png"
                alt={t("picpin.imageAlt")}
              />
              <figcaption>
                <strong>{t("picpin.previewTitle")}</strong>
                <span>{t("picpin.previewDesc")}</span>
              </figcaption>
            </figure>
          </section>
        )}
      </main>

      <footer className="footer">
        <p className="footer-line">{t("footer.line")}</p>
        <div className="footer-meta">
          <a className="footer-link" href="mailto:ahhcr68@gmail.com">
            {t("footer.contact")}
          </a>
          <a
            className="footer-link"
            href="https://qm.qq.com/q/A9fsBnRyNO"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("footer.qqGroup")}
          </a>
          <p>{t("footer.copyright")}</p>
        </div>
        <a
          href="https://afdian.com/a/rinnko"
          className="sponsor-link"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("footer.sponsor")}
        >
          <img
            width={200}
            src="https://pic1.afdiancdn.com/static/img/welcome/button-sponsorme.png"
            alt={t("footer.sponsor")}
          />
        </a>
      </footer>
    </div>
  );
}

export default App;
