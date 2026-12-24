import { ArrowDown, ArrowUpRight, Braces, BriefcaseBusiness, Camera, CodeXml, ExternalLink, GraduationCap, Mail } from "lucide-react";
import { safeUrl } from "../lib/urls";
import { publicLabels } from "../lib/translations";
import ExpandableGrid from "./expandable-grid";

const projectStoryFields = ["problem", "solution", "result"];
const contactIcons = { email: Mail, github: CodeXml, instagram: Camera, linkedin: BriefcaseBusiness };

function Image({ source, alt = "", className, eager = false, resolveMedia }) {
  const src = safeUrl(resolveMedia?.(source) ?? source, true);
  return src && <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} />;
}

function Link({ url, children, className }) {
  const href = safeUrl(url);
  return href && <a href={href} className={className}>{children}</a>;
}

export default function Portfolio({ document, resolveMedia, preview = false, language = "id" }) {
  const { profile, settings } = document;
  const labels = publicLabels[language];
  const items = (id) => (document[id] ?? []).filter((item) => item.visible);
  const sections = document.sections.filter(({ id, visible }) => {
    if (!visible) return false;
    return id === "about" ? profile.bio.trim() : items(id).length;
  });
  const active = (id) => sections.some((section) => section.id === id);
  const id = (section) => preview ? `preview-${section}` : section;
  const image = (source, alt, className, eager) => <Image {...{ source, alt, className, eager, resolveMedia }} />;

  const render = {
    projects: () => <ExpandableGrid className="project-grid" id={id("projects-grid")} showMore={labels.showMore} showLess={labels.showLess}>{items("projects").map((item) => (
      <article className="project-card" key={item.id}>
        <div className="project-art">
          {safeUrl(item.image, true) ? image(item.image, item.alt) : <Braces size={70} strokeWidth={1} aria-hidden="true" />}
        </div>
        <div className="project-copy">
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          {item.detail && <ul className="tech">{item.detail.split(",").map((label, index) => <li key={index}>{label.trim()}</li>)}</ul>}
          <div className="project-links">
            <Link url={item.url}>{labels.demo} <ArrowUpRight size={16} /></Link>
            <Link url={item.secondaryUrl}>{labels.repository} <ArrowUpRight size={16} /></Link>
          </div>
        </div>
        {projectStoryFields.some((field) => item[field]?.trim()) && <details className="project-case">
          <summary>{labels.caseStudy}</summary>
          <dl className="project-story">
            {projectStoryFields.filter((field) => item[field]?.trim()).map((field) => (
              <div key={field}><dt>{labels[field]}</dt><dd>{item[field]}</dd></div>
            ))}
          </dl>
        </details>}
      </article>))}
    </ExpandableGrid>,
    about: () => <p className="bio">{profile.bio}</p>,
    education: () => <div className="timeline">{items("education").map((item) => (
      <article key={item.id}>
        <span className="timeline-icon"><GraduationCap size={20} aria-hidden="true" /></span>
        <div><h3>{item.title}</h3><p>{item.description}</p><small>{item.detail}</small></div>
      </article>))}
    </div>,
    skills: () => <div className="skill-groups">
      {[...document.categories, { id: "", title: labels.otherSkills }].map((category) => {
        const skills = items("skills").filter((item) => (item.category || "") === category.id);
        return skills.length > 0 && <div key={category.id}><h3>{category.title}</h3><ul className="skill-list">
          {skills.map((item) => <li key={item.id}>{image(item.image, item.alt)}{item.title}</li>)}
        </ul></div>;
      })}
    </div>,
    certificates: () => <div className="skill-groups">
      {[...(document.certificateCategories ?? []), { id: "", title: labels.otherSkills }].map((category) => {
        const entries = items("certificates").filter((item) => (item.category || "") === category.id);
        return entries.length > 0 && <div key={category.id}>
          <h3>{category.title}</h3>
          <ExpandableGrid className="certificate-grid" id={id("certificates-" + (category.id || "other"))} showMore={labels.showMore} showLess={labels.showLess}>
            {entries.map((item) => (
              <article className="certificate" key={item.id}>
                {safeUrl(item.image, true) && <a className="certificate-cover" href={safeUrl(resolveMedia?.(item.image) ?? item.image, true)} aria-label={`${labels.openCertificate} ${item.title}`}>
                  {image(item.image, item.alt || item.title)}<ExternalLink size={17} aria-hidden="true" />
                </a>}
                <div className="certificate-copy"><h3>{item.title}</h3>{item.detail && <p>{item.detail}</p>}
                  <Link url={item.url}>{labels.verify} <ArrowUpRight size={14} /></Link>
                </div>
              </article>))}
          </ExpandableGrid>
        </div>;
      })}
    </div>,
    contacts: () => <>
      {settings.contactIntro && <p className="contact-intro">{settings.contactIntro}</p>}
      <div className="contact-grid">{items("contacts").map((item) => {
        const Icon = contactIcons[item.icon] ?? contactIcons[item.id] ?? ArrowUpRight;
        return <Link key={item.id} url={item.url} className="contact-card">
          <Icon size={20} aria-hidden="true" /><span><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowUpRight className="contact-arrow" size={17} aria-hidden="true" />
        </Link>;
      })}</div>
    </>,
  };

  return <div className="portfolio">
    <header className="site-header"><div className="container header-inner">
      <a href={`#${id("beranda")}`} className="brand" aria-label={`${labels.home} ${profile.name}`}>{settings.brand}</a>
      <nav aria-label={labels.navigation}>{sections.map((section) => <a key={section.id} href={`#${id(section.id)}`}>{section.title}</a>)}</nav>
      {!preview && <nav className="language-switch" aria-label={labels.language}>
        <a href="/" hrefLang="id" lang="id" aria-current={language === "id" ? "page" : undefined}>Indonesia</a>
        <a href="/en" hrefLang="en" lang="en" aria-current={language === "en" ? "page" : undefined}>English</a>
      </nav>}
    </div></header>
    <main className="container" id={id("beranda")}>
      <section className="hero" aria-label={labels.profile}>
        <div className="hero-copy">
          <p className="role">{profile.role}</p>
          <h1>{profile.name}</h1>
          <p className="intro">{profile.intro}</p>
          <div className="hero-actions">
            {active("projects") && profile.primaryLabel && <a className="button primary" href={`#${id("projects")}`}>{profile.primaryLabel}<ArrowDown size={17} /></a>}
            {active("contacts") && profile.secondaryLabel && <a className="button secondary" href={`#${id("contacts")}`}>{profile.secondaryLabel}<ArrowUpRight size={17} /></a>}
          </div>
        </div>
        {safeUrl(profile.image, true) && <div className="portrait-frame">{image(profile.image, profile.alt, "portrait", true)}</div>}
      </section>
      {sections.map((section) => <section className="site-section" id={id(section.id)} key={section.id}>
        <h2>{section.title}</h2>{render[section.id]?.()}
      </section>)}
    </main>
    <footer className="site-footer"><div className="container">&copy; {new Date().getFullYear()} {settings.footer}</div></footer>
  </div>;
}
