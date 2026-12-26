// Run node build-services.mjs from the site root after catalog changes (Node 22.18+).
import {readFileSync, writeFileSync} from 'node:fs'
import * as catalog from './services_page/js/catalog.js'
import arabic from './services_page/js/services-ar-copy.js'

const origin = 'https://www.mehrconsultants.com/'
const urls = new Set()
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const root = ['index.html','mehr_ar_text_only.html']
const about = ['about_us_page/about_page.html','about_us_page/about_ar.html']
const services = ['services_page/services.html','services_page/services_ar.html']
const privacy = ['privacy.html','privacy_ar.html']
const url = path => origin + (path === root[0] ? '' : path)

for (const i of [0,1]) {
    const t = (en,ar) => i ? ar : en
    const translate = s => i ? arabic[s] ?? s : s
    const lang = t('en','ar')
    const meta = (pair,description) => {
        urls.add(url(pair[i]))
        return `<meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${url(pair[i])}">
    <link rel="alternate" hreflang="en" href="${url(pair[0])}">
    <link rel="alternate" hreflang="ar" href="${url(pair[1])}">`
    }
    function page(pair,title,description,body,prefix='') {
        writeFileSync(pair[i],`<!doctype html>
<html lang="${lang}" dir="${t('ltr','rtl')}" translate="no">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${esc(title)} | ${t('Mehr Global','مهر جلوبال')}</title>
    ${meta(pair,description)}
    <link rel="stylesheet" href="${prefix}css/detail.css">
</head>
<body>
<header><nav>
    <a href="${prefix+root[i]}">${t('Mehr Global','مهر جلوبال')}</a>
    <a href="${prefix+services[i]}">${t('Services','الخدمات')}</a>
    <a href="${prefix+root[i]}#contact_section">${t('Contact','تواصل معنا')}</a>
    <a href="${prefix+pair[1-i]}" hreflang="${t('ar','en')}" lang="${t('ar','en')}">${t('العربية','English')}</a>
</nav></header>
<main>
${body}
</main>
</body>
</html>
`)
    }
    const links = {}
    for (const group of ['iso','it','api','contracting','consulting']) {
        for (const [key,item] of Object.entries(catalog[group+'Data'])) {
            const pair = [false,true].map(ar=>'services_page/'+catalog.servicePath(group,key,ar))
            const title = translate(item.title)
            const subtitle = translate(item.subtitle)
            const description = translate(item.description)
            const list = (item.benefits || item.capabilities).map((x,n) => {
                const heading = esc(translate(x))
                return item.details
                    ? '<li><strong>'+heading+'</strong><p>'+esc(translate(item.details[n]))+'</p></li>'
                    : '<li>'+heading+'</li>'
            }).join('\n')
            const context = group === 'consulting' ? '<p>'+t('Mehr Global Company coordinates projects in Saudi Arabia with international sustainability specialists and green technology providers.', 'تنسق مهر جلوبال المشاريع في السعودية بالتعاون مع خبراء دوليين في الاستدامة ومزودي التقنيات الخضراء')+'</p>' : '';
            (links[group] ??= []).push(`<a href="./${pair[i].split('/')[1]}">${esc(title)}</a>`)
            page(pair,title+' – '+subtitle,description,`<article>
    <h1><bdi>${esc(title)}</bdi></h1>
    <h2>${esc(subtitle)}</h2>
    <p>${esc(description)}</p>${context}
    <h2>${item.benefits?t('Benefits','الفوائد'):t('Key capabilities','القدرات الرئيسية')}</h2>
    <ul>${list}</ul>
    <a href="./${services[i].split('/')[1]}#${group}">${t('Explore related services','استكشف الخدمات ذات الصلة')}</a>
</article>`,'../')
        }
    }
    for (const [pair,desc] of [
        [root,t('Explore Mehr Global Company’s ISO and API consulting, technology services, contracting and project experience.','تعرف على شركة مهر جلوبال وخبراتها في استشارات ISO وAPI والتقنية والمقاولات والمشاريع')],
        [about,t('Meet the core team at Mehr Global and explore our story and photo gallery.','تعرف على قصة مهر جلوبال وفريقنا الأساسي وتصفح معرض الصور')],
        [services,t('Browse ISO standards, API specifications, IT management and maintenance services from Mehr Global.','تصفح معايير ISO ومواصفات API وخدمات إدارة تقنية المعلومات والصيانة في مهر جلوبال')]
    ]) {
        let html = readFileSync(pair[i],'utf8').replace(/\s*<(?:meta name="description"|link rel="(?:canonical|alternate)")[^>]*>/g,'')
        html = html.replace('</title>','</title>\n    '+meta(pair,desc))
        if (pair===services) {
            // Keep direct links in the picker before JavaScript builds the interactive rows.
            for (const [group, entries] of Object.entries(links)) {
                const list = new RegExp('(<div[^>]*id="' + group + 'List"[^>]*>)[^]*?</div>')
                html = html.replace(list, (_, open) => open + entries.join('\n') + '</div>')
            }
        }
        writeFileSync(pair[i],html)
    }
    const notice = t('Privacy notice','إشعار الخصوصية')
    page(privacy,notice,t('How Mehr Global handles website enquiries and how to contact us about your information.','كيف تتعامل مهر جلوبال مع الاستفسارات وكيف تتواصل معنا بشأن بياناتك'),`<h1>${notice}</h1>
<h2>${t('Contact form','نموذج التواصل')}</h2>
<p>${t('When you submit the form, Formspree receives your name, email address, phone number, subject and message and forwards your enquiry to Mehr Global. We use these details to review your request and respond. Please leave sensitive information out of your message.','عند إرسال النموذج تستقبل خدمة Formspree اسمك وبريدك الإلكتروني ورقم هاتفك وموضوع رسالتك ومحتواها وتحيل استفسارك إلى مهر جلوبال. نستخدم هذه البيانات لدراسة طلبك والرد عليك. يرجى عدم تضمين معلومات حساسة في رسالتك')}</p>
<h2>${t('Optional visitor tracking','تتبع الزيارات الاختياري')}</h2>
<p>${t('If you accept, we load Gojiberry to help identify companies visiting our site. Gojiberry may process your IP address, browser information and pages visited and may use cookies. Declining does not limit access to this website.', 'إذا وافقت نحمّل خدمة Gojiberry لمساعدتنا في معرفة الشركات التي تزور موقعنا. قد تعالج الخدمة عنوان الإنترنت ومعلومات المتصفح والصفحات التي تزورها وقد تستخدم ملفات تعريف الارتباط. لن يؤثر الرفض على استخدامك للموقع')}</p>
<p>${t('We save your choice in this browser’s local storage when available. To stop future tracking, open Cookie settings at the bottom of any page and select Decline. This reloads pages running the tracker. It does not erase data already sent. You can clear stored cookies in your browser settings.', 'نحفظ اختيارك في التخزين المحلي للمتصفح عند توفره. لإيقاف التتبع مستقبلا افتح إعدادات ملفات تعريف الارتباط أسفل أي صفحة واختر رفض. ستتم إعادة تحميل الصفحات التي تعمل فيها الخدمة. لا يؤدي ذلك إلى حذف البيانات المرسلة سابقا. يمكنك مسح ملفات تعريف الارتباط من إعدادات المتصفح')}</p>
<h2>${t('Website storage and external services','التخزين وخدمات الأطراف الأخرى')}</h2>
<p>${t('Your browser remembers whether the introduction has played during this session and can cache project images. External providers of fonts, images and scripts may receive technical information such as your IP address. When you follow links to WhatsApp, LinkedIn or Facebook, their privacy notices apply.','يتذكر متصفحك عرض المقدمة خلال الجلسة وقد يخزن صور المشاريع مؤقتا. قد يتلقى مزودو الخطوط والصور والبرمجيات معلومات تقنية مثل عنوان الإنترنت الخاص بك. عند الانتقال إلى واتساب أو لينكدإن أو فيسبوك تسري إشعارات الخصوصية الخاصة بها')}</p>
<h2>${t('Your information','بياناتك')}</h2>
<p>${t('For questions about retention or to request access, correction or deletion of your details, email','للاستفسار عن مدة الاحتفاظ ببياناتك أو لطلب الاطلاع عليها أو تصحيحها أو حذفها راسلنا على')} <a href="mailto:info@mehrconsultants.com">info@mehrconsultants.com</a></p>`)
}
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...urls].map(u=>'  <url><loc>'+u+'</loc></url>').join('\n')}
</urlset>
`)
writeFileSync('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+origin+'sitemap.xml\n')


// Write static JSON-LD so crawlers do not need to execute the service picker.
const orgId = origin + '#organization'
const siteId = origin + '#website'
const offices = [
    ['SA','Riyadh','Al Dabab Street','11355',['+966507985330','+966550873619']],
    ['CA','Toronto','275 Sammon Avenue, East York, Ontario','M4J 1Z8',['+14372249095']],
    ['AU','Canberra','Office No. 308, Level 8, 121 Marcus Clarke Street','2601',['+61448699419']],
    ['IN','Jaipur','A-25, Nandpuri, Lane 6, Near Baees Godam, Hawa Sadak','302006',['+919829833394']]
]
for (const i of [0,1]) {
    const lang = i ? 'ar' : 'en'
    const name = i ? 'مهر جلوبال' : 'Mehr Global'
    const company = {
        '@type':'Organization', '@id':orgId, name, url:origin,
        logo:origin+'assets/optimized/mgc_logo_old.png',
        email:'info@mehrconsultants.com',
        sameAs:['https://www.linkedin.com/company/mehr-global-consultancy-pvt.-ltd?originalSubdomain=sa','https://www.facebook.com/mehrglobal/'],
        address:offices.map(([addressCountry,addressLocality,streetAddress,postalCode]) =>
            ({'@type':'PostalAddress',addressCountry,addressLocality,streetAddress,postalCode})),
        contactPoint:offices.flatMap(([areaServed,,,,numbers]) => numbers.map(telephone =>
            ({'@type':'ContactPoint',areaServed,telephone,contactType:'General enquiries'})))
    }
    const site = {'@type':'WebSite','@id':siteId,name,url:origin,inLanguage:['en','ar'],publisher:{'@id':orgId}}
    const directory = []
    function annotate(file,type,entity,entities=[]) {
        const prefix = file.includes('/') ? '../' : './'
        const consent = `    <!-- mehr-consent -->
    <link rel="stylesheet" href="${prefix}css/responsive.css?v=1">
    <script defer src="${prefix}js/mobile-nav.js?v=1"></script>
    <link rel="stylesheet" href="${prefix}css/consent.css">
    <script defer src="${prefix}js/consent.js"></script>
    <template id="goji-source">
        <!-- Goji Website visitors -->
        <!-- Cookie banner: to track only after consent, uncomment the next line and call window.GojiberryVisitors.init() from your banner's "Accept" handler. -->
        <script>window.GojiberryVisitors=window.GojiberryVisitors||{init:function(){window.GojiberryVisitors.initCalled=true}};</script>
        <script async src="https://visitor.wv.gojiberry.ai/wv.js?uid=76440&aid=46866"></script>
    </template>
    <!-- /mehr-consent -->`
        const html = readFileSync(file,'utf8')
            .replace(/\s*<!-- mehr-consent -->[\s\S]*?<!-- \/mehr-consent -->/g,'')
            .replace(/\s*<script type="application\/ld\+json" id="mehr-schema">[\s\S]*?<\/script>/g,'')
        const page = {
            '@type':type,'@id':url(file)+'#webpage',url:url(file),inLanguage:lang,
            name:html.match(/<title>(.*?)<\/title>/)[1].replaceAll('&amp;','&'),
            isPartOf:{'@id':siteId},mainEntity:{'@id':entity}
        }
        const graph = [page,site,file===root[i] ? company : {'@type':'Organization','@id':orgId,name,url:origin},...entities]
        const json = JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
        writeFileSync(file,html.replace('</head>',()=> '    <script type="application/ld+json" id="mehr-schema">'+json+'</script>\n'+consent+'\n</head>'))
    }
    for (const group of ['iso','it','api','contracting','consulting']) {
        for (const [key,item] of Object.entries(catalog[group+'Data'])) {
            const file = 'services_page/'+catalog.servicePath(group,key,i)
            const id = origin+'services_page/'+catalog.servicePath(group,key,false)+'#service'
            const local = s => i ? arabic[s] ?? s : s
            const service = {
                '@type':'Service','@id':id,url:url(file),name:local(item.title),
                serviceType:local(item.subtitle),description:local(item.description),provider:{'@id':orgId}
            }
            annotate(file,'WebPage',id,[service])
            directory.push({'@type':'ListItem',position:directory.length+1,name:service.name,url:service.url})
        }
    }
    const listId = url(services[i])+'#directory'
    annotate(services[i],'CollectionPage',listId,[{'@type':'ItemList','@id':listId,itemListElement:directory}])
    annotate(root[i],'WebPage',orgId)
    annotate(about[i],'AboutPage',orgId)
    annotate(privacy[i],'WebPage',orgId)
}

