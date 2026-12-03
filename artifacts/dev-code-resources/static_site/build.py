from __future__ import annotations

import argparse
import html
import json
import re
import shutil
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
from urllib.parse import urlparse, urlsplit

from jinja2 import Environment, FileSystemLoader, select_autoescape
from markupsafe import Markup


PACKAGE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = PACKAGE_DIR.parent
DATA_FILE = PACKAGE_DIR / ".content-data.json"
TEMPLATE_DIR = PACKAGE_DIR / "templates"
STATIC_DIR = PACKAGE_DIR / "static"
DEFAULT_OUTPUT_DIR = PROJECT_DIR / "output"
GENERATED_MARKER = ".dev-code-resources-generated"
EXPECTED_LOCALES = ("en", "fr", "ar")
PAGE_ROUTES = (
    "",
    "/learn",
    "/search",
    "/paths",
    "/projects",
    "/docs",
    "/references",
    "/about",
    "/contact",
)
REQUIRED_LESSON_FIELDS = (
    "title",
    "objective",
    "intro",
    "explanation",
    "result",
    "exercise",
    "points",
)
REQUIRED_UI_KEYS = (
    "home",
    "learn",
    "paths",
    "projects",
    "docs",
    "references",
    "about",
    "contact",
    "search",
    "hero",
    "library",
)
INITIAL_CATEGORY_COUNTS = {
    "HTML": 25,
    "CSS": 25,
    "JavaScript": 30,
    "SVG": 10,
    "Web Fundamentals": 10,
}
DOC_GROUPS = {
    "en": ("Getting started", "Writing and previewing", "Debugging and moving work", "Working with assets", "Mobile and troubleshooting"),
    "fr": ("Commencer", "Écrire et prévisualiser", "Déboguer et partager", "Gérer les ressources", "Mobile et dépannage"),
    "ar": ("البدء", "الكتابة والمعاينة", "استكشاف الأخطاء ونقل العمل", "إدارة الموارد", "استخدام الهاتف وحل المشكلات"),
}
TOKEN_PATTERN = re.compile(
    r"(<!--[\s\S]*?-->|//[^\n]*|/\*[\s\S]*?\*/|"
    r"\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|"
    r"</?[A-Za-z][^>]*>|#[\da-fA-F]{3,8}\b|"
    r"\b(?:const|let|var|function|return|if|else|new|true|false|null|undefined|"
    r"async|await|export|default|class|extends|for|of|in|while|import|from|"
    r"throw|try|catch|display|grid|flex|color|padding|margin|width|height)\b|"
    r"\b\d+(?:\.\d+)?\b)"
)


class LocalLinkCollector(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.links: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        for name, value in attrs:
            if name in ("href", "src", "action") and value:
                self.links.append(value)


def validate_content(data: dict) -> list[str]:
    errors: list[str] = []
    locales = data.get("locales", [])
    if tuple(locales) != EXPECTED_LOCALES:
        errors.append(f"Supported locales must be {', '.join(EXPECTED_LOCALES)}.")

    lessons = data.get("lessons", [])
    slugs = [lesson.get("slug", "") for lesson in lessons]
    if len(slugs) != len(set(slugs)):
        errors.append("Lesson slugs must be unique.")
    valid_slugs = set(slugs)
    if len(lessons) < sum(INITIAL_CATEGORY_COUNTS.values()):
        errors.append(
            f"The first release requires at least {sum(INITIAL_CATEGORY_COUNTS.values())} lessons; found {len(lessons)}."
        )
    for category, minimum in INITIAL_CATEGORY_COUNTS.items():
        actual = sum(lesson.get("category") == category for lesson in lessons)
        if actual < minimum:
            errors.append(f"{category} requires at least {minimum} lessons; found {actual}.")
    category_ids = [category.get("id", "") for category in data.get("categories", [])]
    if len(category_ids) != len(set(category_ids)):
        errors.append("Lesson categories must have unique IDs.")

    for lesson in lessons:
        slug = lesson.get("slug", "")
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
            errors.append(f"Invalid lesson slug: {slug!r}.")
        for field in REQUIRED_LESSON_FIELDS:
            value = lesson.get(field)
            if not value:
                errors.append(f"{slug}: missing {field}.")
            elif isinstance(value, dict):
                for locale in EXPECTED_LOCALES:
                    if not value.get(locale):
                        errors.append(f"{slug}: missing {locale} translation for {field}.")
        for locale in EXPECTED_LOCALES:
            if not data.get("tags", {}).get(slug, {}).get(locale):
                errors.append(f"{slug}: missing {locale} tags.")
            if not lesson.get("categoryLabel", {}).get(locale):
                errors.append(f"{slug}: missing {locale} category label.")
            if not lesson.get("code"):
                errors.append(f"{slug}: missing code example.")
        if lesson.get("level") not in ("Beginner", "Intermediate", "Advanced"):
            errors.append(f"{slug}: invalid difficulty level {lesson.get('level')!r}.")
        if not lesson.get("refs"):
            errors.append(f"{slug}: missing an external learning reference.")
        if lesson.get("category") not in category_ids:
            errors.append(f"{slug}: unknown category {lesson.get('category')!r}.")
        for reference in lesson.get("refs", []):
            parsed = urlparse(reference.get("url", ""))
            if parsed.scheme != "https" or not parsed.netloc:
                errors.append(f"{slug}: invalid external reference URL.")

    paths = data.get("paths", [])
    path_ids = [path.get("id", "") for path in paths]
    if len(path_ids) != len(set(path_ids)):
        errors.append("Learning-path IDs must be unique.")
    for path in paths:
        for slug in path.get("slugs", []):
            if slug not in valid_slugs:
                errors.append(f"Path {path.get('id', '?')} references missing lesson {slug}.")
        for field in ("name", "desc"):
            value = path.get(field, {})
            for locale in EXPECTED_LOCALES:
                if not value.get(locale):
                    errors.append(f"Path {path.get('id', '?')}: missing {locale} {field}.")

    projects = data.get("projects", [])
    project_ids = [project.get("id", "") for project in projects]
    if len(project_ids) != len(set(project_ids)):
        errors.append("Project IDs must be unique.")
    for project in projects:
        for field in ("title", "time", "desc", "steps"):
            value = project.get(field, {})
            for locale in EXPECTED_LOCALES:
                if not value.get(locale):
                    errors.append(f"Project {project.get('id', '?')}: missing {locale} {field}.")

    for locale in EXPECTED_LOCALES:
        ui = data.get("ui", {}).get(locale, {})
        if not ui:
            errors.append(f"Missing interface translations for {locale}.")
        for key in REQUIRED_UI_KEYS:
            if not ui.get(key):
                errors.append(f"Missing {locale} interface label: {key}.")
        if len(data.get("labels", {}).get(locale, {}).get("helpTopics", [])) != 10:
            errors.append(f"Expected ten translated help topics for {locale}.")
        for category in data.get("categories", []):
            if not category.get("labels", {}).get(locale):
                errors.append(f"Missing {locale} category label for {category.get('id', '?')}.")

    return errors


def highlight_code(source: str) -> Markup:
    rendered: list[str] = []
    cursor = 0
    for match in TOKEN_PATTERN.finditer(source):
        if match.start() > cursor:
            rendered.append(html.escape(source[cursor : match.start()]))
        token = match.group(0)
        if token.startswith(("//", "/*", "<!--")):
            kind = "comment"
        elif token.startswith(('"', "'", "`")):
            kind = "string"
        elif token.startswith("<"):
            kind = "tag"
        elif token.startswith("#") or token[0].isdigit():
            kind = "value"
        else:
            kind = "keyword"
        rendered.append(f'<span class="syntax-{kind}">{html.escape(token)}</span>')
        cursor = match.end()
    if cursor < len(source):
        rendered.append(html.escape(source[cursor:]))
    return Markup("".join(rendered))


def normalize_base_path(value: str) -> str:
    path = "/" + value.strip("/") if value.strip("/") else "/"
    if ".." in PurePosixPath(path).parts:
        raise ValueError("Base path cannot contain '..'.")
    return path.rstrip("/") if path != "/" else ""


def locale_route(base_path: str, locale: str, route: str) -> str:
    locale_prefix = "" if locale == "en" else f"/{locale}"
    route_suffix = "" if not route or route == "/" else f"/{route.strip('/')}"
    return f"{base_path}{locale_prefix}{route_suffix}/"


def output_file(locale: str, route: str) -> PurePosixPath:
    locale_prefix = "" if locale == "en" else locale
    if route == "/404":
        parts = [part for part in (locale_prefix, "404.html") if part]
        return PurePosixPath(*parts)
    route_suffix = route.strip("/")
    parts = [part for part in (locale_prefix, route_suffix, "index.html") if part]
    return PurePosixPath(*parts)


def validate_site_url(value: str | None) -> str | None:
    if not value:
        return None
    parsed = urlparse(value)
    if parsed.scheme != "https" or not parsed.netloc or parsed.path not in ("", "/"):
        raise ValueError("--site-url must be an HTTPS origin; set repository paths with --base-path.")
    return value.rstrip("/")


def validate_generated_links(stage_dir: Path, base_prefix: str) -> list[str]:
    errors: list[str] = []
    for page in stage_dir.rglob("*.html"):
        collector = LocalLinkCollector()
        collector.feed(page.read_text(encoding="utf-8"))
        for value in collector.links:
            parsed = urlsplit(value)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            path = parsed.path
            if not path.startswith("/"):
                errors.append(f"{page.relative_to(stage_dir)} has a non-root local URL: {value}")
                continue
            if base_prefix:
                if path != base_prefix and not path.startswith(f"{base_prefix}/"):
                    errors.append(f"{page.relative_to(stage_dir)} has a URL outside --base-path: {value}")
                    continue
                path = path[len(base_prefix) :]
            target = stage_dir / path.lstrip("/")
            if path.endswith("/") or target.is_dir():
                target = target / "index.html"
            if not target.is_file():
                errors.append(f"{page.relative_to(stage_dir)} links to missing file {value}.")
    for required in ("search-index.json", "robots.txt", ".nojekyll", "assets/site.css", "assets/site.js"):
        if not (stage_dir / required).is_file():
            errors.append(f"Missing generated file: {required}.")
    return errors


def build_site(
    *,
    output_dir: Path = DEFAULT_OUTPUT_DIR,
    base_path: str = "/",
    site_url: str | None = None,
) -> int:
    if not DATA_FILE.exists():
        raise FileNotFoundError(
            "Content snapshot is missing. Run the export:static-content script first."
        )
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    errors = validate_content(data)
    if errors:
        raise ValueError("Content validation failed:\n- " + "\n- ".join(errors))

    base_prefix = normalize_base_path(base_path)
    canonical_origin = validate_site_url(site_url)
    output_dir = output_dir.resolve()
    output_dir.parent.mkdir(parents=True, exist_ok=True)
    if output_dir.exists() and any(output_dir.iterdir()):
        if not (output_dir / GENERATED_MARKER).is_file():
            raise FileExistsError(
                f"Refusing to replace non-generated output at {output_dir}."
            )

    env = Environment(
        loader=FileSystemLoader(TEMPLATE_DIR),
        autoescape=select_autoescape(("html", "xml")),
        trim_blocks=True,
        lstrip_blocks=True,
    )
    env.filters["highlight"] = highlight_code

    lessons = data["lessons"]
    lessons_by_slug = {lesson["slug"]: lesson for lesson in lessons}
    localized_paths = [
        {
            **path,
            "lessons": [
                lessons_by_slug[slug]
                for slug in path["slugs"]
                if slug in lessons_by_slug
            ],
        }
        for path in data["paths"]
    ]
    project_lessons = {
        project["id"]: [
            lesson
            for lesson in lessons
            if lesson["category"] in project["category"].split(" · ")
        ][:3]
        for project in data["projects"]
    }
    references_by_url = {}
    for lesson in lessons:
        for reference in lesson.get("refs", []):
            references_by_url.setdefault(reference["url"], reference)
    references = list(references_by_url.values())

    with tempfile.TemporaryDirectory(
        prefix=f".{output_dir.name}-build-", dir=output_dir.parent
    ) as temp_dir:
        stage_dir = Path(temp_dir)
        (stage_dir / "assets").mkdir(parents=True)
        shutil.copy2(STATIC_DIR / "site.css", stage_dir / "assets" / "site.css")
        shutil.copy2(STATIC_DIR / "site.js", stage_dir / "assets" / "site.js")
        shutil.copy2(PROJECT_DIR / "shared" / "motion.css", stage_dir / "assets" / "motion.css")
        favicon = PROJECT_DIR / "public" / "favicon.svg"
        if favicon.exists():
            shutil.copy2(favicon, stage_dir / "favicon.svg")
        (stage_dir / ".nojekyll").write_text("", encoding="utf-8")

        def asset_url(asset: str) -> str:
            return f"{base_prefix}/{asset.lstrip('/')}"

        def route_url(locale: str, route: str) -> str:
            return locale_route(base_prefix, locale, route)

        page_entries: list[tuple[str, str]] = []

        def render_page(
            locale: str,
            route: str,
            template_name: str,
            title: str,
            description: str,
            **page_context: object,
        ) -> None:
            context = {
                "data": data,
                "locale": locale,
                "text": data["ui"][locale],
                "labels": data["labels"][locale],
                "categories": data["categories"],
                "lessons": lessons,
                "lessons_by_slug": lessons_by_slug,
                "featured_lessons": [
                    lessons_by_slug[slug]
                    for slug in ("html-document", "css-selectors", "js-variables", "svg-viewbox")
                    if slug in lessons_by_slug
                ],
                "paths": localized_paths,
                "project_lessons": project_lessons,
                "all_tags": sorted(
                    {
                        tag
                        for lesson in lessons
                        for tag in data["tags"][lesson["slug"]][locale]
                    },
                    key=str.casefold,
                ),
                "references": references,
                "doc_groups": DOC_GROUPS[locale],
                "title": title,
                "description": description,
                "current_route": route,
                "base_path": base_prefix,
                "asset_url": asset_url,
                "route_url": route_url,
                "canonical_url": (
                    f"{canonical_origin}{route_url(locale, route)}"
                    if canonical_origin and not page_context.get("output_404")
                    else None
                ),
                "language_urls": {
                    language: route_url(language, route)
                    for language in EXPECTED_LOCALES
                },
                "site_url": canonical_origin,
                **page_context,
            }
            page = env.get_template(template_name).render(**context)
            target = stage_dir / output_file(locale, route)
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(page, encoding="utf-8")
            if route not in ("/404",):
                page_entries.append((locale, route))

        for locale in EXPECTED_LOCALES:
            text = data["ui"][locale]
            path_data = data["paths"][0]
            project_data = data["projects"][0]
            localized_routes = [
                ("", "home.html", text["home"], text["heroSub"], {}),
                ("/learn", "learn.html", text["library"], text["libraryText"], {}),
                ("/search", "search.html", text["searchHint"], text["searchHint"], {}),
                (
                    "/paths",
                    "paths.html",
                    text["pathsTitle"],
                    path_data["desc"][locale],
                    {},
                ),
                (
                    "/projects",
                    "projects.html",
                    text["projectsTitle"],
                    project_data["desc"][locale],
                    {},
                ),
                ("/docs", "docs.html", text["docsTitle"], text["docsCopy"], {}),
                (
                    "/references",
                    "references.html",
                    text["referencesTitle"],
                    text["referencesCopy"],
                    {},
                ),
                ("/about", "about.html", text["aboutTitle"], text["aboutCopy"], {}),
                ("/contact", "contact.html", text["contactTitle"], text["contactCopy"], {}),
            ]
            for route, template_name, title, description, context in localized_routes:
                render_page(
                    locale,
                    route,
                    template_name,
                    title,
                    description,
                    **context,
                )
            for index, lesson in enumerate(lessons):
                render_page(
                    locale,
                    f"/lesson/{lesson['slug']}",
                    "lesson.html",
                    lesson["title"][locale],
                    lesson["objective"][locale],
                    lesson=lesson,
                    previous=lessons[index - 1] if index > 0 else None,
                    next=lessons[index + 1] if index + 1 < len(lessons) else None,
                    related=[
                        other
                        for other in lessons
                        if other["slug"] != lesson["slug"]
                        and other["category"] == lesson["category"]
                    ][:2],
                )
            render_page(
                locale,
                "/404",
                "404.html",
                "404",
                text["notFoundCopy"],
                output_404=True,
            )

        search_index = {
            locale: [
                {
                    "slug": lesson["slug"],
                    "title": lesson["title"][locale],
                    "objective": lesson["objective"][locale],
                    "category": lesson["category"],
                    "categoryLabel": next(
                        category["labels"][locale]
                        for category in data["categories"]
                        if category["id"] == lesson["category"]
                    ),
                    "level": lesson["level"],
                    "tags": data["tags"][lesson["slug"]][locale],
                    "url": route_url(locale, f"/lesson/{lesson['slug']}"),
                }
                for lesson in lessons
            ]
            for locale in EXPECTED_LOCALES
        }
        (stage_dir / "search-index.json").write_text(
            json.dumps(search_index, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        (stage_dir / "robots.txt").write_text(
            "User-agent: *\nAllow: /\n"
            + (
                f"Sitemap: {canonical_origin}{base_prefix}/sitemap.xml\n"
                if canonical_origin
                else ""
            ),
            encoding="utf-8",
        )

        if canonical_origin:
            sitemap_urls = [
                f"{canonical_origin}{route_url(locale, route)}"
                for locale, route in page_entries
            ]
            sitemap = [
                '<?xml version="1.0" encoding="UTF-8"?>',
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            ]
            sitemap.extend(
                f"  <url><loc>{html.escape(url)}</loc></url>" for url in sitemap_urls
            )
            sitemap.append("</urlset>")
            (stage_dir / "sitemap.xml").write_text(
                "\n".join(sitemap) + "\n", encoding="utf-8"
            )

        link_errors = validate_generated_links(stage_dir, base_prefix)
        if link_errors:
            raise ValueError("Generated-site validation failed:\n- " + "\n- ".join(link_errors))

        (stage_dir / GENERATED_MARKER).write_text(
            "Generated by Dev Code Resources static_site.build\n",
            encoding="utf-8",
        )
        if output_dir.exists():
            shutil.rmtree(output_dir)
        shutil.move(str(stage_dir), str(output_dir))

    if not canonical_origin:
        print("Built without sitemap.xml. Add --site-url when the public domain is known.")
    print(
        f"Built {len(page_entries)} localized pages and search indexes in {output_dir}."
    )
    return len(page_entries)


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate the Dev Code Resources static site with Python and Jinja."
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help="Output directory (default: artifacts/dev-code-resources/output).",
    )
    parser.add_argument(
        "--base-path",
        default="/",
        help="Public path prefix, such as /repository/ for GitHub project pages.",
    )
    parser.add_argument(
        "--site-url",
        default=None,
        help="Public HTTPS origin; enables canonical URLs and sitemap.xml.",
    )
    arguments = list(sys.argv[1:] if argv is None else argv)
    if arguments[:1] == ["--"]:
        arguments = arguments[1:]
    return parser.parse_args(arguments)


def main() -> None:
    args = parse_args()
    build_site(output_dir=args.output, base_path=args.base_path, site_url=args.site_url)


if __name__ == "__main__":
    main()
