import type { Lesson, Locale } from './content';

type Triad = readonly [string, string, string];
type Category = Lesson['category'];
type Seed = {
  slug: string;
  category: Category;
  level: Lesson['level'];
  minutes: number;
  title: Triad;
  objective: Triad;
  explanation: Triad;
  code: string;
  result: Triad;
  exercise: Triad;
};

const localized = (values: Triad): Record<Locale, string> => ({
  en: values[0],
  fr: values[1],
  ar: values[2],
});
const localizedPoints = (
  en: string[],
  fr: string[],
  ar: string[],
): Record<Locale, string[]> => ({ en, fr, ar });

const categoryPoints: Record<Category, Record<Locale, string[]>> = {
  HTML: localizedPoints(
    ['Choose the element that matches the content.', 'Keep labels and relationships explicit.', 'Check the result with keyboard and browser tools.'],
    ['Choisissez l’élément adapté au contenu.', 'Rendez les libellés et relations explicites.', 'Vérifiez le résultat au clavier et dans le navigateur.'],
    ['اختر العنصر المناسب للمحتوى.', 'اجعل التسميات والعلاقات واضحة.', 'تحقق من النتيجة بلوحة المفاتيح وأدوات المتصفح.'],
  ),
  CSS: localizedPoints(
    ['Keep the rule focused on one visual job.', 'Prefer responsive and logical properties.', 'Check the result at narrow and wide widths.'],
    ['Concentrez la règle sur un seul rôle visuel.', 'Préférez les propriétés responsives et logiques.', 'Vérifiez le résultat aux différentes largeurs.'],
    ['اجعل القاعدة مسؤولة عن مهمة مرئية واحدة.', 'فضّل الخصائص المتجاوبة والمنطقية.', 'تحقق من النتيجة على عروض مختلفة.'],
  ),
  JavaScript: localizedPoints(
    ['Name values and actions clearly.', 'Prefer predictable state changes.', 'Test empty, repeated, and boundary cases.'],
    ['Nommez clairement les valeurs et les actions.', 'Préférez des changements d’état prévisibles.', 'Testez les cas vides, répétés et limites.'],
    ['استخدم أسماء واضحة للقيم والإجراءات.', 'فضّل تغييرات الحالة المتوقعة.', 'اختبر الحالات الفارغة والمتكررة والحدية.'],
  ),
  SVG: localizedPoints(
    ['Keep coordinates inside the viewBox.', 'Give meaningful artwork an accessible name.', 'Use CSS for sizing and theme-aware colors.'],
    ['Gardez les coordonnées dans le viewBox.', 'Nommez les dessins porteurs de sens.', 'Utilisez CSS pour la taille et les couleurs adaptables.'],
    ['أبقِ الإحداثيات داخل viewBox.', 'امنح الرسومات المهمة اسماً متاحاً.', 'استخدم CSS للحجم والألوان المتكيفة.'],
  ),
  'Web Fundamentals': localizedPoints(
    ['Trace one browser step at a time.', 'Use standards and browser tools as evidence.', 'Keep privacy and failure states in view.'],
    ['Suivez chaque étape du navigateur.', 'Appuyez-vous sur les standards et les outils.', 'Tenez compte de la confidentialité et des erreurs.'],
    ['تتبّع خطوات المتصفح واحدةً تلو الأخرى.', 'استند إلى المعايير وأدوات المتصفح.', 'راعِ الخصوصية وحالات الفشل.'],
  ),
};

const categoryIntros: Record<Category, Record<Locale, string>> = {
  HTML: {
    en: 'HTML gives this pattern meaning. Try it in a small document and inspect the resulting structure.',
    fr: 'HTML donne du sens à ce modèle. Essayez-le dans un petit document et observez sa structure.',
    ar: 'تمنح HTML هذا النمط معناه. جرّبه في مستند صغير وافحص البنية الناتجة.',
  },
  CSS: {
    en: 'CSS turns this rule into a visible change. Inspect the cascade, then test another value.',
    fr: 'CSS transforme cette règle en changement visible. Observez la cascade, puis testez une autre valeur.',
    ar: 'تحوّل CSS هذه القاعدة إلى تغيير مرئي. افحص التتالي ثم جرّب قيمة أخرى.',
  },
  JavaScript: {
    en: 'JavaScript connects this behavior to data or user input. Read the example from top to bottom.',
    fr: 'JavaScript relie ce comportement aux données ou aux actions. Lisez l’exemple de haut en bas.',
    ar: 'تربط JavaScript هذا السلوك بالبيانات أو إدخال المستخدم. اقرأ المثال من الأعلى إلى الأسفل.',
  },
  SVG: {
    en: 'SVG describes this drawing with scalable coordinates. Change one value and compare the result.',
    fr: 'SVG décrit ce dessin avec des coordonnées adaptables. Modifiez une valeur et comparez le résultat.',
    ar: 'يصف SVG هذا الرسم بإحداثيات قابلة للتحجيم. غيّر قيمة واحدة وقارن النتيجة.',
  },
  'Web Fundamentals': {
    en: 'This browser concept affects how a page loads or behaves. Use the example to trace one step.',
    fr: 'Ce concept du navigateur influence le chargement ou le comportement d’une page. Suivez une étape.',
    ar: 'يؤثر هذا المفهوم في تحميل الصفحة أو سلوكها. استخدم المثال لتتبّع خطوة واحدة.',
  },
};

const referenceByCategory: Record<Category, { label: string; url: string }> = {
  HTML: { label: 'MDN: HTML reference', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  CSS: { label: 'MDN: CSS reference', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  JavaScript: { label: 'MDN: JavaScript guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
  SVG: { label: 'MDN: SVG tutorial', url: 'https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial' },
  'Web Fundamentals': { label: 'MDN: Web development', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development' },
};

const makeLesson = (seed: Seed): Lesson => ({
  slug: seed.slug,
  category: seed.category,
  level: seed.level,
  minutes: seed.minutes,
  title: localized(seed.title),
  objective: localized(seed.objective),
  intro: categoryIntros[seed.category],
  explanation: localized(seed.explanation),
  code: seed.code,
  result: localized(seed.result),
  exercise: localized(seed.exercise),
  points: categoryPoints[seed.category],
  refs: [referenceByCategory[seed.category]],
});

const seeds: Seed[] = [
  {
    slug: 'html-heading-hierarchy', category: 'HTML', level: 'Beginner', minutes: 5,
    title: ['Keep headings in a useful order', 'Garder les titres dans un ordre utile', 'رتّب العناوين ترتيباً مفيداً'],
    objective: ['Use headings to describe the outline of a page.', 'Utiliser les titres pour décrire le plan d’une page.', 'استخدم العناوين لوصف مخطط الصفحة.'],
    explanation: ['Headings communicate a document outline. Start with the page title, then use levels that reflect nested sections rather than choosing a size by appearance.', 'Les titres décrivent le plan du document. Commencez par le titre de page, puis choisissez les niveaux selon les sections imbriquées, pas leur apparence.', 'توضح العناوين مخطط المستند. ابدأ بعنوان الصفحة ثم اختر المستويات وفق الأقسام المتداخلة لا وفق الحجم المرئي.'],
    code: `<h1>Garden journal</h1>
<section>
  <h2>April notes</h2>
  <h3>What bloomed</h3>
</section>`,
    result: ['Assistive technology can move through a clear page outline.', 'Les technologies d’assistance parcourent un plan de page clair.', 'يمكن للتقنيات المساعدة استعراض مخطط واضح للصفحة.'],
    exercise: ['Add a second h2 section and a nested h3 without skipping levels.', 'Ajoutez une seconde section h2 et un h3 imbriqué sans sauter de niveau.', 'أضف قسماً ثانياً بعنوان h2 وعنوان h3 متداخلاً دون تجاوز مستوى.'],
  },
  {
    slug: 'html-lists', category: 'HTML', level: 'Beginner', minutes: 4,
    title: ['Choose the right kind of list', 'Choisir le bon type de liste', 'اختر نوع القائمة المناسب'],
    objective: ['Mark ordered steps and unordered collections with the right elements.', 'Marquer les étapes ordonnées et les collections avec les bons éléments.', 'ميّز الخطوات المرتبة والمجموعات باستخدام العناصر المناسبة.'],
    explanation: ['Use ol when order matters, such as a recipe. Use ul when items are a set. Each list item belongs in li, which gives the browser a useful structure.', 'Utilisez ol lorsque l’ordre compte, comme une recette, et ul pour un ensemble. Chaque élément se place dans li.', 'استخدم ol عندما يكون الترتيب مهماً، مثل وصفة، واستخدم ul للمجموعة. يوضع كل عنصر داخل li.'],
    code: `<ol>
  <li>Mix the ingredients</li>
  <li>Let the dough rest</li>
</ol>`,
    result: ['The browser exposes two ordered steps as one list.', 'Le navigateur présente deux étapes ordonnées dans une liste.', 'يعرض المتصفح خطوتين مرتبتين ضمن قائمة واحدة.'],
    exercise: ['Create an unordered list of three tools used in the recipe.', 'Créez une liste non ordonnée de trois ustensiles de la recette.', 'أنشئ قائمة غير مرتبة تضم ثلاثة أدوات مستخدمة في الوصفة.'],
  },
  {
    slug: 'html-images-alt', category: 'HTML', level: 'Beginner', minutes: 5,
    title: ['Write useful alternative text', 'Écrire un texte alternatif utile', 'اكتب نصاً بديلاً مفيداً'],
    objective: ['Describe the information an image contributes to its page.', 'Décrire l’information qu’une image apporte à la page.', 'صف المعلومة التي تضيفها الصورة إلى الصفحة.'],
    explanation: ['Alternative text depends on context, not just the pixels. Describe the useful content briefly; use an empty alt value when an image is purely decorative.', 'Le texte alternatif dépend du contexte. Décrivez brièvement l’information utile et laissez alt vide pour une image décorative.', 'يعتمد النص البديل على السياق. صف المحتوى المفيد باختصار واترك alt فارغاً للصورة الزخرفية.'],
    code: `<img src="seedling.jpg"
  alt="Two new leaves emerging from soil">`,
    result: ['The image has a concise description for people who cannot see it.', 'L’image possède une description concise pour les personnes qui ne la voient pas.', 'للصورة وصف موجز لمن لا يستطيعون رؤيتها.'],
    exercise: ['Add a decorative border image and decide whether it needs empty or descriptive alt text.', 'Ajoutez une image décorative et choisissez un alt vide ou descriptif.', 'أضف صورة زخرفية وقرر إن كانت تحتاج alt فارغاً أم وصفياً.'],
  },
  {
    slug: 'html-figure-caption', category: 'HTML', level: 'Beginner', minutes: 5,
    title: ['Pair a figure with its caption', 'Associer une figure à sa légende', 'اربط الشكل بتعليقه'],
    objective: ['Keep an illustration and its explanation together in the document.', 'Garder une illustration et son explication ensemble dans le document.', 'أبقِ الرسم وشرحه معاً في المستند.'],
    explanation: ['figure groups self-contained media with an optional figcaption. The caption becomes part of the figure’s meaning instead of a nearby paragraph with a fragile visual connection.', 'figure regroupe un média autonome et son figcaption facultatif. La légende fait partie du sens de la figure.', 'يجمع figure الوسائط المستقلة مع figcaption اختياري. يصبح التعليق جزءاً من معنى الشكل بدلاً من فقرة بعيدة.'],
    code: `<figure>
  <img src="map.svg" alt="A route from the station to the park">
  <figcaption>The walk takes about ten minutes.</figcaption>
</figure>`,
    result: ['The illustration and its caption form one semantic unit.', 'L’illustration et sa légende forment une unité sémantique.', 'يشكل الرسم وتعليقه وحدة دلالية واحدة.'],
    exercise: ['Write a figure for a chart and make the caption state its main takeaway.', 'Créez une figure pour un graphique et résumez son idée principale dans la légende.', 'أنشئ figure لرسم بياني واجعل التعليق يوضح أهم ما فيه.'],
  },
  {
    slug: 'html-time-element', category: 'HTML', level: 'Beginner', minutes: 4,
    title: ['Give dates machine-readable meaning', 'Donner un sens lisible par machine aux dates', 'امنح التواريخ معنى قابلاً للقراءة آلياً'],
    objective: ['Pair a human-friendly date with a machine-readable datetime value.', 'Associer une date lisible à une valeur datetime exploitable.', 'اربط التاريخ المقروء بقيمة datetime قابلة للمعالجة.'],
    explanation: ['The time element can present a familiar date while its datetime attribute stores a standard value for tools and browsers. Use a valid date or date-time format.', 'L’élément time affiche une date familière tandis que datetime fournit une valeur normalisée aux outils.', 'يعرض عنصر time تاريخاً مألوفاً، بينما يزوّد datetime الأدوات بقيمة معيارية.'],
    code: `<time datetime="2026-04-18">April 18, 2026</time>`,
    result: ['Readers see a friendly date and software can parse the ISO value.', 'Les lecteurs voient une date lisible et les outils analysent la valeur ISO.', 'يرى القراء تاريخاً واضحاً وتستطيع البرامج تحليل قيمة ISO.'],
    exercise: ['Mark a time of day with a valid datetime value including its time zone.', 'Marquez une heure avec une valeur datetime valide et son fuseau horaire.', 'حدّد وقتاً بقيمة datetime صحيحة تتضمن المنطقة الزمنية.'],
  },
  {
    slug: 'html-details-summary', category: 'HTML', level: 'Beginner', minutes: 5,
    title: ['Add a native disclosure control', 'Ajouter un contrôle de divulgation natif', 'أضف عنصراً أصلياً لإظهار التفاصيل'],
    objective: ['Let readers reveal optional information with details and summary.', 'Permettre d’afficher une information facultative avec details et summary.', 'اسمح للقارئ بإظهار معلومات إضافية باستخدام details وsummary.'],
    explanation: ['details creates a disclosure widget and summary provides its visible control. The browser supplies keyboard behavior and an expanded state without custom JavaScript.', 'details crée un volet repliable et summary son contrôle visible. Le navigateur fournit le clavier et l’état ouvert sans JavaScript.', 'ينشئ details عنصراً قابلاً للطي ويوفر summary زرّه المرئي. يضيف المتصفح سلوك لوحة المفاتيح دون JavaScript.'],
    code: `<details>
  <summary>Why use native HTML?</summary>
  <p>It includes useful browser behavior.</p>
</details>`,
    result: ['The summary toggles the extra paragraph using built-in behavior.', 'La légende affiche ou masque le paragraphe grâce au navigateur.', 'يُظهر الملخص الفقرة الإضافية أو يخفيها بسلوك مدمج.'],
    exercise: ['Add a second details item and decide whether it should start open.', 'Ajoutez un second élément details et choisissez s’il doit être ouvert au départ.', 'أضف عنصراً ثانياً من details وقرر إن كان سيبدأ مفتوحاً.'],
  },
  {
    slug: 'html-data-tables', category: 'HTML', level: 'Beginner', minutes: 6,
    title: ['Represent tabular data with a table', 'Représenter des données avec un tableau', 'مثّل البيانات الجدولية باستخدام جدول'],
    objective: ['Use table elements only when rows and columns express real relationships.', 'Utiliser un tableau lorsque les lignes et colonnes expriment de vraies relations.', 'استخدم الجدول عندما تعبّر الصفوف والأعمدة عن علاقات فعلية.'],
    explanation: ['A table represents data, not page layout. Use thead, tbody, tr, th, and td to communicate the row and column structure clearly.', 'Un tableau représente des données, pas la mise en page. Utilisez thead, tbody, tr, th et td pour structurer lignes et colonnes.', 'يمثل الجدول البيانات لا تخطيط الصفحة. استخدم thead وtbody وtr وth وtd لتوضيح الصفوف والأعمدة.'],
    code: `<table>
  <thead><tr><th>Plant</th><th>Water</th></tr></thead>
  <tbody><tr><td>Basil</td><td>Weekly</td></tr></tbody>
</table>`,
    result: ['The browser exposes a row with a plant and its watering schedule.', 'Le navigateur expose une ligne associant une plante à son arrosage.', 'يعرض المتصفح صفاً يربط النبتة بجدول ريّها.'],
    exercise: ['Add a second data row and keep the column headings in the header group.', 'Ajoutez une seconde ligne et gardez les titres dans thead.', 'أضف صف بيانات ثانياً وأبقِ عناوين الأعمدة ضمن thead.'],
  },
  {
    slug: 'html-table-headers', category: 'HTML', level: 'Intermediate', minutes: 7,
    title: ['Connect table headers to data cells', 'Relier les en-têtes de tableau aux cellules', 'اربط رؤوس الجدول بخلايا البيانات'],
    objective: ['Make a larger data table understandable when read cell by cell.', 'Rendre un tableau plus grand compréhensible cellule par cellule.', 'اجعل الجدول الأكبر مفهوماً عند قراءة كل خلية.'],
    explanation: ['Use scope="col" for column headings and scope="row" for row headings. Clear associations help assistive technology announce context as someone moves through a data table.', 'Utilisez scope="col" pour les colonnes et scope="row" pour les lignes. Ces relations fournissent le contexte aux technologies d’assistance.', 'استخدم scope="col" لعناوين الأعمدة وscope="row" لعناوين الصفوف. توضح هذه العلاقات السياق للتقنيات المساعدة.'],
    code: `<table>
  <tr><th scope="col">Day</th><th scope="col">Hours</th></tr>
  <tr><th scope="row">Monday</th><td>2</td></tr>
</table>`,
    result: ['Each cell can be associated with its column and row heading.', 'Chaque cellule peut être associée à son en-tête de ligne et de colonne.', 'يمكن ربط كل خلية بعنوان صفها وعمودها.'],
    exercise: ['Add a second column and verify its header scope matches the relationship.', 'Ajoutez une seconde colonne et vérifiez la portée de son en-tête.', 'أضف عموداً ثانياً وتحقق من scope الخاص بعنوانه.'],
  },
  {
    slug: 'html-fieldset-legend', category: 'HTML', level: 'Beginner', minutes: 5,
    title: ['Group related form choices', 'Regrouper les choix liés d’un formulaire', 'اجمع خيارات النموذج المرتبطة'],
    objective: ['Give a set of related radio controls one clear group label.', 'Donner un libellé commun à des boutons radio associés.', 'امنح مجموعة أزرار الاختيار المرتبطة تسمية موحدة.'],
    explanation: ['fieldset groups related controls and legend names the group. Keep each input’s own label too; the group name does not replace individual labels.', 'fieldset regroupe les contrôles et legend nomme le groupe. Chaque champ garde aussi son propre libellé.', 'يجمع fieldset العناصر المرتبطة وتسمّي legend المجموعة. احتفظ بتسمية مستقلة لكل حقل.'],
    code: `<fieldset>
  <legend>Choose a delivery window</legend>
  <label><input type="radio" name="slot" value="am"> Morning</label>
  <label><input type="radio" name="slot" value="pm"> Afternoon</label>
</fieldset>`,
    result: ['The controls share a group name and retain individual labels.', 'Les contrôles partagent un nom de groupe et gardent leur libellé.', 'تتشارك العناصر اسماً للمجموعة وتحافظ على تسمياتها الفردية.'],
    exercise: ['Add a third option and make sure every radio input uses the same name.', 'Ajoutez une troisième option et vérifiez que tous les boutons radio partagent name.', 'أضف خياراً ثالثاً وتأكد من استخدام جميع أزرار الاختيار لقيمة name نفسها.'],
  },
  {
    slug: 'html-select-options', category: 'HTML', level: 'Beginner', minutes: 5,
    title: ['Offer a labelled select menu', 'Créer un menu select avec un libellé', 'أنشئ قائمة select مع تسمية'],
    objective: ['Present a compact set of mutually exclusive options.', 'Présenter un petit ensemble d’options exclusives.', 'اعرض مجموعة صغيرة من الخيارات المتبادلة.'],
    explanation: ['Connect the label to the select with matching for and id values. Give each option a stable value that the form can submit.', 'Reliez le libellé au select avec for et id. Attribuez une valeur stable à chaque option.', 'اربط التسمية بـ select عبر for وid متطابقين. امنح كل خيار قيمة ثابتة لإرسال النموذج.'],
    code: `<label for="season">Favorite season</label>
<select id="season" name="season">
  <option value="">Choose one</option>
  <option value="spring">Spring</option>
</select>`,
    result: ['The menu has a visible label and a submitted value for each choice.', 'Le menu possède un libellé visible et une valeur envoyée pour chaque choix.', 'تحتوي القائمة على تسمية مرئية وقيمة تُرسل لكل اختيار.'],
    exercise: ['Add two more options with short labels and unique values.', 'Ajoutez deux options avec des libellés courts et des valeurs uniques.', 'أضف خيارين آخرين بتسميات قصيرة وقيم فريدة.'],
  },
  {
    slug: 'html-textarea', category: 'HTML', level: 'Beginner', minutes: 4,
    title: ['Collect longer text with textarea', 'Recueillir un texte long avec textarea', 'اجمع نصاً طويلاً باستخدام textarea'],
    objective: ['Create a labelled multi-line field for a longer response.', 'Créer un champ multiligne nommé pour une réponse longue.', 'أنشئ حقلاً متعدد الأسطر ومسمى لإجابة طويلة.'],
    explanation: ['textarea is a paired element: its initial text sits between the tags. Use rows to suggest a comfortable starting height and keep its label connected by id.', 'textarea est un élément à balises : son texte initial se place entre elles. Utilisez rows pour proposer une hauteur et reliez son libellé par id.', 'textarea عنصر مزدوج؛ يوضع نصه الأولي بين الوسمين. استخدم rows لارتفاع مبدئي مريح واربط التسمية عبر id.'],
    code: `<label for="note">A note for the team</label>
<textarea id="note" name="note" rows="4"></textarea>`,
    result: ['The form includes a named multi-line field ready for a longer note.', 'Le formulaire propose un champ multiligne nommé pour une note.', 'يتضمن النموذج حقلاً متعدد الأسطر ومسمى لتدوين ملاحظة.'],
    exercise: ['Add a maximum length and a short hint describing the expected response.', 'Ajoutez une longueur maximale et un conseil sur la réponse attendue.', 'أضف طولاً أقصى وتلميحاً قصيراً يصف الإجابة المطلوبة.'],
  },
  {
    slug: 'html-button-types', category: 'HTML', level: 'Beginner', minutes: 4,
    title: ['Choose the correct button type', 'Choisir le bon type de bouton', 'اختر نوع الزر المناسب'],
    objective: ['Prevent a non-submit button from accidentally submitting its form.', 'Empêcher un bouton sans envoi de soumettre le formulaire par erreur.', 'امنع الزر غير المخصص للإرسال من إرسال النموذج خطأً.'],
    explanation: ['A button inside a form submits by default. Set type="button" for other actions and type="submit" for the form’s intended submission control.', 'Dans un formulaire, un bouton soumet par défaut. Utilisez type="button" pour les autres actions et submit pour envoyer.', 'يرسل الزر النموذج افتراضياً. استخدم type="button" للإجراءات الأخرى وtype="submit" للإرسال المقصود.'],
    code: `<form>
  <button type="button">Show preview</button>
  <button type="submit">Save changes</button>
</form>`,
    result: ['The preview action does not submit, while the save action does.', 'L’aperçu ne soumet pas le formulaire, contrairement à l’enregistrement.', 'لا يرسل إجراء المعاينة النموذج، بينما يفعل زر الحفظ ذلك.'],
    exercise: ['Add a reset button and confirm its default behavior is appropriate.', 'Ajoutez un bouton reset et vérifiez que son comportement convient.', 'أضف زر reset وتحقق من ملاءمة سلوكه الافتراضي.'],
  },
  {
    slug: 'html-input-types', category: 'HTML', level: 'Beginner', minutes: 5,
    title: ['Match input types to the value', 'Adapter le type de champ à la valeur', 'طابق نوع الحقل مع القيمة'],
    objective: ['Use native input types to improve data entry and validation.', 'Utiliser les types de champ natifs pour faciliter la saisie et la validation.', 'استخدم أنواع الحقول الأصلية لتحسين الإدخال والتحقق.'],
    explanation: ['Email, date, number, and search inputs provide browser behavior suited to their data. Pick the narrowest accurate type and still explain the field with a label.', 'Les champs email, date, number et search apportent un comportement adapté. Choisissez le type juste et gardez un libellé.', 'توفر حقول email وdate وnumber وsearch سلوكاً مناسباً. اختر النوع الأدق مع الإبقاء على التسمية.'],
    code: `<label for="visit">Visit date</label>
<input id="visit" name="visit" type="date">`,
    result: ['The browser can offer a date-oriented control and validate its value.', 'Le navigateur peut proposer un contrôle de date et valider sa valeur.', 'يمكن للمتصفح عرض أداة لاختيار التاريخ والتحقق من قيمته.'],
    exercise: ['Add an email field and set autocomplete to the matching purpose.', 'Ajoutez un champ email avec une valeur autocomplete adaptée.', 'أضف حقل بريد إلكتروني واضبط autocomplete على الغرض المناسب.'],
  },
  {
    slug: 'html-form-validation', category: 'HTML', level: 'Intermediate', minutes: 6,
    title: ['Use built-in form constraints', 'Utiliser les contraintes natives des formulaires', 'استخدم قيود النماذج المدمجة'],
    objective: ['Give the browser useful constraints before custom validation code.', 'Fournir au navigateur des contraintes utiles avant le code personnalisé.', 'زوّد المتصفح بقيود مفيدة قبل كتابة تحقق مخصص.'],
    explanation: ['required, minlength, and type provide basic constraints that browsers can explain. Client-side validation improves the form but never replaces server-side checks for trusted data.', 'required et minlength et type ajoutent des contraintes natives. Elles améliorent le formulaire sans remplacer les vérifications serveur.', 'توفر required وminlength وtype قيوداً يشرحها المتصفح. تحسن التحقق ولا تستبدل فحوص الخادم للبيانات الموثوقة.'],
    code: `<label for="handle">Username</label>
<input id="handle" name="handle" required
  minlength="3" maxlength="24" autocomplete="username">`,
    result: ['The browser can flag an empty or too-short username before submission.', 'Le navigateur peut signaler un nom vide ou trop court avant l’envoi.', 'يمكن للمتصفح التنبيه إلى اسم فارغ أو قصير قبل الإرسال.'],
    exercise: ['Set a useful maximum length and test both the shortest and longest valid values.', 'Ajoutez une longueur maximale et testez les deux limites valides.', 'حدد طولاً أقصى مناسباً واختبر أقصر وأطول قيمة صحيحة.'],
  },
  {
    slug: 'html-meta-description', category: 'HTML', level: 'Beginner', minutes: 4,
    title: ['Summarize a page in metadata', 'Résumer une page dans ses métadonnées', 'لخّص الصفحة في بياناتها الوصفية'],
    objective: ['Add a concise description that represents the page content.', 'Ajouter une description concise qui représente le contenu de la page.', 'أضف وصفاً موجزاً يمثّل محتوى الصفحة.'],
    explanation: ['A description meta element belongs in head. Write a useful summary for people scanning search results; it is not a reliable way to force a ranking or exact snippet.', 'La méta-description se place dans head. Résumez utilement la page sans prétendre imposer le classement ou l’extrait.', 'يوضع عنصر الوصف في head. اكتب ملخصاً مفيداً لنتائج البحث دون افتراض أنه يفرض ترتيباً أو مقتطفاً بعينه.'],
    code: `<head>
  <meta name="description"
    content="A practical guide to growing herbs in small spaces.">
</head>`,
    result: ['The document exposes a short description to tools that inspect its metadata.', 'Le document expose une courte description aux outils qui lisent ses métadonnées.', 'يعرض المستند وصفاً موجزاً للأدوات التي تفحص بياناته الوصفية.'],
    exercise: ['Write a distinct description for a second page and keep it accurate to that page.', 'Écrivez une description distincte et fidèle pour une seconde page.', 'اكتب وصفاً مختلفاً ودقيقاً لصفحة ثانية.'],
  },
  {
    slug: 'html-language-attributes', category: 'HTML', level: 'Beginner', minutes: 4,
    title: ['Declare language for page content', 'Déclarer la langue du contenu', 'حدّد لغة محتوى الصفحة'],
    objective: ['Help browsers and assistive technology pronounce page text correctly.', 'Aider les navigateurs et les aides techniques à prononcer correctement le texte.', 'ساعد المتصفح والتقنيات المساعدة على نطق النص بطريقة صحيحة.'],
    explanation: ['Set the primary language on html with a BCP 47 language tag. Mark a passage in another language on its own element so pronunciation can change for just that text.', 'Définissez la langue principale sur html avec une balise BCP 47. Marquez séparément tout passage dans une autre langue.', 'حدّد اللغة الأساسية على html برمز BCP 47. ضع lang على العنصر الذي يحتوي مقطعاً بلغة أخرى.'],
    code: `<html lang="en">
  <body>
    <p>Welcome. <span lang="fr">Bonjour.</span></p>
  </body>
</html>`,
    result: ['The page is identified as English and its French phrase is identified separately.', 'La page est identifiée en anglais et sa phrase française séparément.', 'تُعرّف الصفحة بالإنجليزية وتُعرّف عبارتها الفرنسية بشكل مستقل.'],
    exercise: ['Set the page language to Arabic and mark one English phrase inside it.', 'Définissez la page en arabe et marquez une phrase anglaise.', 'اجعل لغة الصفحة العربية وحدد عبارة إنجليزية داخلها.'],
  },
  {
    slug: 'html-data-attributes', category: 'HTML', level: 'Intermediate', minutes: 5,
    title: ['Store a small custom value in data', 'Stocker une petite valeur personnalisée', 'خزّن قيمة مخصصة صغيرة'],
    objective: ['Attach a non-visible custom value for a script to read.', 'Associer une valeur personnalisée non visible à lire dans un script.', 'أرفق قيمة مخصصة غير مرئية لتقرأها الشيفرة.'],
    explanation: ['A data-* attribute stores page-specific information on an element. Read it through dataset, but do not use it as a place for secrets or as a substitute for semantic HTML.', 'Un attribut data-* stocke une information propre à la page. Lisez-le avec dataset, sans y placer de secret ni remplacer la sémantique.', 'يخزن data-* معلومة خاصة بالصفحة وتقرأها عبر dataset. لا تضع فيه أسراراً ولا تستبدل به HTML الدلالي.'],
    code: `<button data-lesson-id="css-grid">
  Open lesson
</button>
<script>
  const button = document.querySelector("button");
  console.log(button?.dataset.lessonId);
</script>`,
    result: ['JavaScript can read the custom value as lessonId.', 'JavaScript peut lire la valeur personnalisée sous lessonId.', 'يمكن لـ JavaScript قراءة القيمة المخصصة عبر lessonId.'],
    exercise: ['Add a data-state attribute and update it when the button is activated.', 'Ajoutez data-state et modifiez-le lorsque le bouton est activé.', 'أضف data-state وحدّثه عند تفعيل الزر.'],
  },
  {
    slug: 'html-native-dialog', category: 'HTML', level: 'Intermediate', minutes: 6,
    title: ['Open a native dialog accessibly', 'Ouvrir une boîte de dialogue native', 'افتح مربع حوار أصلياً بطريقة متاحة'],
    objective: ['Use the dialog element for a focused, temporary interaction.', 'Utiliser dialog pour une interaction temporaire et ciblée.', 'استخدم dialog لتفاعل مؤقت ومحدد.'],
    explanation: ['The dialog element can be opened with showModal and closed with close. Provide a clear title, a close action, and a way to return to the original task.', 'dialog peut s’ouvrir avec showModal et se fermer avec close. Ajoutez un titre clair, une action de fermeture et un retour à la tâche.', 'يمكن فتح dialog عبر showModal وإغلاقه عبر close. أضف عنواناً واضحاً وإجراء إغلاق وطريقة للعودة إلى المهمة.'],
    code: `<dialog id="help-dialog" aria-labelledby="help-title">
  <h2 id="help-title">Quick help</h2>
  <button type="button">Close</button>
</dialog>
<button type="button">Open help</button>`,
    result: ['A native dialog provides a modal surface that can be controlled with JavaScript.', 'Une boîte de dialogue native offre une surface modale contrôlable en JavaScript.', 'يوفر مربع الحوار الأصلي مساحة منبثقة يمكن التحكم بها عبر JavaScript.'],
    exercise: ['Connect the open and close buttons, then check focus when the dialog closes.', 'Reliez les boutons d’ouverture et de fermeture, puis vérifiez le focus à la fermeture.', 'اربط زري الفتح والإغلاق ثم تحقق من التركيز بعد إغلاق الحوار.'],
  },
  {
    slug: 'html-template-element', category: 'HTML', level: 'Intermediate', minutes: 6,
    title: ['Keep reusable markup in a template', 'Garder un balisage réutilisable dans un template', 'احتفظ بعلامات قابلة لإعادة الاستخدام في template'],
    objective: ['Store inert HTML that JavaScript can clone when needed.', 'Stocker du HTML inactif que JavaScript peut cloner au besoin.', 'خزّن HTML غير نشط لتنسخه JavaScript عند الحاجة.'],
    explanation: ['Content inside template is not rendered until a script clones its document fragment. Use it for repeated structures, while keeping generated text safe and user input escaped.', 'Le contenu de template reste inactif jusqu’à ce qu’un script clone son fragment. Protégez toujours les textes générés.', 'يبقى محتوى template غير معروض حتى تنسخ الشيفرة جزءه. استخدمه للعناصر المتكررة واحمِ النصوص المدخلة.'],
    code: `<template id="tag-template">
  <li class="tag"></li>
</template>
<ul id="tag-list"></ul>`,
    result: ['The template provides a reusable list-item structure without displaying it yet.', 'Le template fournit une structure réutilisable sans l’afficher immédiatement.', 'يوفر template بنية عنصر قائمة قابلة لإعادة الاستخدام دون عرضها بعد.'],
    exercise: ['Clone the template once for each tag and set its text with textContent.', 'Clonez le template pour chaque étiquette et définissez le texte avec textContent.', 'انسخ template لكل وسم واضبط نصه باستخدام textContent.'],
  },
  {
    slug: 'html-picture-sources', category: 'HTML', level: 'Intermediate', minutes: 6,
    title: ['Offer responsive image sources', 'Proposer des sources d’image responsives', 'وفّر مصادر صور متجاوبة'],
    objective: ['Let the browser choose an image source that fits its display conditions.', 'Laisser le navigateur choisir une image adaptée à l’affichage.', 'دع المتصفح يختار مصدر الصورة المناسب لظروف العرض.'],
    explanation: ['picture wraps source options and a required img fallback. A media condition can offer an art-directed crop; srcset and sizes can offer resolution choices.', 'picture regroupe des sources et une image img de secours. media adapte le cadrage, srcset et sizes la résolution.', 'يجمع picture مصادر متعددة مع img احتياطي. يتيح media تغيير القص، بينما يتيح srcset وsizes اختيار الدقة.'],
    code: `<picture>
  <source media="(min-width: 800px)" srcset="wide.jpg">
  <img src="small.jpg" alt="A path through a pine forest">
</picture>`,
    result: ['Wide layouts can use a different crop while the img remains the fallback.', 'Les grands écrans utilisent un autre cadrage, avec img comme solution de repli.', 'يمكن للتخطيطات العريضة استخدام قص مختلف مع بقاء img مصدراً احتياطياً.'],
    exercise: ['Add a second source for a narrow screen and keep the alternative text useful.', 'Ajoutez une source pour petit écran et gardez un texte alternatif pertinent.', 'أضف مصدراً ثانياً للشاشة الضيقة وأبقِ النص البديل مفيداً.'],
  },
  {
    slug: 'html-audio-video', category: 'HTML', level: 'Intermediate', minutes: 6,
    title: ['Provide accessible media controls', 'Proposer des commandes multimédias accessibles', 'وفّر أدوات تحكم بالوسائط ومتاحة'],
    objective: ['Embed audio or video with controls and a text alternative.', 'Intégrer de l’audio ou de la vidéo avec commandes et alternative textuelle.', 'ضمّن الصوت أو الفيديو مع أدوات تحكم وبديل نصي.'],
    explanation: ['Native media controls offer playback operations. Captions help people who cannot hear the audio; provide a transcript or other text alternative when the media conveys information.', 'Les commandes natives permettent la lecture. Les sous-titres aident les personnes sourdes ; fournissez aussi une transcription utile.', 'توفر أدوات الوسائط الأصلية عناصر التشغيل. تساعد التسميات من لا يسمعون الصوت، وأضف نصاً بديلاً عند نقل معلومات.'],
    code: `<video controls width="640">
  <source src="walkthrough.mp4" type="video/mp4">
  <track kind="captions" src="captions.vtt" srclang="en">
  <p><a href="transcript.html">Read the transcript</a></p>
</video>`,
    result: ['The video includes native controls, a caption track, and a transcript link.', 'La vidéo propose des commandes, des sous-titres et un lien vers la transcription.', 'يتضمن الفيديو أدوات تحكم ومسار تسميات ورابطاً إلى النص المكتوب.'],
    exercise: ['Add a second source format and make sure the transcript is easy to find.', 'Ajoutez un second format source et rendez la transcription facile à trouver.', 'أضف صيغة مصدر ثانية واجعل العثور على النص المكتوب سهلاً.'],
  },
  {
    slug: 'css-cascade-order', category: 'CSS', level: 'Beginner', minutes: 5,
    title: ['Understand the CSS cascade', 'Comprendre la cascade CSS', 'افهم تتالي CSS'],
    objective: ['Explain why one matching declaration wins over another.', 'Expliquer pourquoi une déclaration correspondante l’emporte.', 'اشرح سبب تغلّب تصريح مطابق على آخر.'],
    explanation: ['The cascade resolves competing declarations using origin, importance, layer, specificity, and source order. Avoid adding specificity until you know which part of the cascade decides the result.', 'La cascade départage les déclarations selon leur origine, importance, couche, spécificité et ordre. Vérifiez le conflit avant d’ajouter de la spécificité.', 'تحسم cascade التصريحات المتنافسة وفق المصدر والأهمية والطبقة والتخصيص والترتيب. افحص سبب التعارض قبل زيادة التخصيص.'],
    code: `.note { color: #246b5b; }
.note { color: #9b4e2d; }`,
    result: ['The later declaration wins because both selectors have equal specificity.', 'La seconde déclaration l’emporte car les sélecteurs ont la même spécificité.', 'يفوز التصريح الثاني لأن المحددين لهما درجة التخصيص نفسها.'],
    exercise: ['Move one declaration and use DevTools to inspect which cascade step changes the winner.', 'Déplacez une déclaration et observez dans DevTools l’étape qui change le résultat.', 'انقل تصريحاً وافحص في DevTools خطوة cascade التي غيّرت الفائز.'],
  },
  {
    slug: 'css-specificity', category: 'CSS', level: 'Intermediate', minutes: 6,
    title: ['Compare selector specificity', 'Comparer la spécificité des sélecteurs', 'قارن تخصيص المحددات'],
    objective: ['Choose a selector that styles the intended component without unnecessary weight.', 'Choisir un sélecteur adapté sans poids inutile.', 'اختر محدداً ينسق العنصر المقصود دون وزن زائد.'],
    explanation: ['IDs carry more specificity than classes, and classes more than element selectors. Repeated selectors add weight; prefer a small class-based rule instead of escalating a specificity contest.', 'Les ID sont plus spécifiques que les classes, puis viennent les éléments. Préférez une règle légère aux surenchères.', 'تخصيص المعرّف أعلى من الفئة ثم العنصر. فضّل قاعدة بسيطة بدلاً من تصعيد التعارض.'],
    code: `/* Prefer one reusable class. */
.card-title { color: #174d43; }`,
    result: ['A reusable class can style the title without depending on its full ancestry.', 'Une classe réutilisable stylise le titre sans dépendre de toute son arborescence.', 'تنسق فئة قابلة لإعادة الاستخدام العنوان دون الاعتماد على كامل شجرته.'],
    exercise: ['Replace a long chained selector with a class on the component you own.', 'Remplacez un long sélecteur chaîné par une classe du composant.', 'استبدل محدداً طويلاً متسلسلاً بفئة على العنصر الذي تملكه.'],
  },
  {
    slug: 'css-inheritance', category: 'CSS', level: 'Beginner', minutes: 5,
    title: ['Use inheritance for shared text styles', 'Utiliser l’héritage pour les styles de texte', 'استخدم الوراثة لأنماط النص المشتركة'],
    objective: ['Set common text properties once on a meaningful parent.', 'Définir les propriétés de texte communes sur un parent pertinent.', 'اضبط خصائص النص المشتركة مرة واحدة على عنصر أب مناسب.'],
    explanation: ['Properties such as color and font-family inherit by default, while margin and border do not. Put shared typography on a container and override only where the design requires it.', 'La couleur et la police sont souvent héritées, contrairement à margin ou border. Placez la typographie commune sur un conteneur.', 'تورث خصائص مثل اللون والخط افتراضياً، بخلاف margin وborder. ضع الخط المشترك على الحاوية وعدّل عند الحاجة.'],
    code: `.article {
  color: #263238;
  font-family: system-ui, sans-serif;
}`,
    result: ['Text descendants share the inherited color and font family.', 'Les textes descendants héritent de la couleur et de la police.', 'ترث النصوص داخل العنصر اللون والخط.'],
    exercise: ['Give one heading a different color without repeating the font declaration.', 'Changez la couleur d’un titre sans répéter la police.', 'غيّر لون عنوان واحد دون تكرار تعريف الخط.'],
  },
  {
    slug: 'css-custom-properties', category: 'CSS', level: 'Intermediate', minutes: 6,
    title: ['Share values with custom properties', 'Partager des valeurs avec les propriétés personnalisées', 'شارك القيم باستخدام الخصائص المخصصة'],
    objective: ['Define a design value once and reuse it across related rules.', 'Définir une valeur de design une fois et la réutiliser.', 'عرّف قيمة تصميم مرة واحدة وأعد استخدامها في القواعد.'],
    explanation: ['Custom properties inherit and can change by scope, making them useful for color and spacing systems. var() can take a fallback for cases where a value is unavailable.', 'Les propriétés personnalisées héritent et changent selon la portée. var() peut fournir une valeur de secours.', 'تورث الخصائص المخصصة ويمكن تغييرها حسب النطاق، وتقبل var() قيمة احتياطية.'],
    code: `:root { --accent: #246b5b; }
.button { background: var(--accent, teal); }`,
    result: ['The button uses the shared accent, with teal as a fallback.', 'Le bouton utilise la couleur partagée, avec teal en secours.', 'يستخدم الزر اللون المشترك ويستعمل teal كقيمة احتياطية.'],
    exercise: ['Add a spacing token and use it for the button padding and card gap.', 'Ajoutez une valeur d’espacement pour le bouton et l’écart de carte.', 'أضف قيمة للمسافة واستخدمها لحشو الزر والفجوة بين البطاقات.'],
  },
  {
    slug: 'css-relative-units', category: 'CSS', level: 'Beginner', minutes: 5,
    title: ['Choose a unit that fits the job', 'Choisir une unité adaptée au besoin', 'اختر وحدة تناسب الغرض'],
    objective: ['Use relative units when content or the viewport should control size.', 'Utiliser des unités relatives quand le contenu ou la fenêtre commande la taille.', 'استخدم الوحدات النسبية عندما يتحكم المحتوى أو إطار العرض بالحجم.'],
    explanation: ['rem scales from the root font size, em from the current element context, and percentages from a containing dimension. Use fixed units mainly for details such as a thin border.', 'rem dépend de la racine, em du contexte de l’élément et % du conteneur. Réservez les unités fixes aux petits détails.', 'تعتمد rem على حجم خط الجذر وem على سياق العنصر والنسب المئوية على الحاوية. استخدم الثابتة للتفاصيل الدقيقة.'],
    code: `.reading {
  max-width: 65ch;
  padding: 1rem;
  line-height: 1.6;
}`,
    result: ['The line length follows text size while padding scales with the root font.', 'La longueur de ligne suit le texte et le padding dépend de la racine.', 'يتناسب طول السطر مع النص والحشو مع خط الجذر.'],
    exercise: ['Increase the root font size and check which dimensions should grow with it.', 'Augmentez la taille de la racine et observez les dimensions qui doivent suivre.', 'كبّر خط الجذر وافحص الأبعاد التي ينبغي أن تتغير معه.'],
  },
  {
    slug: 'css-display-modes', category: 'CSS', level: 'Beginner', minutes: 5,
    title: ['Compare block, inline, and inline-block', 'Comparer block, inline et inline-block', 'قارن block وinline وinline-block'],
    objective: ['Predict how an element participates in normal flow.', 'Prévoir la place d’un élément dans le flux normal.', 'توقع كيفية مشاركة العنصر في التدفق العادي.'],
    explanation: ['Block boxes start on a new line, inline content flows with text, and inline-block keeps inline placement while accepting box dimensions. Choose based on layout behavior, not habit.', 'block commence une ligne, inline suit le texte et inline-block reste en ligne avec des dimensions contrôlables.', 'يبدأ block سطراً جديداً ويتبع inline النص، بينما يجمع inline-block بين الموضع المضمن والأبعاد.'],
    code: `.badge {
  display: inline-block;
  padding: .25rem .6rem;
}`,
    result: ['Badges remain in a text row and can receive padding.', 'Les badges restent dans une ligne et peuvent recevoir du padding.', 'تبقى الشارات في صف النص وتقبل الحشو.'],
    exercise: ['Try each display value and note how the next element moves.', 'Testez chaque valeur et observez le déplacement de l’élément suivant.', 'جرّب كل قيمة ولاحظ موضع العنصر التالي.'],
  },
  {
    slug: 'css-grid-columns', category: 'CSS', level: 'Beginner', minutes: 6,
    title: ['Create a responsive grid of cards', 'Créer une grille responsive de cartes', 'أنشئ شبكة بطاقات متجاوبة'],
    objective: ['Let a grid choose the number of columns that fit its container.', 'Laisser la grille choisir le nombre de colonnes adaptées.', 'دع الشبكة تختار عدد الأعمدة التي تناسب الحاوية.'],
    explanation: ['repeat with auto-fit creates as many tracks as can fit, while minmax sets a lower bound and a flexible maximum. A min() expression prevents overflow on very narrow containers.', 'repeat avec auto-fit crée les colonnes possibles ; minmax fixe un minimum et une taille flexible.', 'ينشئ repeat مع auto-fit الأعمدة الممكنة، ويحدد minmax حداً أدنى وحجماً مرناً.'],
    code: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}`,
    result: ['Cards wrap into a new row when another column no longer fits.', 'Les cartes passent à la ligne lorsqu’une colonne ne tient plus.', 'تنتقل البطاقات إلى صف جديد عندما لا يتسع عمود آخر.'],
    exercise: ['Set a maximum content width and test the grid at 320px and 1200px.', 'Définissez une largeur maximale et testez à 320px et 1200px.', 'ضع حداً أقصى للعرض واختبر الشبكة عند 320px و1200px.'],
  },
  {
    slug: 'css-grid-placement', category: 'CSS', level: 'Intermediate', minutes: 6,
    title: ['Place an item across grid tracks', 'Étendre un élément sur des pistes de grille', 'مدّد عنصراً عبر مسارات الشبكة'],
    objective: ['Control where a featured card sits in a two-dimensional layout.', 'Contrôler la position d’une carte vedette dans une grille.', 'تحكم في موضع بطاقة مميزة ضمن تخطيط ثنائي الأبعاد.'],
    explanation: ['Grid lines mark the boundaries around tracks. grid-column can span a chosen number of tracks; keep the default flow useful when a narrow layout collapses to one column.', 'Les lignes de grille délimitent les pistes. grid-column peut en couvrir plusieurs, avec un flux simple sur petit écran.', 'تحدد خطوط الشبكة حدود المسارات. يستطيع grid-column مد العنصر، مع تدفق بسيط للشاشة الضيقة.'],
    code: `.featured-card {
  grid-column: span 2;
}
@media (max-width: 40rem) {
  .featured-card { grid-column: auto; }
}`,
    result: ['The featured card spans two columns on wide screens and returns to one on small screens.', 'La carte couvre deux colonnes sur grand écran et une seule sur petit écran.', 'تمتد البطاقة عبر عمودين في الشاشة الواسعة وتعود لعمود واحد في الضيقة.'],
    exercise: ['Give one card a named grid area and place it at the start of the layout.', 'Attribuez une zone nommée à une carte et placez-la au début.', 'امنح بطاقة منطقة مسماة وضعها في بداية التخطيط.'],
  },
  {
    slug: 'css-positioning', category: 'CSS', level: 'Intermediate', minutes: 6,
    title: ['Position a small badge relative to a card', 'Positionner un badge par rapport à une carte', 'ضع شارة نسبةً إلى بطاقة'],
    objective: ['Choose a positioning context and anchor a small overlay.', 'Choisir le contexte de positionnement et ancrer un élément.', 'اختر سياق التموضع وثبّت عنصراً صغيراً فوق غيره.'],
    explanation: ['An absolutely positioned child uses the nearest positioned ancestor as its containing block. Add position:relative to the card, then use logical inset properties for direction-aware placement.', 'Un enfant absolute se place par rapport au parent positionné le plus proche. Utilisez un parent relative et des propriétés inset logiques.', 'يتموضع العنصر المطلق نسبةً إلى أقرب أب متموضع. اجعل البطاقة relative واستخدم inset المنطقي.'],
    code: `.card { position: relative; }
.card-badge {
  position: absolute;
  inset-block-start: .75rem;
  inset-inline-end: .75rem;
}`,
    result: ['The badge stays anchored to its card in both writing directions.', 'Le badge reste lié à sa carte dans les deux sens d’écriture.', 'تبقى الشارة مرتبطة بالبطاقة في اتجاهي الكتابة.'],
    exercise: ['Add enough padding to keep the badge from covering the card title.', 'Ajoutez du padding pour que le badge ne couvre pas le titre.', 'أضف حشواً كافياً لمنع الشارة من تغطية العنوان.'],
  },
  {
    slug: 'css-sticky', category: 'CSS', level: 'Intermediate', minutes: 5,
    title: ['Keep a section label visible while scrolling', 'Garder un titre visible pendant le défilement', 'أبقِ عنوان القسم ظاهراً أثناء التمرير'],
    objective: ['Use sticky positioning without removing an element from page flow.', 'Utiliser sticky sans retirer l’élément du flux de page.', 'استخدم sticky دون إخراج العنصر من تدفق الصفحة.'],
    explanation: ['A sticky element behaves normally until it reaches an inset threshold. It remains in its original layout space, but an ancestor’s overflow or a missing inset can prevent the expected behavior.', 'Un élément sticky suit le flux jusqu’à un seuil inset. L’overflow d’un ancêtre ou l’absence de seuil peut bloquer le résultat.', 'يتبع sticky التدفق حتى يصل إلى قيمة inset. قد يمنع overflow في الأب أو غياب الحد السلوك المتوقع.'],
    code: `.section-label {
  position: sticky;
  inset-block-start: 1rem;
}`,
    result: ['The label sticks near the top while its section passes through the viewport.', 'Le titre reste près du haut pendant le défilement de sa section.', 'يبقى العنوان قرب أعلى الشاشة أثناء تمرير قسمه.'],
    exercise: ['Add a page header offset and check that the sticky label does not sit underneath it.', 'Ajoutez le décalage de l’en-tête et vérifiez que le titre reste visible.', 'أضف إزاحة ارتفاع الترويسة وتحقق من بقاء العنوان ظاهراً.'],
  },
  {
    slug: 'css-overflow', category: 'CSS', level: 'Beginner', minutes: 5,
    title: ['Handle content that overflows a box', 'Gérer le contenu qui déborde d’un bloc', 'عالج المحتوى الذي يتجاوز حدود الصندوق'],
    objective: ['Choose an overflow behavior that preserves access to long content.', 'Choisir un comportement qui garde le contenu الطويل accessible.', 'اختر سلوكاً يبقي المحتوى الطويل متاحاً.'],
    explanation: ['Visible overflow can paint outside a box, hidden clips it, and auto can create scrolling when required. Avoid clipping content users need to read or operate.', 'visible laisse dépasser, hidden coupe et auto ajoute un défilement si nécessaire. Ne masquez pas un contenu utile.', 'يسمح visible بالتجاوز، ويقص hidden، ويضيف auto التمرير عند الحاجة. لا تقص محتوى يحتاجه المستخدم.'],
    code: `.code-sample {
  max-width: 100%;
  overflow-x: auto;
}`,
    result: ['A long code line can scroll horizontally instead of widening the page.', 'Une longue ligne défile horizontalement au lieu d’élargir la page.', 'يمكن تمرير السطر الطويل أفقياً بدلاً من توسيع الصفحة.'],
    exercise: ['Test a long word and a wide code block, then choose suitable overflow behavior for each.', 'Testez un mot long et un bloc large, puis choisissez le bon débordement.', 'اختبر كلمة طويلة وكتلة عريضة ثم اختر سلوك التجاوز المناسب لكل منهما.'],
  },
  {
    slug: 'css-text-measure', category: 'CSS', level: 'Beginner', minutes: 4,
    title: ['Keep paragraphs comfortable to read', 'Garder les paragraphes faciles à lire', 'اجعل الفقرات مريحة للقراءة'],
    objective: ['Limit line length so readers can track text across a screen.', 'Limiter la longueur des lignes pour faciliter la lecture.', 'قلل طول السطر لمساعدة القارئ على تتبع النص.'],
    explanation: ['The ch unit approximates the width of a character in the current font. A max-width near 60–70ch often creates a readable measure; verify it with your actual typeface and language.', 'L’unité ch approche la largeur d’un caractère. Une limite de 60–70ch est souvent lisible, à vérifier avec la police et la langue.', 'تقارب وحدة ch عرض حرف في الخط. غالباً ما يكون حد 60–70ch مقروءاً، لكن اختبره بالخط واللغة.'],
    code: `.article-copy {
  max-width: 68ch;
  line-height: 1.7;
}`,
    result: ['Long paragraphs stop growing into very wide lines.', 'Les paragraphes ne s’étendent plus en lignes trop longues.', 'تتوقف الفقرات الطويلة عن التمدد إلى أسطر عريضة جداً.'],
    exercise: ['Compare 55ch and 75ch at desktop width and keep the more comfortable measure.', 'Comparez 55ch et 75ch sur ordinateur et gardez la mesure la plus lisible.', 'قارن 55ch و75ch على شاشة واسعة واختر العرض الأكثر راحة.'],
  },
  {
    slug: 'css-fluid-type', category: 'CSS', level: 'Intermediate', minutes: 6,
    title: ['Scale a heading smoothly with clamp', 'Faire évoluer un titre avec clamp', 'غيّر حجم العنوان بسلاسة باستخدام clamp'],
    objective: ['Set a font size with minimum, fluid, and maximum values.', 'Définir une taille minimale, fluide et maximale.', 'حدد حجماً أدنى ومتدرجاً وأقصى للخط.'],
    explanation: ['clamp() keeps a value between a lower and upper bound while a middle expression can respond to the viewport. Bounds protect readability on very small and very large screens.', 'clamp() garde une valeur entre deux limites et une valeur centrale peut suivre la fenêtre. Les bornes protègent la lisibilité.', 'تحصر clamp() القيمة بين حدين مع جزء وسطي يستجيب لإطار العرض. تحمي الحدود سهولة القراءة.'],
    code: `.page-title {
  font-size: clamp(2rem, 5vw, 4.5rem);
}`,
    result: ['The title grows with the viewport but never crosses its chosen bounds.', 'Le titre suit la fenêtre sans dépasser les limites choisies.', 'يكبر العنوان مع إطار العرض دون تجاوز الحدود المحددة.'],
    exercise: ['Set a fluid spacing value and verify that it stays useful at both extremes.', 'Créez un espacement fluide et vérifiez ses limites.', 'أنشئ مسافة متدرجة وتحقق من صلاحيتها عند الحدين.'],
  },
  {
    slug: 'css-focus-visible', category: 'CSS', level: 'Beginner', minutes: 5,
    title: ['Make keyboard focus easy to see', 'Rendre le focus clavier facile à voir', 'اجعل تركيز لوحة المفاتيح واضحاً'],
    objective: ['Keep a visible focus indicator for interactive controls.', 'Garder un indicateur de focus visible sur les contrôles.', 'أبقِ مؤشراً مرئياً للتركيز على العناصر التفاعلية.'],
    explanation: ['Keyboard users need to know which control is active. :focus-visible lets the browser show focus styling when it is most useful; do not remove outlines without an accessible replacement.', 'Les personnes au clavier doivent repérer le contrôle actif. :focus-visible affiche un style utile ; ne supprimez pas outline sans alternative.', 'يحتاج مستخدمو لوحة المفاتيح لمعرفة العنصر النشط. يعرض :focus-visible تركيزاً مناسباً؛ لا تحذف outline بلا بديل.'],
    code: `button:focus-visible {
  outline: 3px solid #d89259;
  outline-offset: 3px;
}`,
    result: ['A keyboard focus ring has clear contrast and space around the button.', 'Le focus clavier présente un contraste net et un espace autour du bouton.', 'يظهر تركيز لوحة المفاتيح بتباين واضح ومسافة حول الزر.'],
    exercise: ['Test the focus ring on both light and dark surfaces and adjust its contrast.', 'Testez le focus sur fond clair et sombre, puis ajustez le contraste.', 'اختبر مؤشر التركيز على خلفيتين فاتحة وداكنة وعدّل تباينه.'],
  },
  {
    slug: 'css-state-pseudo-classes', category: 'CSS', level: 'Beginner', minutes: 5,
    title: ['Style interactive states with pseudo-classes', 'Styliser les états avec les pseudo-classes', 'نسّق حالات التفاعل بأشباه الفئات'],
    objective: ['Give hover, focus, and disabled controls distinct visual states.', 'Distinguer visuellement les états hover, focus et disabled.', 'ميّز بصرياً حالات hover وfocus وdisabled.'],
    explanation: ['Pseudo-classes select elements in a state without adding classes in markup. Include keyboard focus and disabled states; hover alone does not help touch or keyboard users.', 'Les pseudo-classes ciblent un état sans classe supplémentaire. Prévoyez focus et disabled : hover ne suffit pas.', 'تستهدف أشباه الفئات الحالة دون إضافة فئة للعلامات. أضف focus وdisabled؛ فـ hover وحده لا يكفي.'],
    code: `.action:hover { background: #e7f0ea; }
.action:focus-visible { outline: 3px solid #d89259; }
.action:disabled { opacity: .55; cursor: not-allowed; }`,
    result: ['Pointer, keyboard, and disabled states each communicate a different condition.', 'Les états pointeur, clavier et désactivé sont visuellement distincts.', 'توضح حالات المؤشر ولوحة المفاتيح والتعطيل أوضاعاً مختلفة.'],
    exercise: ['Add an active state and make sure it does not replace the focus indicator.', 'Ajoutez un état active sans remplacer l’indicateur de focus.', 'أضف حالة active دون أن تحل محل مؤشر التركيز.'],
  },
  {
    slug: 'css-transitions', category: 'CSS', level: 'Intermediate', minutes: 5,
    title: ['Animate a small state change', 'Animer un petit changement d’état', 'حرّك تغييراً صغيراً في الحالة'],
    objective: ['Use a short transition to make a state change easier to follow.', 'Utiliser une transition courte pour mieux suivre le changement.', 'استخدم انتقالاً قصيراً لتسهيل متابعة تغير الحالة.'],
    explanation: ['Transition a specific property rather than all properties. Keep duration short, and make sure the final state remains clear without animation.', 'Animez une propriété précise plutôt que toutes les propriétés. Gardez une durée courte et un état final clair.', 'حرّك خاصية محددة بدلاً من كل الخصائص. اجعل المدة قصيرة والحالة النهائية واضحة دون حركة.'],
    code: `.card {
  transform: translateY(0);
  transition: transform 160ms ease;
}
.card:hover { transform: translateY(-2px); }`,
    result: ['The card moves slightly when hovered and returns to its resting position.', 'La carte se déplace légèrement au survol puis revient.', 'تتحرك البطاقة قليلاً عند المرور ثم تعود لموضعها.'],
    exercise: ['Add a color transition to a button and keep the motion subtle.', 'Ajoutez une transition de couleur subtile au bouton.', 'أضف انتقالاً لونياً بسيطاً للزر.'],
  },
  {
    slug: 'css-reduced-motion', category: 'CSS', level: 'Intermediate', minutes: 5,
    title: ['Respect reduced-motion preferences', 'Respecter les préférences de mouvement réduit', 'راعِ تفضيل تقليل الحركة'],
    objective: ['Reduce non-essential motion when the operating system requests it.', 'Réduire les mouvements non essentiels selon la préférence du système.', 'قلل الحركة غير الضرورية عندما يطلب النظام ذلك.'],
    explanation: ['prefers-reduced-motion reflects a user setting. Remove or simplify decorative movement while preserving feedback that communicates an important state change.', 'prefers-reduced-motion reflète un réglage utilisateur. Simplifiez les animations décoratives sans supprimer un retour utile.', 'يعكس prefers-reduced-motion تفضيلاً للمستخدم. بسّط الحركة الزخرفية مع الحفاظ على إشارات الحالة المهمة.'],
    code: `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto;
    animation-duration: .01ms;
    transition-duration: .01ms;
  }
}`,
    result: ['Decorative transitions are minimized for people who request reduced motion.', 'Les transitions décoratives sont réduites pour les personnes qui le demandent.', 'تُقلل الانتقالات الزخرفية لمن يطلبون تقليل الحركة.'],
    exercise: ['Keep a loading status understandable while reducing its decorative animation.', 'Gardez un état de chargement compréhensible en réduisant son animation.', 'أبقِ حالة التحميل مفهومة مع تقليل حركتها الزخرفية.'],
  },
  {
    slug: 'css-media-queries', category: 'CSS', level: 'Intermediate', minutes: 6,
    title: ['Adapt layout with a media query', 'Adapter la mise en page avec une media query', 'كيّف التخطيط باستخدام media query'],
    objective: ['Change a layout when the available viewport crosses a useful threshold.', 'Modifier la mise en page quand la fenêtre atteint un seuil utile.', 'غيّر التخطيط عندما يتجاوز إطار العرض حداً مناسباً.'],
    explanation: ['A media query applies rules when a feature such as viewport width matches. Choose a breakpoint where the content needs it, not because a device model has a particular size.', 'Une media query applique des règles selon une caractéristique comme la largeur. Choisissez le seuil selon le contenu.', 'تطبق media query القواعد عندما تطابق ميزة مثل العرض. اختر الحد وفق المحتوى لا طراز الجهاز.'],
    code: `.sidebar-layout { display: block; }
@media (min-width: 52rem) {
  .sidebar-layout { display: grid; grid-template-columns: 16rem 1fr; }
}`,
    result: ['The sidebar and article become columns only when there is enough room.', 'La barre latérale et l’article deviennent deux colonnes si l’espace le permet.', 'يصبح الشريط الجانبي والمقال عمودين عند توفر مساحة كافية.'],
    exercise: ['Resize the viewport and adjust the breakpoint where the content begins to feel crowded.', 'Redimensionnez la fenêtre et ajustez le seuil lorsque le contenu devient serré.', 'غيّر عرض النافذة واضبط الحد عندما يبدأ المحتوى بالازدحام.'],
  },
  {
    slug: 'css-container-queries', category: 'CSS', level: 'Advanced', minutes: 7,
    title: ['Let a component respond to its container', 'Faire réagir un composant à son conteneur', 'دع العنصر يستجيب لحاويته'],
    objective: ['Use a container query when a component depends on its own available space.', 'Utiliser une container query quand le composant dépend de son espace.', 'استخدم container query عندما يعتمد العنصر على مساحته الخاصة.'],
    explanation: ['Declare an inline-size container on an ancestor, then query that container’s width. This makes reusable components adapt to the place they occupy rather than the whole viewport.', 'Déclarez un conteneur inline-size sur un parent puis interrogez sa largeur. Le composant s’adapte à son emplacement.', 'عرّف حاوية inline-size على الأب ثم افحص عرضها. يتكيف العنصر مع موضعه لا مع إطار الصفحة.'],
    code: `.card-list { container-type: inline-size; }
@container (min-width: 32rem) {
  .card { display: grid; grid-template-columns: 8rem 1fr; }
}`,
    result: ['The card changes layout when its list container is wide enough.', 'La carte change de disposition lorsque son conteneur est assez large.', 'يتغير تخطيط البطاقة عندما تصبح حاويتها عريضة بما يكفي.'],
    exercise: ['Place the same card in two differently sized containers and compare the results.', 'Placez la même carte dans deux conteneurs de tailles différentes et comparez.', 'ضع البطاقة نفسها في حاويتين مختلفتي الحجم وقارن النتيجة.'],
  },
  {
    slug: 'css-logical-properties', category: 'CSS', level: 'Intermediate', minutes: 5,
    title: ['Use logical properties for direction', 'Utiliser les propriétés logiques selon le sens d’écriture', 'استخدم الخصائص المنطقية لاتجاه الكتابة'],
    objective: ['Make spacing follow writing direction without separate RTL rules.', 'Faire suivre l’espacement au sens d’écriture sans règles RTL séparées.', 'اجعل المسافات تتبع اتجاه الكتابة دون قواعد RTL منفصلة.'],
    explanation: ['Inline and block describe writing-flow axes, unlike left and top. Logical properties such as margin-inline-start adapt when the document direction changes.', 'Inline et block décrivent les axes d’écriture, contrairement à left et top. Les propriétés logiques suivent le sens du document.', 'يصف inline وblock محوري الكتابة بخلاف left وtop. تتكيف الخصائص المنطقية مع اتجاه المستند.'],
    code: `.notice {
  margin-inline-start: 1rem;
  border-inline-start: 3px solid #246b5b;
}`,
    result: ['The accent stays at the start edge in both LTR and RTL layouts.', 'La bordure reste au début du texte en LTR comme en RTL.', 'يبقى التمييز عند بداية النص في تخطيطي LTR وRTL.'],
    exercise: ['Replace a left margin and border with logical equivalents, then set dir="rtl".', 'Remplacez une marge et une bordure gauche par leurs propriétés logiques, puis testez RTL.', 'استبدل الهامش والحد الأيسر بخصائص منطقية ثم جرّب dir="rtl".'],
  },
  {
    slug: 'css-color-scheme', category: 'CSS', level: 'Intermediate', minutes: 5,
    title: ['Support the browser color scheme', 'Prendre en charge le thème du navigateur', 'ادعم نظام ألوان المتصفح'],
    objective: ['Tell browser-controlled surfaces which color schemes the page supports.', 'Indiquer au navigateur les thèmes pris en charge par la page.', 'أخبر المتصفح بأنظمة الألوان التي تدعمها الصفحة.'],
    explanation: ['color-scheme lets built-in controls and scrollbars choose suitable colors. It does not recolor your own components; define theme tokens for those and ensure contrast in both schemes.', 'color-scheme adapte les contrôles natifs et les barres de défilement. Vos composants exigent toujours des variables et un contraste vérifié.', 'تكيّف color-scheme عناصر المتصفح الأصلية. أما مكوناتك فتحتاج إلى متغيرات وتباين مناسب في النظامين.'],
    code: `:root { color-scheme: light dark; }
body {
  background: Canvas;
  color: CanvasText;
}`,
    result: ['Native controls can match the supported scheme and page colors use system colors.', 'Les contrôles natifs suivent le thème et la page utilise les couleurs système.', 'يمكن أن تتبع العناصر الأصلية النظام ويستخدم المحتوى ألوانه.'],
    exercise: ['Add explicit light and dark tokens for a card and verify its text contrast.', 'Ajoutez des variables claires et sombres à une carte et vérifiez le contraste.', 'أضف متغيرات فاتحة وداكنة لبطاقة وافحص تباين النص.'],
  },
  {
    slug: 'js-strings', category: 'JavaScript', level: 'Beginner', minutes: 4,
    title: ['Work with useful string methods', 'Utiliser des méthodes de chaîne utiles', 'استخدم دوال نصية مفيدة'],
    objective: ['Normalize a string before comparing or displaying it.', 'Normaliser une chaîne avant de la comparer ou de l’afficher.', 'وحّد تنسيق النص قبل مقارنته أو عرضه.'],
    explanation: ['Strings are immutable values. Methods such as trim and toLowerCase return a new string, so assign the result when later code needs the normalized value.', 'Les chaînes sont immuables. trim et toLowerCase renvoient une nouvelle chaîne : conservez le résultat si nécessaire.', 'السلاسل النصية قيم غير قابلة للتغيير. تعيد trim وtoLowerCase نصاً جديداً، فاحفظ النتيجة عند الحاجة.'],
    code: `const query = "  CSS Grid  ";
const normalized = query.trim().toLowerCase();
console.log(normalized);`,
    result: ['The console prints "css grid" without changing query.', 'La console affiche "css grid" sans modifier query.', 'تطبع وحدة التحكم "css grid" دون تغيير query.'],
    exercise: ['Normalize a name, then check that the result is not an empty string.', 'Normalisez un nom puis vérifiez que le résultat n’est pas vide.', 'وحّد تنسيق اسم ثم تحقق من أن النتيجة غير فارغة.'],
  },
  {
    slug: 'js-template-literals', category: 'JavaScript', level: 'Beginner', minutes: 4,
    title: ['Build readable messages with template literals', 'Créer des messages lisibles avec les gabarits', 'أنشئ رسائل مقروءة بالقوالب النصية'],
    objective: ['Insert values into a string without manual concatenation.', 'Insérer des valeurs dans une chaîne sans concaténation manuelle.', 'أدرج القيم في النص دون دمج يدوي.'],
    explanation: ['Backticks create a template literal. Expressions inside ${} are evaluated and inserted; keep untrusted content as text when writing it into the DOM.', 'Les accents graves créent un gabarit. Les expressions ${} sont évaluées ; insérez les contenus non fiables comme texte.', 'تنشئ العلامات الخلفية قالباً نصياً. تُقيّم تعبيرات ${} وتُدرج؛ اعرض النص غير الموثوق كنص عادي.'],
    code: `const title = "Flexbox";
const minutes = 7;
const message = \`Study \${title} for \${minutes} minutes.\`;`,
    result: ['message contains the title and number in one readable sentence.', 'message contient le titre et la durée dans une phrase lisible.', 'تحتوي message على العنوان والمدة في جملة واضحة.'],
    exercise: ['Add a learner name to the message and keep the sentence easy to scan.', 'Ajoutez le nom d’une personne et gardez une phrase facile à lire.', 'أضف اسم المتعلم إلى الرسالة مع إبقاء الجملة سهلة القراءة.'],
  },
  {
    slug: 'js-conditionals', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Choose a result with a conditional', 'Choisir un résultat avec une condition', 'اختر النتيجة باستخدام شرط'],
    objective: ['Run a different branch when a value meets a clear condition.', 'Exécuter une branche différente lorsqu’une valeur satisfait une condition.', 'نفّذ فرعاً مختلفاً عندما تحقق القيمة شرطاً واضحاً.'],
    explanation: ['if runs its block when the expression is truthy. Use else for the alternative and keep each branch focused on one outcome.', 'if exécute son bloc si l’expression est vraie. Utilisez else pour l’alternative et gardez chaque branche ciblée.', 'ينفذ if كتلة الشيفرة إذا كان التعبير صادقاً. استخدم else للبديل واجعل كل فرع له نتيجة واحدة.'],
    code: `const seats = 2;
if (seats > 0) {
  console.log("Booking available");
} else {
  console.log("Join the waitlist");
}`,
    result: ['The available message prints because seats is greater than zero.', 'Le message de disponibilité s’affiche car seats est supérieur à zéro.', 'تظهر رسالة التوفر لأن seats أكبر من صفر.'],
    exercise: ['Add a third message for a fully booked event and test all branches.', 'Ajoutez un message complet et testez les trois branches.', 'أضف رسالة عند اكتمال الحجز واختبر الفروع الثلاثة.'],
  },
  {
    slug: 'js-comparisons', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Compare values without type surprises', 'Comparer des valeurs sans surprise de type', 'قارن القيم دون مفاجآت النوع'],
    objective: ['Use strict equality to compare both value and type.', 'Utiliser l’égalité stricte pour comparer la valeur et le type.', 'استخدم المساواة الصارمة لمقارنة القيمة والنوع.'],
    explanation: ['=== does not coerce values before comparing them, unlike ==. Use explicit conversion when needed, then compare the normalized values.', '=== compare sans conversion implicite, contrairement à ==. Convertissez explicitement avant la comparaison si besoin.', 'تقارن === دون تحويل ضمني بخلاف ==. حوّل القيمة صراحةً قبل المقارنة عند الحاجة.'],
    code: `const savedCount = 3;
const requestedCount = "3";
console.log(savedCount === Number(requestedCount));`,
    result: ['The expression is true after the string is explicitly converted to a number.', 'L’expression est vraie après conversion explicite de la chaîne en nombre.', 'يصبح التعبير صحيحاً بعد تحويل النص صراحةً إلى رقم.'],
    exercise: ['Compare an empty string and zero, then explain why strict equality matters.', 'Comparez une chaîne vide et zéro, puis expliquez l’intérêt de ===.', 'قارن نصاً فارغاً بالصفر واشرح أهمية ===.'],
  },
  {
    slug: 'js-boolean-logic', category: 'JavaScript', level: 'Intermediate', minutes: 5,
    title: ['Combine conditions with boolean logic', 'Combiner des conditions avec la logique booléenne', 'اجمع الشروط بالمنطق البولياني'],
    objective: ['Require more than one condition before enabling an action.', 'Exiger plusieurs conditions avant d’activer une action.', 'اشترط تحقق عدة شروط قبل تفعيل إجراء.'],
    explanation: ['&& requires both sides to be truthy, while || accepts either side. Negation with ! reverses a boolean. Keep compound conditions readable with named intermediate values.', '&& exige deux conditions vraies, || accepte l’une ou l’autre, et ! inverse un booléen. Nommez les conditions composées.', 'تتطلب && تحقق الطرفين، وتقبل || تحقق أحدهما، وتعكس ! القيمة المنطقية. سمِّ الشروط المركبة لتسهيل قراءتها.'],
    code: `const hasName = true;
const agreedToTerms = false;
const canContinue = hasName && agreedToTerms;`,
    result: ['canContinue is false until both required conditions are true.', 'canContinue reste faux tant que les deux conditions ne sont pas vraies.', 'تبقى canContinue خاطئة حتى يتحقق الشرطان.'],
    exercise: ['Add an alternative condition that allows a saved draft to continue.', 'Ajoutez une autre condition permettant de reprendre un brouillon enregistré.', 'أضف شرطاً بديلاً يسمح بمتابعة مسودة محفوظة.'],
  },
  {
    slug: 'js-array-filter', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Keep matching items with filter', 'Garder les éléments correspondants avec filter', 'احتفظ بالعناصر المطابقة باستخدام filter'],
    objective: ['Create a new list containing items that pass a test.', 'Créer une nouvelle liste avec les éléments qui passent un test.', 'أنشئ قائمة جديدة بالعناصر التي تحقق شرطاً.'],
    explanation: ['filter calls its callback for each item and keeps values when the callback returns true. It does not mutate the source array.', 'filter appelle son rappel pour chaque élément et conserve ceux qui renvoient true, sans modifier le tableau source.', 'تستدعي filter دالة لكل عنصر وتحتفظ بما يعيد true دون تغيير المصفوفة الأصلية.'],
    code: `const minutes = [4, 9, 6, 12];
const shortLessons = minutes.filter(value => value < 8);`,
    result: ['shortLessons is [4, 6] and minutes keeps all four values.', 'shortLessons vaut [4, 6] et minutes conserve ses quatre valeurs.', 'تصبح shortLessons هي [4, 6] وتبقى minutes بأربع قيم.'],
    exercise: ['Filter a list of lesson objects to keep only completed lessons.', 'Filtrez une liste de leçons pour ne garder que celles terminées.', 'صفِّ قائمة الدروس للاحتفاظ بالدروس المكتملة فقط.'],
  },
  {
    slug: 'js-array-find', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Find the first matching item', 'Trouver le premier élément correspondant', 'اعثر على أول عنصر مطابق'],
    objective: ['Retrieve one item from an array using a clear test.', 'Récupérer un élément avec un test explicite.', 'استرجع عنصراً من المصفوفة باستخدام شرط واضح.'],
    explanation: ['find returns the first item whose callback is true, or undefined if no item matches. Check for the missing case before reading properties from the result.', 'find renvoie le premier élément correspondant ou undefined. Vérifiez l’absence de résultat avant de lire ses propriétés.', 'تعيد find أول عنصر مطابق أو undefined. تحقق من وجود نتيجة قبل قراءة خصائصها.'],
    code: `const lessons = [{ slug: "html" }, { slug: "css" }];
const match = lessons.find(item => item.slug === "css");`,
    result: ['match is the object whose slug is "css".', 'match est l’objet dont le slug vaut "css".', 'تكون match الكائن الذي slug فيه يساوي "css".'],
    exercise: ['Search for a missing slug and handle the undefined result safely.', 'Cherchez un slug absent et gérez le résultat undefined.', 'ابحث عن slug غير موجود وتعامل بأمان مع undefined.'],
  },
  {
    slug: 'js-array-reduce', category: 'JavaScript', level: 'Advanced', minutes: 7,
    title: ['Summarize a list with reduce', 'Résumer une liste avec reduce', 'لخّص قائمة باستخدام reduce'],
    objective: ['Combine a collection into one total using an explicit initial value.', 'Combiner une collection en un total avec une valeur initiale explicite.', 'اجمع عناصر مجموعة في قيمة واحدة مع تحديد قيمة ابتدائية.'],
    explanation: ['reduce passes an accumulator through the array. Supplying an initial value makes the result predictable for empty arrays and keeps the accumulator type clear.', 'reduce fait passer un accumulateur dans le tableau. Une valeur initiale rend le résultat défini même si le tableau est vide.', 'تمرر reduce قيمة تراكمية عبر المصفوفة. تجعل القيمة الابتدائية النتيجة واضحة حتى للمصفوفة الفارغة.'],
    code: `const minutes = [4, 6, 8];
const total = minutes.reduce(
  (sum, value) => sum + value, 0
);`,
    result: ['total is 18, and an empty array would produce the initial value 0.', 'total vaut 18 et un tableau vide renverrait la valeur initiale 0.', 'تساوي total القيمة 18، وتعيد المصفوفة الفارغة القيمة الأولية 0.'],
    exercise: ['Reduce lesson objects into a count keyed by category.', 'Réduisez des objets leçon en un compteur par catégorie.', 'استخدم reduce لحساب عدد الدروس لكل فئة.'],
  },
  {
    slug: 'js-objects', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Group related values in an object', 'Regrouper des valeurs liées dans un objet', 'اجمع القيم المرتبطة في كائن'],
    objective: ['Represent one item with named properties instead of positional values.', 'Représenter un élément avec des propriétés nommées.', 'مثّل العنصر بخصائص مسماة بدلاً من قيم مرتبة.'],
    explanation: ['An object stores named properties. Dot notation works with known property names; bracket notation is useful when the key is stored in a variable.', 'Un objet stocke des propriétés nommées. Utilisez le point pour une clé connue et les crochets pour une clé dynamique.', 'يخزن الكائن خصائص مسماة. استخدم النقطة للمفتاح المعروف والأقواس للمفتاح المخزن في متغير.'],
    code: `const lesson = {
  title: "CSS Grid",
  minutes: 8,
};
console.log(lesson.title);`,
    result: ['The title property is read by its name and prints "CSS Grid".', 'La propriété title est lue par son nom et affiche "CSS Grid".', 'تُقرأ الخاصية title باسمها وتطبع "CSS Grid".'],
    exercise: ['Add a category property and read it with bracket notation using a variable key.', 'Ajoutez category et lisez-la avec une clé stockée dans une variable.', 'أضف خاصية category واقرأها بمفتاح مخزن في متغير.'],
  },
  {
    slug: 'js-destructuring', category: 'JavaScript', level: 'Intermediate', minutes: 5,
    title: ['Pick object properties with destructuring', 'Extraire des propriétés avec la décomposition', 'استخرج خصائص الكائن بالتفكيك'],
    objective: ['Read several named properties into local variables.', 'Lire plusieurs propriétés nommées dans des variables locales.', 'اقرأ عدة خصائص مسماة في متغيرات محلية.'],
    explanation: ['Object destructuring creates local bindings from property names. A colon can rename a binding, and a default value handles a missing property.', 'La décomposition crée des variables depuis les propriétés. Deux-points renomme une variable et une valeur par défaut gère une propriété absente.', 'ينشئ تفكيك الكائن متغيرات من أسماء الخصائص. تعيد النقطتان تسمية المتغير وتعالج القيمة الافتراضية الخاصية المفقودة.'],
    code: `const lesson = { title: "SVG paths", minutes: 8 };
const { title, minutes: readingTime } = lesson;`,
    result: ['title and readingTime hold the two selected property values.', 'title et readingTime contiennent les valeurs choisies.', 'يحتوي title وreadingTime على القيمتين المحددتين.'],
    exercise: ['Destructure a category and provide a fallback label when it is missing.', 'Extrayez une catégorie et prévoyez un libellé de secours.', 'فكك قيمة category وضع تسمية احتياطية عند غيابها.'],
  },
  {
    slug: 'js-default-parameters', category: 'JavaScript', level: 'Intermediate', minutes: 5,
    title: ['Set a useful default parameter', 'Définir un paramètre par défaut utile', 'حدد قيمة افتراضية مفيدة للمعامل'],
    objective: ['Let a function handle an omitted argument predictably.', 'Permettre à une fonction de gérer un argument omis de façon prévisible.', 'اجعل الدالة تتعامل مع وسيط محذوف بشكل متوقع.'],
    explanation: ['A default parameter is used when the argument is undefined. It is different from a fallback for every falsy value such as an empty string or zero.', 'Le paramètre par défaut s’applique si l’argument vaut undefined, pas pour toute valeur fausse comme "" ou 0.', 'يُستخدم المعامل الافتراضي عندما تكون القيمة undefined، لا لكل القيم غير الصادقة مثل النص الفارغ أو الصفر.'],
    code: `function greeting(name = "friend") {
  return \`Hello, \${name}!\`;
}
greeting();`,
    result: ['Calling greeting without an argument returns "Hello, friend!".', 'Sans argument, greeting renvoie "Hello, friend!".', 'تعيد greeting عند استدعائها دون وسيط "Hello, friend!".'],
    exercise: ['Add an optional language parameter with an English default.', 'Ajoutez un paramètre de langue facultatif avec anglais par défaut.', 'أضف معاملاً اختيارياً للغة واجعل الإنجليزية افتراضية.'],
  },
  {
    slug: 'js-loops', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Repeat a task with a counted loop', 'Répéter une tâche avec une boucle comptée', 'كرر مهمة باستخدام حلقة معدودة'],
    objective: ['Run a short block a known number of times.', 'Exécuter un bloc un nombre de fois connu.', 'نفّذ كتلة برمجية عدداً معروفاً من المرات.'],
    explanation: ['A for loop has initialization, a continuation condition, and an update. Check that the update moves toward a false condition so the loop eventually stops.', 'Une boucle for contient initialisation, condition et mise à jour. Vérifiez que la condition devient finalement fausse.', 'تتضمن حلقة for بدءاً وشرط استمرار وتحديثاً. تأكد من أن التحديث يجعل الشرط خاطئاً في النهاية.'],
    code: `for (let step = 1; step <= 3; step += 1) {
  console.log(\`Step \${step}\`);
}`,
    result: ['The console prints three numbered steps and the loop stops.', 'La console affiche trois étapes numérotées puis la boucle s’arrête.', 'تطبع وحدة التحكم ثلاث خطوات مرقمة ثم تتوقف الحلقة.'],
    exercise: ['Change the loop to count down from five to one without going below zero.', 'Faites un compte à rebours de cinq à un sans passer sous zéro.', 'عد تنازلياً من خمسة إلى واحد دون النزول تحت الصفر.'],
  },
  {
    slug: 'js-for-of', category: 'JavaScript', level: 'Beginner', minutes: 4,
    title: ['Read each item with for...of', 'Parcourir chaque élément avec for...of', 'اقرأ كل عنصر باستخدام for...of'],
    objective: ['Iterate over array values without managing an index manually.', 'Parcourir les valeurs sans gérer soi-même un index.', 'مرّر على قيم المصفوفة دون إدارة فهرس يدوياً.'],
    explanation: ['for...of reads each iterable value in order. Use it when you need the value itself; choose forEach or map when their specific return behavior better matches the task.', 'for...of lit chaque valeur itérable dans l’ordre. Utilisez-le pour la valeur, et map pour une transformation.', 'تقرأ for...of كل قيمة قابلة للتكرار بالترتيب. استخدمها للقيمة نفسها واختر map للتحويل.'],
    code: `const topics = ["HTML", "CSS", "SVG"];
for (const topic of topics) {
  console.log(topic);
}`,
    result: ['Each topic prints once in its original order.', 'Chaque sujet s’affiche une fois dans son ordre initial.', 'يُطبع كل موضوع مرة واحدة بترتيبه الأصلي.'],
    exercise: ['Loop over a list of lesson objects and print each title.', 'Parcourez une liste de leçons et affichez chaque titre.', 'مرّر على قائمة كائنات الدروس واطبع كل عنوان.'],
  },
  {
    slug: 'js-scope-closures', category: 'JavaScript', level: 'Advanced', minutes: 7,
    title: ['Keep private state in a closure', 'Garder un état privé dans une fermeture', 'احتفظ بحالة خاصة داخل الإغلاق'],
    objective: ['Return a function that remembers a value from its outer scope.', 'Renvoyer une fonction qui mémorise une valeur de sa portée externe.', 'أعد دالة تتذكر قيمة من النطاق الخارجي.'],
    explanation: ['A closure combines a function with the lexical environment where it was created. The returned function can keep access to a local binding after the outer call has finished.', 'Une fermeture associe une fonction à son environnement lexical. La fonction renvoyée garde accès aux variables locales.', 'يجمع الإغلاق الدالة ببيئتها المعجمية. وتظل الدالة المعادة قادرة على الوصول للمتغير المحلي.'],
    code: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const nextCount = makeCounter();`,
    result: ['Each call to nextCount increases the same private count.', 'Chaque appel à nextCount augmente le même compteur privé.', 'يزيد كل استدعاء لـ nextCount العداد الخاص نفسه.'],
    exercise: ['Create a closure that remembers a chosen prefix for later labels.', 'Créez une fermeture qui mémorise un préfixe pour les libellés.', 'أنشئ إغلاقاً يتذكر بادئة لاستخدامها لاحقاً في التسميات.'],
  },
  {
    slug: 'js-error-handling', category: 'JavaScript', level: 'Intermediate', minutes: 6,
    title: ['Handle a failure with try and catch', 'Gérer un échec avec try et catch', 'عالج الفشل باستخدام try وcatch'],
    objective: ['Show a useful fallback when an operation can throw an error.', 'Afficher une solution de repli lorsqu’une opération peut échouer.', 'اعرض بديلاً مفيداً عندما قد ترمي العملية خطأ.'],
    explanation: ['Put only the operation that may throw inside try. catch receives the error; use it to report or recover, not to silently hide a failure that should be fixed.', 'Placez dans try l’opération susceptible d’échouer. Utilisez catch pour signaler ou récupérer, pas pour masquer silencieusement le problème.', 'ضع العملية التي قد تفشل داخل try. استخدم catch للإبلاغ أو الاستعادة، لا لإخفاء مشكلة ينبغي إصلاحها.'],
    code: `try {
  JSON.parse("{ invalid }");
} catch (error) {
  console.error("Could not read settings", error);
}`,
    result: ['The parse failure is caught and reported instead of stopping the remaining flow.', 'L’échec d’analyse est intercepté et signalé au lieu d’interrompre le flux.', 'يُلتقط خطأ التحليل ويُبلّغ عنه بدلاً من إيقاف بقية التنفيذ.'],
    exercise: ['Show a default settings object after invalid JSON and keep the error visible during development.', 'Affichez des réglages par défaut après un JSON invalide et gardez l’erreur visible en développement.', 'اعرض إعدادات افتراضية بعد JSON غير صالح وأبقِ الخطأ ظاهراً أثناء التطوير.'],
  },
  {
    slug: 'js-json', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Convert data with JSON methods', 'Convertir les données avec les méthodes JSON', 'حوّل البيانات باستخدام دوال JSON'],
    objective: ['Serialize a plain data object and parse it back safely.', 'Sérialiser un objet de données simple puis le relire.', 'حوّل كائن بيانات عادياً إلى نص ثم حلله بأمان.'],
    explanation: ['JSON.stringify creates a JSON string and JSON.parse reads one. JSON supports data values, not functions or circular references; validate data from outside your program.', 'JSON.stringify crée une chaîne JSON et JSON.parse la lit. JSON n’accepte ni fonctions ni références circulaires ; validez les données externes.', 'تحول JSON.stringify البيانات إلى نص ويفك JSON.parse النص. لا يدعم JSON الدوال أو المراجع الدائرية؛ تحقق من البيانات الخارجية.'],
    code: `const settings = { theme: "dark", fontSize: 16 };
const saved = JSON.stringify(settings);
const restored = JSON.parse(saved);`,
    result: ['restored is a new object with the same supported property values.', 'restored est un nouvel objet contenant les mêmes valeurs compatibles.', 'يصبح restored كائناً جديداً بالقيم المدعومة نفسها.'],
    exercise: ['Round-trip an array of strings and handle a malformed stored value.', 'Convertissez un tableau de chaînes puis gérez une valeur enregistrée invalide.', 'حوّل مصفوفة نصوص ذهاباً وإياباً وتعامل مع قيمة مخزنة غير صالحة.'],
  },
  {
    slug: 'js-local-storage', category: 'JavaScript', level: 'Intermediate', minutes: 6,
    title: ['Persist a small preference in the browser', 'Enregistrer une préférence dans le navigateur', 'احفظ تفضيلاً صغيراً في المتصفح'],
    objective: ['Save a non-sensitive string and restore it on the next visit.', 'Enregistrer une chaîne non sensible puis la restaurer à la visite suivante.', 'احفظ نصاً غير حساس واستعده في الزيارة التالية.'],
    explanation: ['localStorage stores strings for the current origin. Convert structured values to JSON and handle unavailable storage; never store passwords, tokens, or other secrets there.', 'localStorage stocke des chaînes pour une origine. Convertissez les objets en JSON et gérez son indisponibilité ; n’y placez aucun secret.', 'يخزن localStorage نصوصاً للنطاق الحالي. حوّل القيم المركبة إلى JSON وتعامل مع تعذره؛ لا تحفظ كلمات مرور أو أسراراً فيه.'],
    code: `try {
  localStorage.setItem("theme", "dark");
  const theme = localStorage.getItem("theme");
} catch (error) {
  console.warn("Storage is unavailable");
}`,
    result: ['The theme preference can be read later in the same browser origin.', 'La préférence de thème peut être relue sur la même origine.', 'يمكن قراءة تفضيل المظهر لاحقاً ضمن النطاق نفسه.'],
    exercise: ['Save a completed lesson slug and restore it without storing any personal data.', 'Enregistrez le slug d’une leçon terminée sans donnée personnelle.', 'احفظ slug لدرس مكتمل واستعده دون تخزين بيانات شخصية.'],
  },
  {
    slug: 'js-dom-query', category: 'JavaScript', level: 'Beginner', minutes: 5,
    title: ['Select elements from the document', 'Sélectionner des éléments du document', 'حدّد عناصر من المستند'],
    objective: ['Find one element or a set of matching elements by selector.', 'Trouver un élément ou un ensemble par sélecteur.', 'اعثر على عنصر أو مجموعة عناصر باستخدام محدد.'],
    explanation: ['querySelector returns the first match or null; querySelectorAll returns a static NodeList. Check for a missing element before changing it, especially when scripts load on several pages.', 'querySelector renvoie le premier résultat ou null ; querySelectorAll renvoie un NodeList statique. Vérifiez l’absence de résultat avant de modifier.', 'تعيد querySelector أول تطابق أو null، وتعطي querySelectorAll قائمة ثابتة. تحقق من وجود العنصر قبل تعديله.'],
    code: `const title = document.querySelector("h1");
const links = document.querySelectorAll("nav a");
console.log(links.length);`,
    result: ['title references the first heading and links contains the matching navigation anchors.', 'title référence le premier titre et links contient les liens de navigation.', 'يشير title إلى أول عنوان ويحتوي links على روابط التنقل المطابقة.'],
    exercise: ['Select every button and add a class only when the list is not empty.', 'Sélectionnez les boutons et ajoutez une classe uniquement si la liste n’est pas vide.', 'حدّد كل الأزرار وأضف فئة فقط عندما لا تكون القائمة فارغة.'],
  },
  {
    slug: 'js-dom-create', category: 'JavaScript', level: 'Intermediate', minutes: 6,
    title: ['Create DOM content with textContent', 'Créer du contenu DOM avec textContent', 'أنشئ محتوى DOM باستخدام textContent'],
    objective: ['Build a new element without parsing user-provided text as HTML.', 'Créer un élément sans interpréter le texte saisi comme HTML.', 'أنشئ عنصراً دون تفسير نص المستخدم كـ HTML.'],
    explanation: ['createElement makes a node and textContent sets plain text. append adds it to the document. This avoids treating untrusted text as markup, unlike assigning it to innerHTML.', 'createElement crée un nœud et textContent définit du texte brut. append l’ajoute sans interpréter les données comme du HTML.', 'ينشئ createElement عقدة ويحدد textContent نصاً عادياً. يضيفها append دون تفسير مدخل غير موثوق كعلامات HTML.'],
    code: `const item = document.createElement("li");
item.textContent = "Practice semantic HTML";
document.querySelector("#topics").append(item);`,
    result: ['A list item is added with its text treated as text, not markup.', 'Un élément de liste est ajouté et son contenu reste du texte brut.', 'يضاف عنصر قائمة ويظل محتواه نصاً عادياً لا علامات HTML.'],
    exercise: ['Create a status paragraph from a message value using textContent.', 'Créez un paragraphe d’état à partir d’un message avec textContent.', 'أنشئ فقرة حالة من رسالة باستخدام textContent.'],
  },
  {
    slug: 'js-event-delegation', category: 'JavaScript', level: 'Advanced', minutes: 7,
    title: ['Handle repeated controls with event delegation', 'Gérer des contrôles répétés par délégation d’événements', 'عالج العناصر المتكررة بتفويض الأحداث'],
    objective: ['Listen on a stable parent and identify the activated child control.', 'Écouter un parent stable et identifier le contrôle activé.', 'استمع إلى عنصر أب ثابت وحدد العنصر الفرعي الذي تم تفعيله.'],
    explanation: ['Events bubble from many child controls to a parent. Check that the target is an Element, find a matching control with closest, and ensure it belongs to the listener before acting.', 'Les événements remontent des enfants au parent. Vérifiez la cible, trouvez le contrôle avec closest et confirmez son appartenance.', 'تصعد الأحداث من العناصر الفرعية إلى الأب. تحقق من target واستخدم closest وتأكد من أن العنصر يتبع للأب.'],
    code: `list.addEventListener("click", event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest("[data-remove]");
  if (button && list.contains(button)) removeItem(button);
});`,
    result: ['One listener handles current and newly added remove buttons safely.', 'Un seul écouteur gère les boutons présents et ajoutés ensuite.', 'يعالج مستمع واحد أزرار الحذف الحالية والجديدة بأمان.'],
    exercise: ['Delegate a selection action from a list and ignore clicks outside its items.', 'Déléguez une sélection depuis la liste et ignorez les clics extérieurs.', 'فوّض إجراء التحديد إلى القائمة وتجاهل النقرات خارج عناصرها.'],
  },
  {
    slug: 'js-form-submit', category: 'JavaScript', level: 'Intermediate', minutes: 6,
    title: ['Read form values at submission', 'Lire les valeurs d’un formulaire à l’envoi', 'اقرأ قيم النموذج عند الإرسال'],
    objective: ['Use the submit event and FormData to handle a small form.', 'Utiliser l’événement submit et FormData pour traiter un formulaire.', 'استخدم حدث submit وFormData لمعالجة نموذج صغير.'],
    explanation: ['Listen to the form submit event rather than a button click so keyboard and other submit methods work. preventDefault stops navigation when your client-side flow should handle the data.', 'Écoutez submit sur le formulaire afin de prendre en charge le clavier. preventDefault bloque la navigation si le traitement reste côté client.', 'استمع إلى submit على النموذج لدعم لوحة المفاتيح. يمنع preventDefault الانتقال عندما تتم المعالجة محلياً.'],
    code: `form.addEventListener("submit", event => {
  event.preventDefault();
  const values = new FormData(form);
  console.log(values.get("email"));
});`,
    result: ['The email field is read when the form is submitted by button or keyboard.', 'Le champ email est lu lors d’un envoi par bouton ou clavier.', 'تُقرأ قيمة البريد عند الإرسال بالزر أو لوحة المفاتيح.'],
    exercise: ['Show a status message after validation and keep the message associated with the form.', 'Affichez un état après validation et associez-le au formulaire.', 'اعرض رسالة حالة بعد التحقق واربطها بالنموذج.'],
  },
  {
    slug: 'js-fetch-basics', category: 'JavaScript', level: 'Intermediate', minutes: 7,
    title: ['Check a fetch response before using it', 'Vérifier la réponse fetch avant de l’utiliser', 'تحقق من استجابة fetch قبل استخدامها'],
    objective: ['Request JSON and treat HTTP errors separately from network errors.', 'Demander du JSON et distinguer les erreurs HTTP des erreurs réseau.', 'اطلب JSON وميّز أخطاء HTTP عن أخطاء الشبكة.'],
    explanation: ['fetch rejects for some network failures, but an HTTP 404 still resolves to a Response. Check response.ok before parsing and show a useful fallback when the request cannot be completed.', 'fetch échoue pour certaines erreurs réseau, mais une réponse HTTP 404 est résolue. Vérifiez response.ok avant l’analyse.', 'يرفض fetch بعض أخطاء الشبكة، لكن استجابة HTTP 404 تُعاد كـ Response. افحص response.ok قبل التحليل.'],
    code: `const response = await fetch("/lessons.json");
if (!response.ok) throw new Error("Request failed");
const lessons = await response.json();`,
    result: ['A non-success status becomes an explicit error before the body is treated as lesson data.', 'Un statut non valide devient une erreur avant de lire les données.', 'تتحول الحالة غير الناجحة إلى خطأ قبل اعتبار المحتوى بيانات دروس.'],
    exercise: ['Handle the error with a visible retry message and avoid showing a blank result.', 'Gérez l’erreur avec un message de nouvelle tentative plutôt qu’un résultat vide.', 'عالج الخطأ برسالة إعادة محاولة مرئية بدلاً من نتيجة فارغة.'],
  },
  {
    slug: 'js-async-await', category: 'JavaScript', level: 'Intermediate', minutes: 6,
    title: ['Read asynchronous code with async and await', 'Lire le code asynchrone avec async et await', 'اقرأ الشيفرة غير المتزامنة باستخدام async وawait'],
    objective: ['Wait for a promise result inside an asynchronous function.', 'Attendre le résultat d’une promesse dans une fonction asynchrone.', 'انتظر نتيجة الوعد داخل دالة غير متزامنة.'],
    explanation: ['An async function always returns a promise. await pauses that function until its promise settles, and try/catch can handle a rejection without blocking the browser thread.', 'Une fonction async renvoie toujours une promesse. await attend son résultat et try/catch gère un rejet sans bloquer le navigateur.', 'تعيد دالة async وعداً دائماً. ينتظر await نتيجته ويعالج try/catch الرفض دون حجب المتصفح.'],
    code: `async function loadTopics() {
  try {
    const response = await fetch("/topics.json");
    return await response.json();
  } catch (error) {
    return [];
  }
}`,
    result: ['The function returns a promise that resolves to parsed topics or the fallback list.', 'La fonction renvoie une promesse avec les sujets analysés ou la liste de secours.', 'تعيد الدالة وعداً بالموضوعات المحللة أو بقائمة احتياطية.'],
    exercise: ['Add a response.ok check and show an error state instead of silently returning an empty list.', 'Ajoutez response.ok et affichez une erreur au lieu d’une liste vide silencieuse.', 'أضف فحص response.ok واعرض حالة خطأ بدلاً من قائمة فارغة صامتة.'],
  },
  {
    slug: 'js-promises-all', category: 'JavaScript', level: 'Advanced', minutes: 6,
    title: ['Wait for independent promises together', 'Attendre ensemble des promesses indépendantes', 'انتظر عدة وعود مستقلة معاً'],
    objective: ['Run independent asynchronous requests concurrently with Promise.all.', 'Lancer des requêtes indépendantes en parallèle avec Promise.all.', 'نفّذ الطلبات غير المرتبطة بالتوازي باستخدام Promise.all.'],
    explanation: ['Promise.all resolves when every input resolves and rejects when one rejects. Use it for independent work; use allSettled when every outcome should be collected even after a failure.', 'Promise.all se résout quand toutes les tâches réussissent et échoue si l’une échoue. Utilisez allSettled pour récupérer chaque résultat.', 'تنجح Promise.all عند نجاح الجميع وترفض عند فشل واحد. استخدم allSettled لجمع كل النتائج رغم الإخفاق.'],
    code: `const [profile, lessons] = await Promise.all([
  fetch("/profile.json").then(checkJson),
  fetch("/lessons.json").then(checkJson),
]);`,
    result: ['Both independent responses are awaited as one operation.', 'Les deux réponses indépendantes sont attendues ensemble.', 'تُنتظر الاستجابتان المستقلتان كعملية واحدة.'],
    exercise: ['Choose allSettled for optional data and report which request failed.', 'Utilisez allSettled pour les données facultatives et signalez la requête échouée.', 'استخدم allSettled للبيانات الاختيارية وحدد الطلب الذي فشل.'],
  },
  {
    slug: 'js-modules', category: 'JavaScript', level: 'Intermediate', minutes: 5,
    title: ['Split code into JavaScript modules', 'Séparer le code en modules JavaScript', 'قسّم الشيفرة إلى وحدات JavaScript'],
    objective: ['Export a focused helper and import it where it is used.', 'Exporter un utilitaire ciblé et l’importer là où il sert.', 'صدّر دالة مساعدة مركزة واستوردها حيث تستخدم.'],
    explanation: ['ES modules make dependencies explicit. Export named values from one file and import them with matching names; module scripts are deferred and use strict mode by default.', 'Les modules ES rendent les dépendances explicites. Exportez des valeurs nommées et importez-les avec le même nom.', 'توضح وحدات ES الاعتماديات. صدّر قيماً مسماة واستوردها بالأسماء نفسها؛ وتعمل الوحدات بوضع صارم.'],
    code: `// format.js
export function formatMinutes(value) {
  return \`\${value} min\`;
}
// app.js
import { formatMinutes } from "./format.js";`,
    result: ['The app module can reuse one named formatter without copying its implementation.', 'Le module app réutilise un formateur nommé sans recopier son code.', 'تعيد وحدة app استخدام منسق مسمى دون نسخ تنفيذه.'],
    exercise: ['Move a second helper into the module and import only the function the page needs.', 'Déplacez un second utilitaire et n’importez que la fonction utile à la page.', 'انقل دالة مساعدة ثانية واستورد ما تحتاجه الصفحة فقط.'],
  },
  {
    slug: 'js-debounce', category: 'JavaScript', level: 'Advanced', minutes: 7,
    title: ['Debounce a fast stream of input events', 'Temporiser une série rapide d’événements', 'أخّر معالجة سيل سريع من أحداث الإدخال'],
    objective: ['Run an expensive search after typing pauses instead of on every keystroke.', 'Lancer une recherche coûteuse après une pause plutôt qu’à chaque touche.', 'نفّذ البحث المكلف بعد توقف الكتابة بدلاً من كل ضغطة.'],
    explanation: ['Debounce resets a timer after each call and runs the latest callback after the quiet period. Keep the delay short enough to feel responsive and cancel pending work when a view is removed.', 'Le debounce réinitialise un minuteur et exécute le dernier rappel après une pause. Gardez un délai court et annulez le travail devenu inutile.', 'يعيد debounce ضبط المؤقت وينفذ آخر دالة بعد توقف الإدخال. اجعل التأخير قصيراً وألغِ العمل عند إزالة الصفحة.'],
    code: `function debounce(callback, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), delay);
  };
}`,
    result: ['A burst of calls schedules one callback after the final pause.', 'Une série d’appels programme un seul rappel après la pause finale.', 'تجدول سلسلة الاستدعاءات تنفيذاً واحداً بعد التوقف الأخير.'],
    exercise: ['Use the helper for a search field and clear the timer when its component unmounts.', 'Utilisez-le pour la recherche et annulez le minuteur au démontage du composant.', 'استخدمها لحقل البحث وألغِ المؤقت عند إزالة العنصر.'],
  },
  {
    slug: 'svg-circle-rectangle', category: 'SVG', level: 'Beginner', minutes: 4,
    title: ['Draw basic circles and rectangles', 'Dessiner des cercles et rectangles simples', 'ارسم دوائر ومستطيلات أساسية'],
    objective: ['Combine common SVG shape elements inside one coordinate space.', 'Combiner des formes SVG courantes dans un même espace.', 'اجمع أشكال SVG شائعة داخل مساحة إحداثيات واحدة.'],
    explanation: ['circle uses a center and radius; rect uses a starting corner, width, and height. Shape coordinates are interpreted inside the parent svg viewBox.', 'circle utilise un centre et un rayon ; rect un coin, une largeur et une hauteur. Les coordonnées suivent le viewBox.', 'يستخدم circle مركزاً ونصف قطر، ويستخدم rect زاوية وعرضاً وارتفاعاً. تتبع الإحداثيات viewBox.'],
    code: `<svg viewBox="0 0 120 70" aria-hidden="true">
  <rect x="4" y="4" width="112" height="62" rx="8" />
  <circle cx="34" cy="35" r="12" />
</svg>`,
    result: ['The rectangle and circle scale together as one vector image.', 'Le rectangle et le cercle sont redimensionnés ensemble.', 'يتحجم المستطيل والدائرة معاً كصورة متجهة واحدة.'],
    exercise: ['Add a second circle and set a different radius and center point.', 'Ajoutez un cercle avec un autre rayon et un autre centre.', 'أضف دائرة ثانية بنصف قطر ومركز مختلفين.'],
  },
  {
    slug: 'svg-lines-polylines', category: 'SVG', level: 'Beginner', minutes: 5,
    title: ['Connect points with lines and polylines', 'Relier des points avec line et polyline', 'صِل النقاط باستخدام line وpolyline'],
    objective: ['Draw separate or connected straight segments with SVG coordinates.', 'Tracer des segments séparés ou connectés avec des coordonnées SVG.', 'ارسم مقاطع مستقيمة منفصلة أو متصلة بإحداثيات SVG.'],
    explanation: ['line connects two endpoints, while polyline connects a sequence of points. Set fill="none" for an open outline so the browser does not fill an unintended area.', 'line relie deux extrémités et polyline plusieurs points. Utilisez fill="none" pour un contour ouvert.', 'يربط line نقطتين وتربط polyline سلسلة نقاط. استخدم fill="none" للمسار المفتوح كي لا يُملأ.'],
    code: `<svg viewBox="0 0 100 60">
  <polyline points="5,50 30,12 55,38 90,8"
    fill="none" stroke="currentColor" stroke-width="4" />
</svg>`,
    result: ['Four coordinate pairs form a single connected line.', 'Quatre paires de coordonnées forment une ligne connectée.', 'تشكّل أربعة أزواج من الإحداثيات خطاً متصلاً واحداً.'],
    exercise: ['Add a point to create a shallow valley and keep the line open.', 'Ajoutez un point pour créer un creux sans fermer la ligne.', 'أضف نقطة لإنشاء انخفاض بسيط مع إبقاء الخط مفتوحاً.'],
  },
  {
    slug: 'svg-fill-stroke', category: 'SVG', level: 'Beginner', minutes: 4,
    title: ['Separate SVG fill from stroke', 'Séparer le remplissage du contour SVG', 'افصل تعبئة SVG عن حدوده'],
    objective: ['Control an SVG shape’s interior and outline independently.', 'Contrôler indépendamment l’intérieur et le contour d’une forme.', 'تحكم بشكل مستقل في داخل الشكل وحدوده.'],
    explanation: ['fill paints the interior and stroke paints the outline. currentColor lets the graphic inherit the surrounding text color; stroke-width controls outline thickness.', 'fill colore l’intérieur et stroke le contour. currentColor hérite de la couleur du texte environnant.', 'تلون fill الداخل وstroke الحدود. يرث currentColor لون النص المحيط ويحدد stroke-width سماكة الحد.'],
    code: `<svg viewBox="0 0 80 80">
  <circle cx="40" cy="40" r="28"
    fill="none" stroke="currentColor" stroke-width="4" />
</svg>`,
    result: ['The circle has a visible outline and a transparent center.', 'Le cercle a un contour visible et un centre transparent.', 'للدائرة حد مرئي ومركز شفاف.'],
    exercise: ['Add a fill color and check that the stroke stays visible in dark mode.', 'Ajoutez une couleur de remplissage et vérifiez le contour en mode sombre.', 'أضف لون تعبئة وتأكد من وضوح الحد في الوضع الداكن.'],
  },
  {
    slug: 'svg-groups', category: 'SVG', level: 'Intermediate', minutes: 5,
    title: ['Organize related SVG shapes in a group', 'Organiser des formes SVG dans un groupe', 'نظّم أشكال SVG المرتبطة داخل مجموعة'],
    objective: ['Apply shared attributes to related child shapes.', 'Appliquer des attributs communs à des formes associées.', 'طبّق خصائص مشتركة على أشكال مترابطة.'],
    explanation: ['The g element groups shapes and can pass inherited presentation attributes to its children. Use transform to move or scale a group as one unit.', 'g regroupe les formes et transmet des attributs de présentation. transform déplace ou redimensionne l’ensemble.', 'يجمع g الأشكال ويرث الأبناء بعض خصائص العرض. يحرّك transform المجموعة أو يغير حجمها كوحدة.'],
    code: `<svg viewBox="0 0 100 70">
  <g fill="none" stroke="currentColor" stroke-width="3">
    <circle cx="30" cy="35" r="18" />
    <circle cx="70" cy="35" r="18" />
  </g>
</svg>`,
    result: ['Both circles share the same outline style from their parent group.', 'Les deux cercles partagent le style de contour du groupe.', 'تتشارك الدائرتان نمط الحدود الموروث من المجموعة.'],
    exercise: ['Move both shapes together with a transform on the group.', 'Déplacez les deux formes avec un transform appliqué au groupe.', 'حرّك الشكلين معاً باستخدام transform على المجموعة.'],
  },
  {
    slug: 'svg-aspect-ratio', category: 'SVG', level: 'Intermediate', minutes: 5,
    title: ['Preserve an SVG drawing’s proportions', 'Conserver les proportions d’un dessin SVG', 'حافظ على تناسب رسم SVG'],
    objective: ['Choose how a viewBox fits into an image with a different ratio.', 'Choisir comment un viewBox s’adapte à une image de ratio différent.', 'اختر طريقة ملاءمة viewBox لصورة ذات نسبة مختلفة.'],
    explanation: ['preserveAspectRatio controls alignment and whether the drawing fits inside or fills its viewport. The default meets the whole drawing without distortion; cropping is a deliberate alternative.', 'preserveAspectRatio définit l’alignement et l’ajustement. Le comportement par défaut conserve tout le dessin sans le déformer.', 'يتحكم preserveAspectRatio بالمحاذاة والملاءمة. يحافظ السلوك الافتراضي على الرسم كله دون تشويه.'],
    code: `<svg viewBox="0 0 160 90"
  preserveAspectRatio="xMidYMid meet">
  <rect width="160" height="90" rx="10" />
</svg>`,
    result: ['The full drawing stays visible and keeps its original proportions.', 'Le dessin reste entièrement visible et garde ses proportions.', 'يبقى الرسم ظاهراً بالكامل ويحافظ على تناسبه الأصلي.'],
    exercise: ['Try xMidYMid slice and note which edges are cropped in a square box.', 'Testez xMidYMid slice et observez les bords coupés dans un carré.', 'جرّب xMidYMid slice ولاحظ الحواف المقصوصة داخل مربع.'],
  },
  {
    slug: 'svg-accessible-name', category: 'SVG', level: 'Intermediate', minutes: 5,
    title: ['Give meaningful inline SVG an accessible name', 'Nommer un SVG significatif pour l’accessibilité', 'امنح SVG مهماً اسماً متاحاً'],
    objective: ['Expose a concise name for an informative inline illustration.', 'Fournir un nom concis à une illustration informative intégrée.', 'وفّر اسماً موجزاً لرسم توضيحي مهم مضمّن.'],
    explanation: ['Use title with aria-labelledby for a meaningful inline SVG, or mark a decorative icon aria-hidden. Avoid announcing every path as separate content.', 'Utilisez title avec aria-labelledby pour un SVG informatif, ou aria-hidden pour un décoratif.', 'استخدم title مع aria-labelledby لـ SVG المهم، أو aria-hidden للزخرفي. تجنب إعلان كل path منفرداً.'],
    code: `<svg viewBox="0 0 40 40" role="img"
  aria-labelledby="chart-title">
  <title id="chart-title">Sales rise through spring</title>
  <path d="M4 32 L15 24 L25 27 L36 8" />
</svg>`,
    result: ['Assistive technology can announce one useful description for the graphic.', 'Les technologies d’assistance annoncent une description utile du dessin.', 'تستطيع التقنيات المساعدة إعلان وصف واحد مفيد للرسم.'],
    exercise: ['Mark a nearby decorative icon as hidden from assistive technology.', 'Masquez une icône décorative proche aux technologies d’assistance.', 'أخفِ أيقونة زخرفية مجاورة عن التقنيات المساعدة.'],
  },
  {
    slug: 'svg-gradients', category: 'SVG', level: 'Advanced', minutes: 6,
    title: ['Define and reuse an SVG gradient', 'Définir et réutiliser un dégradé SVG', 'عرّف تدرج SVG وأعد استخدامه'],
    objective: ['Create a gradient in defs and reference it from a shape.', 'Créer un dégradé dans defs et le référencer depuis une forme.', 'أنشئ تدرجاً داخل defs واربطه بشكل.'],
    explanation: ['defs stores reusable graphical resources that are not drawn on their own. A gradient id can be referenced with url(#id); keep ids unique within the document.', 'defs conserve des ressources réutilisables non dessinées seules. Un dégradé se référence avec url(#id) et un identifiant unique.', 'يحفظ defs موارد قابلة لإعادة الاستخدام لا تُرسم وحدها. يُشار إلى التدرج عبر url(#id) مع معرّف فريد.'],
    code: `<svg viewBox="0 0 100 60">
  <defs><linearGradient id="sunset">
    <stop offset="0" stop-color="#efb27c" />
    <stop offset="1" stop-color="#246b5b" />
  </linearGradient></defs>
  <circle cx="50" cy="30" r="25" fill="url(#sunset)" />
</svg>`,
    result: ['The circle uses the two color stops defined once in defs.', 'Le cercle utilise les deux couleurs définies une fois dans defs.', 'تستخدم الدائرة نقطتي اللون المعرفتين مرة واحدة في defs.'],
    exercise: ['Add a middle color stop and verify that its offset is between zero and one.', 'Ajoutez une couleur intermédiaire avec un offset compris entre zéro et un.', 'أضف لوناً وسطياً وتأكد أن offset يقع بين الصفر والواحد.'],
  },
  {
    slug: 'svg-symbol-use', category: 'SVG', level: 'Advanced', minutes: 6,
    title: ['Reuse a graphic with symbol and use', 'Réutiliser un dessin avec symbol et use', 'أعد استخدام رسم عبر symbol وuse'],
    objective: ['Define a graphic once and render it at multiple places.', 'Définir un dessin une fois et l’afficher à plusieurs endroits.', 'عرّف رسماً مرة واحدة واعرضه في مواضع متعددة.'],
    explanation: ['symbol stores a reusable drawing and use references its id. Provide suitable accessible text at the instance when the symbol communicates information, and keep the viewBox coordinates intentional.', 'symbol conserve un dessin réutilisable et use référence son id. Ajoutez un texte alternatif à chaque instance informative.', 'يحفظ symbol رسماً قابلاً لإعادة الاستخدام ويستدعيه use عبر id. أضف وصفاً مناسباً لكل نسخة مهمة.'],
    code: `<svg viewBox="0 0 100 40">
  <symbol id="star" viewBox="0 0 20 20">
    <path d="M10 1 12 7 19 7 13 11 15 19 10 14 5 19 7 11 1 7 8 7Z" />
  </symbol>
  <use href="#star" x="8" width="20" height="20" />
</svg>`,
    result: ['The symbol definition is reused without duplicating its path data.', 'Le symbole est réutilisé sans dupliquer les données du tracé.', 'يُعاد استخدام الرمز دون تكرار بيانات المسار.'],
    exercise: ['Render the same symbol a second time at another x coordinate.', 'Affichez une seconde instance du symbole à une autre coordonnée x.', 'اعرض نسخة ثانية من الرمز عند إحداثي x مختلف.'],
  },
  {
    slug: 'web-url-parts', category: 'Web Fundamentals', level: 'Beginner', minutes: 5,
    title: ['Read the parts of a web address', 'Lire les parties d’une adresse web', 'اقرأ أجزاء عنوان الويب'],
    objective: ['Identify a URL’s scheme, host, path, query, and fragment.', 'Identifier le schéma, l’hôte, le chemin, la requête et le fragment.', 'حدد المخطط والمضيف والمسار والاستعلام والجزء في URL.'],
    explanation: ['The scheme describes how to access a resource, the host identifies a server, and the path locates a resource. Query parameters carry additional data; a fragment points within a page.', 'Le schéma décrit l’accès, l’hôte le serveur, le chemin la ressource, query des paramètres et le fragment une partie de page.', 'يصف المخطط طريقة الوصول، ويحدد المضيف الخادم، ويحدد المسار المورد. تحمل query بيانات إضافية ويشير fragment إلى جزء داخل الصفحة.'],
    code: `https://example.org/guide?level=2#examples
scheme: https
host: example.org
path: /guide`,
    result: ['The address can be separated into protocol, server, and resource location.', 'L’adresse se sépare en protocole, serveur et emplacement de ressource.', 'يمكن تقسيم العنوان إلى بروتوكول وخادم وموقع المورد.'],
    exercise: ['Add a query parameter and fragment to a local lesson URL and identify each part.', 'Ajoutez un paramètre et un fragment à une URL locale puis identifiez-les.', 'أضف وسيط query وfragment إلى رابط درس محلي وحدد أجزاءه.'],
  },
  {
    slug: 'web-http-methods', category: 'Web Fundamentals', level: 'Beginner', minutes: 5,
    title: ['Match common HTTP methods to intent', 'Associer les méthodes HTTP à leur intention', 'طابق طرق HTTP مع الغرض منها'],
    objective: ['Describe when a browser or client uses GET, POST, or DELETE.', 'Décrire l’usage de GET, POST et DELETE.', 'اشرح متى يستخدم العميل GET أو POST أو DELETE.'],
    explanation: ['GET retrieves a representation, POST submits data for processing, and DELETE requests removal of a resource. A method describes intent; the server decides whether the request is authorized and supported.', 'GET récupère une ressource, POST soumet des données et DELETE demande une suppression. Le serveur vérifie les droits et la prise en charge.', 'يجلب GET مورداً ويرسل POST بيانات للمعالجة ويطلب DELETE إزالة مورد. يحدد الخادم الصلاحية والدعم.'],
    code: `GET /lessons
POST /feedback
DELETE /saved-items/42`,
    result: ['Each request communicates a different intended action to the server.', 'Chaque requête transmet une intention différente au serveur.', 'يوضح كل طلب إجراءً مقصوداً مختلفاً للخادم.'],
    exercise: ['Choose a method for reading a profile and another for updating its settings.', 'Choisissez une méthode pour lire un profil et une autre pour modifier ses réglages.', 'اختر طريقة لقراءة ملف مستخدم وأخرى لتحديث إعداداته.'],
  },
  {
    slug: 'web-status-codes', category: 'Web Fundamentals', level: 'Beginner', minutes: 5,
    title: ['Interpret common HTTP status codes', 'Interpréter des codes HTTP courants', 'فسّر رموز HTTP الشائعة'],
    objective: ['Use the response status to understand whether a request succeeded.', 'Utiliser le statut pour savoir si une requête a réussi.', 'استخدم رمز الاستجابة لمعرفة نجاح الطلب.'],
    explanation: ['2xx indicates success, 3xx a redirect, 4xx a client-side problem, and 5xx a server-side problem. The exact status gives more detail; an error page should still explain a useful next step.', '2xx indique un succès, 3xx une redirection, 4xx un problème client et 5xx un problème serveur. Le statut précis apporte plus de contexte.', 'تشير 2xx إلى النجاح و3xx إلى إعادة توجيه و4xx إلى مشكلة عميل و5xx إلى مشكلة خادم. يوضح الرمز الدقيق التفاصيل.'],
    code: `200  OK
301  Moved Permanently
404  Not Found
500  Internal Server Error`,
    result: ['A status code summarizes the broad outcome of an HTTP response.', 'Le code résume le résultat général de la réponse HTTP.', 'يلخص رمز الحالة النتيجة العامة لاستجابة HTTP.'],
    exercise: ['Open DevTools Network and compare a successful page with a missing path.', 'Comparez dans Network une page réussie et un chemin absent.', 'قارن في Network بين صفحة ناجحة ومسار غير موجود.'],
  },
  {
    slug: 'web-request-headers', category: 'Web Fundamentals', level: 'Intermediate', minutes: 5,
    title: ['Use headers to describe a response', 'Utiliser les en-têtes pour décrire une réponse', 'استخدم الترويسات لوصف الاستجابة'],
    objective: ['Recognize how headers describe content and caching behavior.', 'Reconnaître comment les en-têtes décrivent le contenu et son cache.', 'تعرّف كيف تصف الترويسات المحتوى وسلوك التخزين المؤقت.'],
    explanation: ['Headers carry metadata separate from the response body. Content-Type identifies the representation, while cache-related headers guide reuse; do not assume a header alone proves the body is valid.', 'Les en-têtes portent des métadonnées hors du corps. Content-Type décrit la représentation et les en-têtes cache sa réutilisation.', 'تحمل الترويسات بيانات وصفية منفصلة عن الجسم. يحدد Content-Type الصيغة وتوجه ترويسات cache إعادة الاستخدام.'],
    code: `HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: max-age=300`,
    result: ['The response is described as JSON and may be reused for five minutes.', 'La réponse est JSON et peut être réutilisée pendant cinq minutes.', 'توصف الاستجابة بأنها JSON ويمكن إعادة استخدامها لخمس دقائق.'],
    exercise: ['Inspect a document response and note its content type and cache policy.', 'Inspectez une réponse de document et notez son type et sa politique de cache.', 'افحص استجابة مستند وسجل نوعها وسياسة cache.'],
  },
  {
    slug: 'web-same-origin', category: 'Web Fundamentals', level: 'Intermediate', minutes: 7,
    title: ['Understand the same-origin boundary', 'Comprendre la limite de même origine', 'افهم حدود الأصل الواحد'],
    objective: ['Explain why a page cannot freely read every cross-origin response.', 'Expliquer pourquoi une page ne peut pas lire librement toute réponse externe.', 'اشرح لماذا لا تستطيع الصفحة قراءة كل استجابة خارجية بحرية.'],
    explanation: ['An origin is the combination of scheme, host, and port. The same-origin policy limits how scripts access another origin; a server may allow specific reads with CORS response headers.', 'Une origine combine schéma, hôte et port. La politique de même origine limite l’accès ; CORS permet des autorisations explicites du serveur.', 'يتكون الأصل من المخطط والمضيف والمنفذ. تقيد سياسة الأصل الواحد الوصول، ويمكن للخادم منح استثناءات محددة عبر CORS.'],
    code: `https://learn.example
https://api.example

// Different host: cross-origin
// The API must allow the page with CORS.`,
    result: ['The browser distinguishes origins and enforces the server’s CORS response.', 'Le navigateur distingue les origines et applique la réponse CORS du serveur.', 'يميّز المتصفح بين الأصول ويطبق استجابة CORS من الخادم.'],
    exercise: ['Compare two addresses that differ only by scheme, port, or host and decide whether they share an origin.', 'Comparez deux adresses différant par schéma, port ou hôte et déterminez leur origine.', 'قارن عنوانين يختلفان في المخطط أو المنفذ أو المضيف وحدد إن كانا من الأصل نفسه.'],
  },
  {
    slug: 'web-cache-control', category: 'Web Fundamentals', level: 'Intermediate', minutes: 6,
    title: ['Recognize when a response can be cached', 'Reconnaître quand une réponse peut être mise en cache', 'تعرّف متى يمكن تخزين الاستجابة مؤقتاً'],
    objective: ['Explain how cache directives affect reuse of a response.', 'Expliquer comment les directives influencent la réutilisation.', 'اشرح كيف تؤثر توجيهات cache على إعادة استخدام الاستجابة.'],
    explanation: ['Cache-Control communicates reuse rules to caches. Public content can often be cached longer, while private or frequently changing data needs a more careful policy; cache behavior should match the content’s freshness needs.', 'Cache-Control indique les règles de réutilisation. Adaptez la durée à la confidentialité et à la fraîcheur du contenu.', 'يوضح Cache-Control قواعد إعادة الاستخدام. اضبط المدة وفق خصوصية المحتوى وحاجته إلى التحديث.'],
    code: `Cache-Control: public, max-age=3600

// A reusable public response for one hour`,
    result: ['A compliant cache may reuse the public response for its stated freshness period.', 'Un cache peut réutiliser la réponse publique pendant la durée indiquée.', 'قد يعيد cache متوافق استخدام الاستجابة العامة خلال مدة صلاحيتها.'],
    exercise: ['Compare a public image with private account data and choose which needs stricter caching.', 'Comparez une image publique aux données privées et choisissez le cache adapté.', 'قارن صورة عامة ببيانات حساب خاصة وحدد سياسة التخزين الأكثر تحفظاً.'],
  },
  {
    slug: 'web-rendering-steps', category: 'Web Fundamentals', level: 'Beginner', minutes: 6,
    title: ['Trace how a browser builds a page', 'Suivre la construction d’une page par le navigateur', 'تتبّع كيفية بناء المتصفح للصفحة'],
    objective: ['Connect downloaded HTML and CSS to the rendered interface.', 'Relier le HTML et le CSS téléchargés à l’interface affichée.', 'اربط HTML وCSS اللذين تم تحميلهما بالواجهة المعروضة.'],
    explanation: ['The browser parses HTML into a DOM and CSS into style information, then combines them to calculate layout and paint pixels. Scripts can affect these steps, so loading strategy can change when content appears.', 'Le navigateur transforme HTML en DOM et CSS en styles, puis calcule la mise en page et peint les pixels. Les scripts peuvent modifier ces étapes.', 'يحوّل المتصفح HTML إلى DOM وCSS إلى أنماط ثم يحسب التخطيط ويرسم البكسلات. قد تؤثر scripts في ترتيب الخطوات.'],
    code: `HTML → DOM
CSS  → CSSOM
DOM + CSSOM → layout → paint`,
    result: ['Structure and style are combined before the browser paints the page.', 'La structure et les styles sont combinés avant le rendu visuel.', 'تُجمع البنية والأنماط قبل رسم الصفحة.'],
    exercise: ['Use DevTools Performance to observe a page load and identify when layout occurs.', 'Observez un chargement dans Performance et repérez le calcul de mise en page.', 'راقب تحميل الصفحة في Performance وحدد وقت حساب التخطيط.'],
  },
  {
    slug: 'web-progressive-enhancement', category: 'Web Fundamentals', level: 'Advanced', minutes: 6,
    title: ['Start with a useful HTML foundation', 'Commencer par une base HTML utile', 'ابدأ بأساس HTML مفيد'],
    objective: ['Keep core content available before optional enhancement loads.', 'Garder le contenu essentiel disponible avant le chargement des améliorations.', 'أبقِ المحتوى الأساسي متاحاً قبل تحميل التحسينات الاختيارية.'],
    explanation: ['Progressive enhancement starts with semantic content and native behavior, then adds CSS and JavaScript. This gives more browsers and assistive tools a useful baseline when an enhancement is unavailable.', 'L’amélioration progressive commence par le contenu sémantique et les comportements natifs, puis ajoute CSS et JavaScript.', 'يبدأ التحسين التدريجي بالمحتوى الدلالي والسلوك الأصلي ثم يضيف CSS وJavaScript. يوفر ذلك أساساً مفيداً عند تعذر التحسين.'],
    code: `<form action="/search" method="get">
  <label for="q">Search lessons</label>
  <input id="q" name="q">
  <button type="submit">Search</button>
</form>`,
    result: ['The search form retains a browser-native submit path before optional scripting.', 'Le formulaire garde son envoi natif avant les améliorations facultatives.', 'يحتفظ نموذج البحث بإرسال المتصفح الأصلي قبل التحسينات الاختيارية.'],
    exercise: ['Add client-side feedback without removing the form’s basic HTML behavior.', 'Ajoutez un retour côté client sans supprimer le comportement HTML du formulaire.', 'أضف تنبيهاً من جهة العميل دون إزالة سلوك النموذج الأساسي.'],
  },
];

export const expandedLessons: Lesson[] = seeds.map(makeLesson);
