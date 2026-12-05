import { lessons, type Locale } from './content';

export const labels = {
  en: {
    primaryNav: 'Primary navigation', footerTagline: 'A practical companion for the web.',
    codeExample: 'CODE EXAMPLE', liveExample: 'CODE EXAMPLE', previewReady: 'Example snippet', routeIdeas: 'A route through the ideas',
    learnBuildRepeat: 'Learn · build · repeat', originalExample: 'Original example',
    conceptSketch: 'Concept sketch, not runnable source code.', onThisPage: 'On this page',
    externalDocs: 'External documentation', aboutBrand: 'About dev/code', buildBrief: 'Build brief',
    publishedLessons: 'published lessons', supportedLanguages: 'supported languages', accountNote: 'No account required',
    notFoundCode: '404 / NOT FOUND', projectFlow: 'Concept → code → preview',
    briefPrefix: 'Build brief', elementsCount: '3 elements',
    aboutDetail: (count: number) => `The library is built to grow carefully: ${count} published lessons, each with an objective, original example, exercise, and links to primary documentation. New topics can be added without changing the page architecture.`,
    tagFilter: 'Filter by tag', allTags: 'All tags', noTags: 'No tags match these filters.',
    helpLead: 'A quick field guide to the tools and workflow behind your learning workspace.',
    helpTopics: [
      ['Create a project', 'Start with a small goal. Choose a starter or an empty project when available, then name it so the purpose is easy to recognize.'],
      ['Files and folders', 'Use the file tree to find your work. Create folders for related assets, keep names descriptive, and open a file to edit it.'],
      ['Edit and save', 'Select a file, make a focused change, and save it. Keep a working version before experimenting with a larger change.'],
      ['Preview your project', 'Open the preview to see the page as it runs. Refresh after saving and compare the result with the code you expect to be active.'],
      ['Use the console', 'Read browser or workspace console messages to find errors. Start with the earliest useful message, since later errors may be consequences.'],
      ['Import and export', 'Use the available project file controls to bring in or save a copy of your work. Check that linked assets and folders are included when moving a project.'],
      ['File types', 'HTML describes structure, CSS controls presentation, JavaScript adds behavior, and SVG stores scalable vector artwork. Images and text files can support a project too.'],
      ['Project settings', 'Review available editor and preview options before changing a project. Keep a note of settings that affect how the workspace behaves.'],
      ['Use Dev Code on mobile', 'Check the preview at a narrow viewport. Keep controls easy to tap, text readable, and the file-editing flow clear on a small screen.'],
      ['Troubleshooting', 'If the preview looks stale, save and refresh it. If it fails, check file paths, spelling, console messages, and whether the expected entry file exists.']
    ],
    templates: {
      eyebrow: 'START FROM A WORKING EXAMPLE',
      title: 'Ready-made templates',
      intro: 'Small, complete projects you can open, read, and learn from.',
      searchLabel: 'Search templates',
      searchPlaceholder: 'Search templates…',
      difficultyLabel: 'Difficulty',
      allDifficulties: 'All levels',
      tagLabel: 'Topic',
      allTags: 'All topics',
      resultOne: '1 template',
      resultMany: '{n} templates',
      emptyTitle: 'No templates match your filters',
      emptyBody: 'Try a different search or clear the filters.',
      clear: 'Clear filters',
      preview: 'Preview',
      viewSource: 'View source',
      close: 'Close',
      previewTab: 'Preview',
      codeTab: 'Code',
      copy: 'Copy',
      copied: 'Copied',
      fileCountOne: '1 file',
      fileCountMany: '{n} files'
    }
  },
  fr: {
    primaryNav: 'Navigation principale', footerTagline: 'Un compagnon pratique pour le Web.',
    codeExample: 'EXTRAIT DE CODE', liveExample: 'EXTRAIT DE CODE', previewReady: 'Extrait HTML', routeIdeas: 'Un parcours entre les idées',
    learnBuildRepeat: 'Apprendre · construire · recommencer', originalExample: 'Exemple original',
    conceptSketch: 'Schéma de concept, pas du code exécutable.', onThisPage: 'Sur cette page',
    externalDocs: 'Documentation externe', aboutBrand: 'À propos de dev/code', buildBrief: 'Brief de projet',
    publishedLessons: 'leçons publiées', supportedLanguages: 'langues disponibles', accountNote: 'Aucun compte requis',
    notFoundCode: '404 / PAGE INTROUVABLE', projectFlow: 'Concept → code → aperçu',
    briefPrefix: 'Brief de projet', elementsCount: '3 éléments',
    aboutDetail: (count: number) => `La bibliothèque évolue avec soin : ${count} leçons publiées, chacune avec un objectif, un exemple original, un exercice et des liens vers la documentation de référence. De nouveaux sujets peuvent être ajoutés sans changer l’architecture.`,
    tagFilter: 'Filtrer par étiquette', allTags: 'Toutes les étiquettes', noTags: 'Aucune étiquette ne correspond aux filtres.',
    helpLead: 'Un guide rapide des outils et du flux de travail de votre espace d’apprentissage.',
    helpTopics: [
      ['Créer un projet', 'Commencez par un objectif simple. Choisissez un modèle de départ ou un projet vide si disponible, puis donnez-lui un nom explicite.'],
      ['Fichiers et dossiers', 'Utilisez l’arborescence pour retrouver votre travail. Regroupez les ressources liées dans des dossiers et choisissez des noms explicites.'],
      ['Modifier et enregistrer', 'Ouvrez un fichier, effectuez une modification ciblée et enregistrez-la. Gardez une version fonctionnelle avant une expérimentation importante.'],
      ['Prévisualiser un projet', 'Ouvrez l’aperçu pour voir la page en fonctionnement. Actualisez après l’enregistrement et comparez le résultat au code attendu.'],
      ['Utiliser la console', 'Lisez les messages de la console du navigateur ou de l’espace de travail. Commencez par la première erreur utile, souvent à l’origine des suivantes.'],
      ['Importer et exporter', 'Utilisez les commandes de fichiers du projet pour importer ou enregistrer une copie. Vérifiez que les dossiers et ressources liés sont inclus.'],
      ['Types de fichiers', 'HTML décrit la structure, CSS la présentation, JavaScript le comportement et SVG les illustrations vectorielles adaptables. Les images et fichiers texte complètent un projet.'],
      ['Réglages du projet', 'Consultez les options de l’éditeur et de l’aperçu avant de modifier un projet. Notez les réglages qui changent le comportement de l’espace de travail.'],
      ['Utiliser Dev Code sur mobile', 'Vérifiez l’aperçu sur un écran étroit. Gardez les commandes faciles à toucher, le texte lisible et l’édition claire.'],
      ['Dépannage', 'Si l’aperçu semble ancien, enregistrez puis actualisez-le. En cas d’échec, vérifiez les chemins, l’orthographe, les messages de console et le fichier d’entrée.']
    ],
    templates: {
      eyebrow: 'PARTIR D’UN EXEMPLE FONCTIONNEL',
      title: 'Modèles prêts à l’emploi',
      intro: 'De petits projets complets à ouvrir, lire et étudier.',
      searchLabel: 'Rechercher des modèles',
      searchPlaceholder: 'Rechercher des modèles…',
      difficultyLabel: 'Niveau',
      allDifficulties: 'Tous les niveaux',
      tagLabel: 'Sujet',
      allTags: 'Tous les sujets',
      resultOne: '1 modèle',
      resultMany: '{n} modèles',
      emptyTitle: 'Aucun modèle ne correspond aux filtres',
      emptyBody: 'Essayez une autre recherche ou effacez les filtres.',
      clear: 'Effacer les filtres',
      preview: 'Aperçu',
      viewSource: 'Voir le code',
      close: 'Fermer',
      previewTab: 'Aperçu',
      codeTab: 'Code',
      copy: 'Copier',
      copied: 'Copié',
      fileCountOne: '1 fichier',
      fileCountMany: '{n} fichiers'
    }
  },
  ar: {
    primaryNav: 'التنقل الرئيسي', footerTagline: 'رفيق عملي لتعلم الويب.',
    codeExample: 'مثال برمجي', liveExample: 'مثال برمجي', previewReady: 'مثال HTML', routeIdeas: 'مسار بين الأفكار',
    learnBuildRepeat: 'تعلّم · ابنِ · كرر', originalExample: 'مثال أصلي',
    conceptSketch: 'مخطط توضيحي، وليس كوداً قابلاً للتشغيل.', onThisPage: 'في هذه الصفحة',
    externalDocs: 'وثائق خارجية', aboutBrand: 'عن dev/code', buildBrief: 'موجز المشروع',
    publishedLessons: 'درساً منشوراً', supportedLanguages: 'لغات متاحة', accountNote: 'لا حاجة إلى حساب',
    notFoundCode: '404 / الصفحة غير موجودة', projectFlow: 'الفكرة ← الكود ← المعاينة',
    briefPrefix: 'موجز المشروع', elementsCount: '٣ عناصر',
    aboutDetail: (count: number) => `تتوسع المكتبة بعناية وتضم ${count} درساً منشوراً، ولكل منها هدف ومثال أصلي وتمرين وروابط إلى الوثائق الأساسية. يمكن إضافة موضوعات جديدة دون تغيير بنية الصفحات.`,
    tagFilter: 'التصفية حسب الوسم', allTags: 'كل الوسوم', noTags: 'لا توجد وسوم تطابق هذه المرشحات.',
    helpLead: 'دليل سريع للأدوات وخطوات العمل في مساحة التعلم.',
    helpTopics: [
      ['إنشاء مشروع', 'ابدأ بهدف صغير. اختر قالباً جاهزاً أو مشروعاً فارغاً إن كان متاحاً، ثم سمّه باسم يوضح الغرض منه.'],
      ['الملفات والمجلدات', 'استخدم شجرة الملفات للعثور على عملك. اجمع الموارد المرتبطة في مجلدات واختر أسماء واضحة.'],
      ['التعديل والحفظ', 'افتح ملفاً وأجرِ تغييراً محدداً ثم احفظه. احتفظ بنسخة تعمل قبل تجربة تغيير كبير.'],
      ['معاينة المشروع', 'افتح المعاينة لرؤية الصفحة أثناء التشغيل. حدّثها بعد الحفظ وقارن النتيجة بالكود الذي تتوقع تشغيله.'],
      ['استخدام وحدة التحكم', 'اقرأ رسائل وحدة تحكم المتصفح أو مساحة العمل. ابدأ بأول خطأ مفيد، لأن الأخطاء اللاحقة قد تنتج عنه.'],
      ['الاستيراد والتصدير', 'استخدم أدوات ملفات المشروع المتاحة لاستيراد العمل أو حفظ نسخة منه. تحقق من تضمين المجلدات والموارد المرتبطة عند النقل.'],
      ['أنواع الملفات', 'يصف HTML البنية، ويتحكم CSS بالمظهر، ويضيف JavaScript السلوك، ويحفظ SVG الرسومات المتجهة القابلة للتحجيم. وقد تدعم الصور والملفات النصية المشروع.'],
      ['إعدادات المشروع', 'راجع خيارات المحرر والمعاينة قبل تغيير المشروع. دوّن الإعدادات التي تؤثر في سلوك مساحة العمل.'],
      ['استخدام Dev Code على الهاتف', 'افحص المعاينة على شاشة ضيقة. اجعل الأزرار سهلة اللمس والنص مقروءاً وتحرير الملفات واضحاً.'],
      ['استكشاف الأخطاء', 'إذا بدت المعاينة قديمة، احفظ ثم حدّثها. عند التعطل افحص المسارات والإملاء ورسائل وحدة التحكم ووجود ملف البداية المتوقع.']
    ],
    templates: {
      eyebrow: 'ابدأ من مثال يعمل',
      title: 'قوالب جاهزة',
      intro: 'مشاريع صغيرة ومكتملة يمكنك فتحها وقراءتها والتعلم منها.',
      searchLabel: 'ابحث في القوالب',
      searchPlaceholder: 'ابحث في القوالب…',
      difficultyLabel: 'المستوى',
      allDifficulties: 'كل المستويات',
      tagLabel: 'الموضوع',
      allTags: 'كل الموضوعات',
      resultOne: 'قالب واحد',
      resultMany: '{n} قوالب',
      emptyTitle: 'لا توجد قوالب تطابق المرشحات',
      emptyBody: 'جرّب بحثاً آخر أو امسح المرشحات.',
      clear: 'مسح المرشحات',
      preview: 'معاينة',
      viewSource: 'عرض الكود',
      close: 'إغلاق',
      previewTab: 'معاينة',
      codeTab: 'الكود',
      copy: 'نسخ',
      copied: 'تم النسخ',
      fileCountOne: 'ملف واحد',
      fileCountMany: '{n} ملفات'
    }
  }
} as const;

export function categoryLabel(category: string, locale: Locale): string {
  if (category !== 'Web Fundamentals') return category;
  return locale === 'fr' ? 'Fondamentaux du Web' : locale === 'ar' ? 'أساسيات الويب' : category;
}

const tags: Record<string, Record<Locale, string[]>> = {
  'html-document': { en:['document structure','metadata'], fr:['structure du document','métadonnées'], ar:['بنية المستند','بيانات وصفية'] },
  'semantic-landmarks': { en:['semantics','accessibility'], fr:['sémantique','accessibilité'], ar:['الدلالات','الإتاحة'] },
  'accessible-links': { en:['accessibility','links'], fr:['accessibilité','liens'], ar:['الإتاحة','الروابط'] },
  'forms-labels': { en:['forms','accessibility'], fr:['formulaires','accessibilité'], ar:['النماذج','الإتاحة'] },
  'css-selectors': { en:['selectors','styling'], fr:['sélecteurs','styles'], ar:['المحددات','التنسيق'] },
  'box-model': { en:['layout','spacing'], fr:['mise en page','espacement'], ar:['التخطيط','المسافات'] },
  'flexbox-alignment': { en:['layout','flexbox'], fr:['mise en page','flexbox'], ar:['التخطيط','flexbox'] },
  'responsive-layout': { en:['responsive','grid'], fr:['responsive','grille'], ar:['متجاوب','الشبكات'] },
  'js-variables': { en:['variables','syntax'], fr:['variables','syntaxe'], ar:['المتغيرات','الصياغة'] },
  'js-functions': { en:['functions','reusability'], fr:['fonctions','réutilisation'], ar:['الدوال','إعادة الاستخدام'] },
  'js-array-map': { en:['arrays','data transformation'], fr:['tableaux','transformation'], ar:['المصفوفات','تحويل البيانات'] },
  'js-dom-events': { en:['events','DOM'], fr:['événements','DOM'], ar:['الأحداث','DOM'] },
  'svg-viewbox': { en:['SVG','vector graphics'], fr:['SVG','graphisme vectoriel'], ar:['SVG','رسومات متجهة'] },
  'svg-path-basics': { en:['SVG','paths'], fr:['SVG','tracés'], ar:['SVG','المسارات'] },
  'web-http-request': { en:['HTTP','browser'], fr:['HTTP','navigateur'], ar:['HTTP','المتصفح'] },
  'web-accessibility-start': { en:['accessibility','keyboard'], fr:['accessibilité','clavier'], ar:['الإتاحة','لوحة المفاتيح'] }
};

export function lessonTags(slug: string, locale: Locale): string[] {
  const supplied = tags[slug]?.[locale];
  if (supplied) return supplied;
  const lesson = lessons.find((item) => item.slug === slug);
  if (!lesson) return [];
  const terms = lesson.title[locale]
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .slice(0, 2)
    .join(' ');
  return [categoryLabel(lesson.category, locale), terms].filter(Boolean);
}

export function tokenizeCode(source: string): { text: string; kind: string }[] {
  const pattern = /(<!--[\s\S]*?-->|\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][^>]*>|#[\da-fA-F]{3,8}\b|\b(?:const|let|var|function|return|if|else|new|true|false|null|undefined|async|await|export|default|class|extends|for|of|in|while|import|from|throw|try|catch)\b|\b\d+(?:\.\d+)?\b)/g;
  const out: { text: string; kind: string }[] = [];
  let cursor = 0;
  for (const match of source.matchAll(pattern)) {
    const token = match[0];
    const start = match.index ?? cursor;
    if (start > cursor) out.push({ text: source.slice(cursor, start), kind: 'plain' });
    let kind = 'keyword';
    if (token.startsWith('//') || token.startsWith('/*') || token.startsWith('<!--')) kind = 'comment';
    else if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) kind = 'string';
    else if (token.startsWith('<')) kind = 'tag';
    else if (token.startsWith('#') || /^\d/.test(token)) kind = 'value';
    out.push({ text: token, kind });
    cursor = start + token.length;
  }
  if (cursor < source.length) out.push({ text: source.slice(cursor), kind: 'plain' });
  return out;
}
