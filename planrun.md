# دليل تشغيل مشروع Dev Code Resources على الحاسوب

يوضح هذا الملف إعداد المشروع وتشغيل نسخة React/Vite محلياً، وفحصها وبناء الموقع الثابت. نفّذ الأوامر من **مجلد المشروع الرئيسي**؛ وهو المجلد الذي يحتوي على `package.json` و`pnpm-workspace.yaml` و`requirements.txt`.

## 1. الأدوات المطلوبة

| الأداة | الإصدار أو الاستخدام |
| --- | --- |
| Node.js | الإصدار 24.x لمطابقة إعداد بيئة المشروع |
| pnpm | الإصدار 10.x لإدارة مساحة العمل وملف `pnpm-lock.yaml` |
| Python | الإصدار 3.13 أو أحدث، مطلوب لناشر الموقع الثابت |
| uv | إدارة Python وتشغيل مولّد صفحات Jinja |
| Git | موصى به لإدارة التغييرات؛ ومطلوب مع PowerShell لتشغيل فحص التثبيت الحالي عبر Bash |
| متصفح حديث | Chrome أو Edge أو Firefox لاختبار الموقع |
| VS Code | اختياري، مع إضافات TypeScript وPython وJinja وTailwind CSS لتسهيل التحرير |

لا يحتاج المشروع إلى قاعدة بيانات أو مفاتيح API أو ملف أسرار. التقدم والمفضلة ورسائل الملاحظات محفوظة محلياً في المتصفح.

## 2. تثبيت الأدوات على Windows

يمكن تثبيت الأدوات من صفحاتها الرسمية أو باستخدام `winget` في PowerShell:

```powershell
winget install --id OpenJS.NodeJS.24 --exact
winget install --id Git.Git --exact
winget install --id Python.Python.3.13 --exact
winget install --id astral-sh.uv --exact
```

إذا لم يتوفر أحد المعرفات في `winget`، نزّل النسخة المناسبة من الموقع الرسمي للأداة. ثبّت Node.js 24.x وPython 3.13، ثم افتح نافذة PowerShell جديدة.

ثبّت pnpm وتحقق من الإصدارات:

```powershell
npm install --global pnpm@10
node --version
pnpm --version
py -3.13 --version
uv --version
uv python install 3.13
```

### ملاحظة خاصة بـ PowerShell

يتضمن فحص التثبيت في المشروع أمراً يستخدم `sh`، لذلك يلزم Git for Windows. قبل تثبيت تبعيات المشروع، اجعل pnpm يستخدم Bash الخاص بـ Git لهذه الجلسة فقط:

```powershell
$env:npm_config_script_shell = "C:\Program Files\Git\bin\bash.exe"
pnpm install --frozen-lockfile
Remove-Item Env:npm_config_script_shell
```

إذا ثبّت Git في مسار مختلف، عدّل مسار `bash.exe`. بعد التثبيت، تعمل أوامر التطوير المعتادة من PowerShell دون تغيير غلافها.

## 3. فك الضغط والتثبيت على Windows

فك ملف ZIP إلى مجلد عمل، ثم انتقل إلى مجلد المشروع الرئيسي. مثال إذا كان الملف في مجلد التنزيلات:

```powershell
Expand-Archive -Path "$HOME\Downloads\dev-code-resources-project.zip" -DestinationPath "$HOME\Projects"
Set-Location "$HOME\Projects\dev-code-resources-project"
Test-Path .\package.json
```

يجب أن يعرض الأمر الأخير `True`. ثبّت التبعيات من جذر مساحة العمل، وليس من مجلد `artifacts\dev-code-resources`:

```powershell
pnpm install --frozen-lockfile
```

استخدم `pnpm` بدلاً من `npm install`؛ ملف القفل وفحص التثبيت في المشروع معدّان لـ pnpm.

## 4. تثبيت الأدوات في WSL

يفضّل WSL إذا كنت تستخدم Windows وتريد بيئة Linux مطابقة أكثر لأوامر المشروع. افتح Ubuntu داخل WSL، ثم ثبّت المتطلبات:

```bash
sudo apt update
sudo apt install -y ca-certificates curl git unzip
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
npm install --global pnpm@10
curl -LsSf https://astral.sh/uv/install.sh | sh
source "$HOME/.local/bin/env"
uv python install 3.13
```

تحقق من التثبيت:

```bash
node --version
pnpm --version
uv --version
uv python list
```

إذا كان ملف ZIP في مجلد تنزيلات Windows، استبدل المسار في الأمر التالي بمسار الملف الفعلي. بعد فك الضغط، احتفظ بالمشروع داخل نظام ملفات Linux (`$HOME/projects`) وليس `/mnt/c` لتفادي بطء عمليات Node.js:

```bash
mkdir -p "$HOME/projects"
unzip "/mnt/c/Users/اسم-مستخدم-Windows/Downloads/dev-code-resources-project.zip" -d "$HOME/projects"
cd "$HOME/projects/dev-code-resources-project"
test -f package.json
pnpm install --frozen-lockfile
```

## 5. تشغيل الموقع محلياً

### PowerShell

من مجلد المشروع الرئيسي:

```powershell
$env:PORT = "5173"
$env:BASE_PATH = "/"
pnpm --filter @workspace/dev-code-resources run dev
```

افتح `http://localhost:5173`. أوقف الخادم باستخدام `Ctrl+C`. يتطلب إعداد Vite في المشروع المتغيرين `PORT` و`BASE_PATH`؛ لذلك أضفهما قبل أوامر التشغيل والبناء.

### WSL أو Linux

من مجلد المشروع الرئيسي:

```bash
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/dev-code-resources run dev
```

افتح `http://localhost:5173` في متصفح Windows؛ يتصل المتصفح بخادم WSL عبر `localhost`.

## 6. فحص المشروع وبناء نسخة React

فحص TypeScript:

```powershell
pnpm --filter @workspace/dev-code-resources run typecheck
```

في PowerShell، عيّن متغيرات البيئة قبل إنشاء نسخة الإنتاج:

```powershell
$env:PORT = "5173"
$env:BASE_PATH = "/"
pnpm --filter @workspace/dev-code-resources run build
```

وفي WSL:

```bash
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/dev-code-resources run build
```

تُنشأ نسخة React الإنتاجية في `artifacts/dev-code-resources/dist/public/`.

## 7. توليد الموقع الثابت ومعاينته

يتطلب هذا الأمر تثبيت `uv` وPython 3.13. من جذر المشروع:

```powershell
pnpm --filter @workspace/dev-code-resources run build:pages
```

الأمر نفسه يعمل في WSL. يصدّر محتوى الدروس، ويتحقق من الترجمات والإحالات والروابط المحلية، ثم ينشئ الملفات في `artifacts/dev-code-resources/output/`.

لمعاينة الموقع الثابت محلياً بعد بنائه، شغّل خادم Python:

```powershell
py -3.13 -m http.server 4174 --directory artifacts/dev-code-resources/output
```

وفي WSL:

```bash
python3 -m http.server 4174 --directory artifacts/dev-code-resources/output
```

افتح `http://localhost:4174`، ثم أوقف الخادم بـ `Ctrl+C`.

### إعداد مسار النشر

إذا كان النشر على نطاق فرعي لمستودع GitHub Pages، مرّر اسم المستودع والنطاق العام الحقيقي:

```powershell
pnpm --filter @workspace/dev-code-resources run build:pages -- --base-path /repository-name/ --site-url https://account.github.io
```

استبدل القيمتين بمسار المستودع والنطاق الفعليين. اترك `--base-path` على `/` عند الاستضافة من جذر النطاق. لا يُنشأ `sitemap.xml` إلا عند توفير `--site-url`.

## 8. أعطال شائعة

- **رسالة تطلب `PORT` أو `BASE_PATH`:** عيّنهما قبل تشغيل Vite أو بناء نسخة React، كما في الأوامر أعلاه.
- **فشل `pnpm install` بسبب `sh`:** في PowerShell، تأكد من تثبيت Git for Windows واستخدم إعداد Bash المؤقت في قسم Windows. في WSL استخدم Ubuntu.
- **أمر `pnpm` غير معروف:** افتح نافذة طرفية جديدة بعد التثبيت، ثم تحقق من `pnpm --version`.
- **المنفذ 5173 مشغول:** اختر منفذاً آخر، مثل `5174`، وعيّن `PORT` إليه.
- **فشل توليد الموقع بسبب ترجمة أو إحالة:** أصلح المحتوى المشار إليه في `artifacts/dev-code-resources/src/content.ts` أو `src/refinements.ts`، ثم أعد أمر `build:pages`.
- **المجلد `output/` غير موجود:** نفّذ `build:pages` أولاً. ملفات الإخراج مولّدة ومستثناة من Git وإعدادات نشر Replit؛ المصدر وأمر البناء هما النسخة المعتمدة.

## 9. عادات عمل موصى بها

1. نفّذ `pnpm install --frozen-lockfile` من جذر مساحة العمل للمحافظة على إصدارات التبعيات.
2. عدّل ملفات المصدر، ولا تعدّل `dist/` أو `output/` يدوياً؛ فهما ناتجان عن البناء.
3. قبل مشاركة التغييرات، شغّل `typecheck` ثم بناء React أو الموقع الثابت بحسب ما عدّلته.
4. استخدم Git لحفظ نقاط عمل واضحة، ولا تضف `node_modules/` أو ملفات `.env` أو نواتج البناء إلى المستودع.
