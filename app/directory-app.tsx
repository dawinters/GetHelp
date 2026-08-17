"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DOUBLE_ESCAPE_WINDOW_MS, quickExit } from "./safety";

export type Resource = {
  id: string;
  category: CategoryId;
  name: string;
  hotline: string;
  phone: string;
  address: string;
  website: string;
  hours: string;
  description: string;
  eligibility: string;
  is247: boolean;
  immediateCrisis: boolean;
  walkIn: boolean;
  appointmentRequired: boolean;
  languages: string[];
};

type CategoryId =
  | "domestic-violence"
  | "human-trafficking"
  | "parenting"
  | "aging"
  | "housing"
  | "essentials";
type Language = "en" | "es";
type FilterId = "immediateCrisis" | "walkIn" | "appointmentRequired" | "is247";

const categories: Array<{
  id: CategoryId;
  title: Record<Language, string>;
  short: Record<Language, string>;
}> = [
  {
    id: "domestic-violence",
    title: { en: "Domestic Violence Support", es: "Apoyo por violencia doméstica" },
    short: { en: "Safety planning, shelter & advocacy", es: "Plan de seguridad, refugio y apoyo" },
  },
  {
    id: "human-trafficking",
    title: { en: "Human Trafficking Help", es: "Ayuda contra la trata" },
    short: { en: "Confidential response & safe options", es: "Respuesta confidencial y opciones seguras" },
  },
  {
    id: "parenting",
    title: { en: "Parenting & Child Resources", es: "Recursos para familias y niños" },
    short: { en: "Supplies, coaching & family support", es: "Suministros, orientación y apoyo familiar" },
  },
  {
    id: "aging",
    title: { en: "Aging & Senior Support", es: "Apoyo para adultos mayores" },
    short: { en: "Meals, mobility & caregiver support", es: "Comidas, movilidad y apoyo a cuidadores" },
  },
  {
    id: "housing",
    title: { en: "Housing Assistance", es: "Asistencia de vivienda" },
    short: { en: "Shelter, rent help & housing navigation", es: "Refugio, ayuda de alquiler y vivienda" },
  },
  {
    id: "essentials",
    title: { en: "Food, Medical & Social Services", es: "Alimentos, salud y servicios sociales" },
    short: { en: "Food, health care & everyday needs", es: "Alimentos, salud y necesidades básicas" },
  },
];

const justiceServices: Array<{
  title: Record<Language, string>;
  source: Record<Language, string>;
  description: Record<Language, string>;
  href: string;
}> = [
  {
    title: { en: "Restraining orders", es: "Órdenes de restricción" },
    source: { en: "Sacramento Superior Court", es: "Tribunal Superior de Sacramento" },
    description: {
      en: "Learn about the types of civil restraining orders, their eligibility requirements, and the steps required to request an order.",
      es: "Conozca los tipos de órdenes civiles de restricción, sus requisitos y los pasos para solicitar una orden.",
    },
    href: "https://www.saccourt.ca.gov/self-help/restraining-orders",
  },
  {
    title: { en: "Court calendar", es: "Calendario judicial" },
    source: { en: "Sacramento Superior Court", es: "Tribunal Superior de Sacramento" },
    description: {
      en: "Use the search feature to find criminal hearing information by department and hearing date.",
      es: "Use la búsqueda para encontrar información de audiencias penales por departamento y fecha.",
    },
    href: "https://www.saccourt.ca.gov/online-services/court-calendar",
  },
  {
    title: { en: "Inmate information", es: "Información de personas detenidas" },
    source: { en: "Sacramento County Sheriff", es: "Alguacil del Condado de Sacramento" },
    description: {
      en: "Search Sacramento County custody information and find details that can help family members communicate with a person in custody.",
      es: "Busque información de custodia del Condado de Sacramento y datos para ayudar a familiares a comunicarse con una persona detenida.",
    },
    href: "https://www.sacsheriff.com/inmateinformation/SearchByXref.aspx",
  },
  {
    title: { en: "Victims of Violence Alerts", es: "Alertas para víctimas de violencia" },
    source: { en: "Sacramento County District Attorney", es: "Fiscalía del Condado de Sacramento" },
    description: {
      en: "Sign up for VIVA notifications for Sacramento County cases involving domestic and family violence and other violent felony crimes.",
      es: "Inscríbase para recibir notificaciones VIVA sobre casos del Condado de Sacramento relacionados con violencia doméstica, familiar y otros delitos violentos graves.",
    },
    href: "https://www.sacda.org/how-do-i/get-information/sirens/",
  },
  {
    title: { en: "Inmate locator services", es: "Localizador de personas encarceladas" },
    source: { en: "California CDCR", es: "Departamento de Correcciones de California" },
    description: {
      en: "Use CDCR’s public search service to access selected information about people incarcerated in California state facilities.",
      es: "Use el servicio público de búsqueda de CDCR para consultar información seleccionada sobre personas encarceladas en centros estatales de California.",
    },
    href: "https://ciris.mt.cdcr.ca.gov/",
  },
];

const copy = {
  en: {
    skip: "Skip to resources",
    brand: "Get Help Sacramento",
    navBrowse: "Browse help",
    navJustice: "Jail & court",
    navAbout: "How this works",
    language: "Language",
    quickExit: "Quick exit",
    floatingExit: "Quick exit / hide site",
    privacy: "No account. No tracking. You decide what to share.",
    eyebrow: "Free, private, local support",
    title: "Find help near you, right here in Sacramento.",
    intro:
      "Browse practical support for safety, housing, family, food, health, and aging. Start with a need or search the directory.",
    searchLabel: "What kind of help do you need?",
    searchPlaceholder: "Try “food,” “safe shelter,” or a language",
    searchButton: "Search resources",
    privacyTitle: "Your visit stays yours",
    privacyBody:
      "This demo does not ask for your name, save searches, or use analytics. Use Quick exit anytime, or press Escape twice.",
    browseEyebrow: "Start with what you need",
    browseTitle: "Browse support",
    browseBody: "Choose a category to see matching services. You can change it anytime.",
    viewCategory: "View resources",
    directoryEyebrow: "Community directory",
    allResources: "All resources",
    results: "resources found",
    filters: "Filter resources",
    filtersHelp: "Selected options must all match.",
    clearFilters: "Clear filters",
    noResults: "No resources match these choices.",
    noResultsHelp: "Try clearing a filter or using a broader search.",
    crisis: "Immediate crisis",
    walkIn: "Walk-in",
    appointment: "Appointment required",
    hotline247: "24/7 hotline",
    hotline: "Crisis hotline",
    mainPhone: "Main phone",
    callNow: "Call now",
    hours: "Hours",
    location: "Location",
    eligibility: "Who can use this",
    languages: "Languages",
    website: "Visit website",
    demoLabel: "Demonstration directory",
    demoNotice:
      "These organizations, phone numbers, and addresses are fictional examples. Replace and verify every listing before public use.",
    justiceEyebrow: "Court and custody information",
    justiceTitle: "Jail and court services",
    justiceIntro:
      "Jail and court services are essential parts of the criminal justice system. Jails provide safe and secure custody for people who have been arrested and charged with crimes. Courts hear criminal cases and determine their outcomes.",
    justiceGuide:
      "Use the services below to locate court dates, custody information, victim alerts, and more.",
    justiceNote:
      "Please note: These services open external government websites. Get Help Sacramento is not responsible for their content.",
    justiceLink: "Open service",
    howTitle: "Help without extra barriers",
    howItems: [
      ["Choose a need", "Start with a category or search in your own words."],
      ["Compare options", "Check hours, eligibility, languages, and how to access care."],
      ["Connect directly", "Call the organization or open its website. No account is needed."],
    ],
    footer: "A privacy-first demonstration for connecting people with local support.",
    escapeReady: "Press Escape again to leave this site.",
  },
  es: {
    skip: "Saltar a los recursos",
    brand: "Get Help Sacramento",
    navBrowse: "Buscar ayuda",
    navJustice: "Cárcel y tribunales",
    navAbout: "Cómo funciona",
    language: "Idioma",
    quickExit: "Salida rápida",
    floatingExit: "Salida rápida / ocultar sitio",
    privacy: "Sin cuenta. Sin rastreo. Usted decide qué compartir.",
    eyebrow: "Apoyo local, gratuito y privado",
    title: "Encuentre ayuda aquí mismo en Sacramento.",
    intro:
      "Explore apoyo práctico para seguridad, vivienda, familia, alimentos, salud y envejecimiento. Empiece con una necesidad o busque en el directorio.",
    searchLabel: "¿Qué tipo de ayuda necesita?",
    searchPlaceholder: "Pruebe “alimentos,” “refugio” o un idioma",
    searchButton: "Buscar recursos",
    privacyTitle: "Su visita le pertenece",
    privacyBody:
      "Esta demostración no pide su nombre, no guarda búsquedas ni usa analítica. Use Salida rápida o presione Escape dos veces.",
    browseEyebrow: "Empiece con lo que necesita",
    browseTitle: "Explore el apoyo",
    browseBody: "Elija una categoría para ver servicios. Puede cambiarla en cualquier momento.",
    viewCategory: "Ver recursos",
    directoryEyebrow: "Directorio comunitario",
    allResources: "Todos los recursos",
    results: "recursos encontrados",
    filters: "Filtrar recursos",
    filtersHelp: "Todas las opciones elegidas deben coincidir.",
    clearFilters: "Borrar filtros",
    noResults: "Ningún recurso coincide con estas opciones.",
    noResultsHelp: "Borre un filtro o use una búsqueda más amplia.",
    crisis: "Crisis inmediata",
    walkIn: "Sin cita",
    appointment: "Cita requerida",
    hotline247: "Línea 24/7",
    hotline: "Línea de crisis",
    mainPhone: "Teléfono principal",
    callNow: "Llamar ahora",
    hours: "Horario",
    location: "Ubicación",
    eligibility: "Quién puede usarlo",
    languages: "Idiomas",
    website: "Visitar sitio web",
    demoLabel: "Directorio de demostración",
    demoNotice:
      "Estas organizaciones, teléfonos y direcciones son ejemplos ficticios. Reemplace y verifique cada entrada antes del uso público.",
    justiceEyebrow: "Información judicial y de custodia",
    justiceTitle: "Servicios de cárcel y tribunales",
    justiceIntro:
      "Los servicios de cárcel y tribunales son partes esenciales del sistema de justicia penal. Las cárceles mantienen la custodia segura de personas arrestadas y acusadas de delitos. Los tribunales atienden casos penales y determinan sus resultados.",
    justiceGuide:
      "Use los servicios a continuación para encontrar fechas judiciales, información de custodia, alertas para víctimas y más.",
    justiceNote:
      "Aviso: Estos servicios abren sitios web gubernamentales externos. Get Help Sacramento no es responsable de su contenido.",
    justiceLink: "Abrir servicio",
    howTitle: "Ayuda sin barreras adicionales",
    howItems: [
      ["Elija una necesidad", "Empiece con una categoría o busque con sus propias palabras."],
      ["Compare opciones", "Revise horarios, requisitos, idiomas y cómo recibir atención."],
      ["Conéctese directamente", "Llame o visite el sitio web. No se necesita una cuenta."],
    ],
    footer: "Una demostración enfocada en privacidad para conectar a la comunidad con apoyo local.",
    escapeReady: "Presione Escape otra vez para salir del sitio.",
  },
} as const;

const filterDefinitions: Array<{ id: FilterId; label: keyof typeof copy.en }> = [
  { id: "immediateCrisis", label: "crisis" },
  { id: "walkIn", label: "walkIn" },
  { id: "appointmentRequired", label: "appointment" },
  { id: "is247", label: "hotline247" },
];

function phoneHref(number: string) {
  return `tel:${number.replace(/[^+\d]/g, "")}`;
}

export default function DirectoryApp({ resources }: { resources: Resource[] }) {
  const [language, setLanguage] = useState<Language>("en");
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | "all">("all");
  const [filters, setFilters] = useState<FilterId[]>([]);
  const [exitMessage, setExitMessage] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const lastEscape = useRef(0);
  const t = copy[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const now = Date.now();
      if (now - lastEscape.current <= DOUBLE_ESCAPE_WINDOW_MS) {
        event.preventDefault();
        quickExit();
        return;
      }
      lastEscape.current = now;
      setExitMessage(copy[language].escapeReady);
      window.setTimeout(() => setExitMessage(""), DOUBLE_ESCAPE_WINDOW_MS);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [language]);

  const filteredResources = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return resources.filter((resource) => {
      const categoryMatch = selectedCategory === "all" || resource.category === selectedCategory;
      const filtersMatch = filters.every((filter) => resource[filter]);
      const searchText = [
        resource.name,
        resource.description,
        resource.eligibility,
        resource.address,
        resource.hours,
        ...resource.languages,
      ]
        .join(" ")
        .toLocaleLowerCase();
      return categoryMatch && filtersMatch && (!normalized || searchText.includes(normalized));
    });
  }, [filters, query, resources, selectedCategory]);

  const selectedTitle =
    selectedCategory === "all"
      ? t.allResources
      : categories.find((category) => category.id === selectedCategory)?.title[language] ?? t.allResources;

  function scrollToResources() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("resources")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  function chooseCategory(category: CategoryId) {
    setSelectedCategory(category);
    window.requestAnimationFrame(scrollToResources);
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    scrollToResources();
  }

  return (
    <>
      <a className="skip-link" href="#resources">
        {t.skip}
      </a>
      <div className="privacy-bar">
        <span aria-hidden="true">●</span> {t.privacy}
      </div>
      <header className="site-header" id="top">
        <a className="brand" href="#top" aria-label={`${t.brand} home`}>
          <img
            className="brand-logo"
            src="/get-help-sacramento-logo.png"
            width="653"
            height="227"
            alt={t.brand}
          />
        </a>
        <nav aria-label="Primary navigation">
          <a href="#browse">{t.navBrowse}</a>
          <a href="#justice">{t.navJustice}</a>
          <a href="#how">{t.navAbout}</a>
        </nav>
        <div className="header-actions">
          <label className="language-control">
            <span>{t.language}</span>
            <select value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </label>
          <button className="exit-button header-exit" type="button" onClick={quickExit}>
            <span aria-hidden="true">↗</span> {t.quickExit}
          </button>
        </div>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-main">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1 id="hero-title">{t.title}</h1>
            <p className="hero-copy">{t.intro}</p>
            <form className="search-form" role="search" onSubmit={submitSearch}>
              <label htmlFor="resource-search">{t.searchLabel}</label>
              <div className="search-row">
                <span className="search-icon" aria-hidden="true">⌕</span>
                <input
                  ref={searchRef}
                  id="resource-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t.searchPlaceholder}
                />
                <button type="submit">{t.searchButton}</button>
              </div>
            </form>
          </div>
          <aside className="privacy-note" aria-labelledby="privacy-title">
            <span className="privacy-mark" aria-hidden="true">◌</span>
            <div>
              <h2 id="privacy-title">{t.privacyTitle}</h2>
              <p>{t.privacyBody}</p>
            </div>
          </aside>
        </section>

        <section className="browse-section" id="browse" aria-labelledby="browse-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">{t.browseEyebrow}</p>
              <h2 id="browse-title">{t.browseTitle}</h2>
            </div>
            <p>{t.browseBody}</p>
          </div>
          <div className="category-grid">
            {categories.map((category) => (
              <button
                className="category-card"
                type="button"
                key={category.id}
                onClick={() => chooseCategory(category.id)}
                aria-pressed={selectedCategory === category.id}
              >
                <strong>{category.title[language]}</strong>
                <span>{category.short[language]}</span>
                <span className="category-link">{t.viewCategory} <span aria-hidden="true">→</span></span>
              </button>
            ))}
          </div>
        </section>

        <section className="directory-section" id="resources" aria-labelledby="directory-title">
          <div className="directory-heading">
            <div>
              <p className="eyebrow">{t.directoryEyebrow}</p>
              <h2 id="directory-title">{selectedTitle}</h2>
              <p className="result-count" aria-live="polite">
                {filteredResources.length} {t.results}
              </p>
            </div>
            {selectedCategory !== "all" && (
              <button className="text-button" type="button" onClick={() => setSelectedCategory("all")}>
                {t.allResources} <span aria-hidden="true">×</span>
              </button>
            )}
          </div>

          <div className="directory-layout">
            <aside className="filters" aria-labelledby="filter-title">
              <div className="filter-title-row">
                <h3 id="filter-title">{t.filters}</h3>
                {(filters.length > 0 || query) && (
                  <button
                    type="button"
                    className="clear-button"
                    onClick={() => {
                      setFilters([]);
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                  >
                    {t.clearFilters}
                  </button>
                )}
              </div>
              <p>{t.filtersHelp}</p>
              <fieldset>
                <legend className="sr-only">{t.filters}</legend>
                {filterDefinitions.map((filter) => (
                  <label className="filter-option" key={filter.id}>
                    <input
                      type="checkbox"
                      checked={filters.includes(filter.id)}
                      onChange={(event) =>
                        setFilters((current) =>
                          event.target.checked
                            ? [...current, filter.id]
                            : current.filter((id) => id !== filter.id),
                        )
                      }
                    />
                    <span>{t[filter.label] as string}</span>
                  </label>
                ))}
              </fieldset>
            </aside>

            <div className="resource-list">
              {filteredResources.length === 0 ? (
                <div className="empty-state" role="status">
                  <span aria-hidden="true">⌕</span>
                  <h3>{t.noResults}</h3>
                  <p>{t.noResultsHelp}</p>
                  <button type="button" onClick={() => { setFilters([]); setQuery(""); }}>
                    {t.clearFilters}
                  </button>
                </div>
              ) : (
                filteredResources.map((resource) => (
                  <article className="resource-card" key={resource.id}>
                    <div className="resource-card-main">
                      <div className="resource-title-row">
                        <div>
                          <div className="badges">
                            {resource.immediateCrisis && <span>{t.crisis}</span>}
                            {resource.is247 && <span>{t.hotline247}</span>}
                            {resource.walkIn && <span>{t.walkIn}</span>}
                          </div>
                          <h3>{resource.name}</h3>
                        </div>
                        <a className="website-link" href={resource.website} target="_blank" rel="noreferrer">
                          {t.website} <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                      <p className="resource-description">{resource.description}</p>
                      <dl className="resource-details">
                        <div>
                          <dt><span aria-hidden="true">◷</span> {t.hours}</dt>
                          <dd>{resource.hours}</dd>
                        </div>
                        <div>
                          <dt><span aria-hidden="true">⌖</span> {t.location}</dt>
                          <dd>{resource.address}</dd>
                        </div>
                        <div>
                          <dt><span aria-hidden="true">○</span> {t.eligibility}</dt>
                          <dd>{resource.eligibility}</dd>
                        </div>
                      </dl>
                      <div className="languages" aria-label={t.languages}>
                        <strong>{t.languages}:</strong>
                        {resource.languages.map((item) => <span key={item}>{item}</span>)}
                      </div>
                    </div>
                    <div className="contact-panel">
                      <p>{t.hotline}</p>
                      <a className="hotline-number" href={phoneHref(resource.hotline)}>{resource.hotline}</a>
                      <a className="call-button" href={phoneHref(resource.hotline)}>
                        <span aria-hidden="true">☎</span> {t.callNow}
                      </a>
                      <p className="main-phone-label">{t.mainPhone}</p>
                      <a href={phoneHref(resource.phone)}>{resource.phone}</a>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="justice-section" id="justice" aria-labelledby="justice-title">
          <div className="justice-intro">
            <div>
              <p className="eyebrow">{t.justiceEyebrow}</p>
              <h2 id="justice-title">{t.justiceTitle}</h2>
            </div>
            <div className="justice-copy">
              <p>{t.justiceIntro}</p>
              <p>{t.justiceGuide}</p>
            </div>
          </div>
          <p className="external-note">
            <span aria-hidden="true">↗</span> {t.justiceNote}
          </p>
          <div className="justice-grid">
            {justiceServices.map((service) => (
              <a
                className="justice-card"
                href={service.href}
                target="_blank"
                rel="noreferrer"
                key={service.href}
              >
                <span className="justice-source">{service.source[language]}</span>
                <h3>{service.title[language]}</h3>
                <p>{service.description[language]}</p>
                <span className="justice-link">{t.justiceLink} <span aria-hidden="true">↗</span></span>
              </a>
            ))}
          </div>
        </section>

        <section className="how-section" id="how" aria-labelledby="how-title">
          <p className="eyebrow">01 — 03</p>
          <h2 id="how-title">{t.howTitle}</h2>
          <ol>
            {t.howItems.map(([title, body], index) => (
              <li key={title}>
                <span>0{index + 1}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>

        <aside className="demo-banner" aria-label={t.demoLabel}>
          <strong>{t.demoLabel}</strong>
          <p>{t.demoNotice}</p>
        </aside>
      </main>

      <footer>
        <a className="brand footer-brand" href="#top" aria-label={`${t.brand} home`}>
          <img
            className="brand-logo footer-logo"
            src="/get-help-sacramento-logo.png"
            width="653"
            height="227"
            alt={t.brand}
          />
        </a>
        <p>{t.footer}</p>
        <p>© 2026 Get Help Sacramento</p>
      </footer>

      <button className="exit-button floating-exit" type="button" onClick={quickExit}>
        <span aria-hidden="true">↗</span> {t.floatingExit}
      </button>
      <div className={`exit-toast ${exitMessage ? "is-visible" : ""}`} role="status" aria-live="assertive">
        {exitMessage}
      </div>
    </>
  );
}
