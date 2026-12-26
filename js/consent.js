(() => {
    const key = 'mehr.goji.consent.v1'
    const ar = document.documentElement.lang === 'ar'
    const t = (en, arabic) => ar ? arabic : en
    const privacy = new URL(ar ? '../privacy_ar.html' : '../privacy.html', document.currentScript.src)
    let started = false

    function preference() {
        try { return localStorage.getItem(key) } catch { return null }
    }

    function start() {
        if (started || location.origin !== 'https://www.mehrconsultants.com') return
        started = true
        // Keep the supplied snippet inert until opt-in, including its network request.
        const template = document.getElementById('goji-source')
        document.head.append(document.importNode(template.content, true))
        window.GojiberryVisitors.init()
    }

    const panel = document.createElement('section')
    panel.id = 'visitor-choice'
    panel.setAttribute('aria-labelledby', 'visitor-title')
    panel.hidden = true
    panel.innerHTML = `
        <strong id="visitor-title">${t('Optional visitor tracking', 'تتبع الزيارات الاختياري')}</strong>
        <p>${t('With your permission, Gojiberry uses cookies and visit data to help us identify companies visiting this site. You can decline and still use the entire site.', 'بموافقتك تستخدم Gojiberry ملفات تعريف الارتباط وبيانات الزيارة لمساعدتنا في معرفة الشركات التي تزور موقعنا. يمكنك الرفض واستخدام الموقع بالكامل')}
        <a href="${privacy.href}">${t('Privacy notice','إشعار الخصوصية')}</a></p>
        <div><button type="button" value="no">${t('Decline','رفض')}</button>
        <button type="button" value="yes">${t('Accept','قبول')}</button></div>`
    const settings = document.createElement('button')
    settings.type = 'button'
    settings.id = 'visitor-settings'
    settings.setAttribute('aria-controls', panel.id)
    settings.textContent = t('Cookie settings','إعدادات ملفات تعريف الارتباط')
    const footer = document.querySelector('.footer-bottom')
    if (footer) footer.append(settings)
    else {
        const bar = document.createElement('div')
        bar.className = 'visitor-bar'
        bar.append(settings)
        document.body.append(bar)
    }
    document.body.append(panel)

    function show(open) {
        panel.hidden = !open
        settings.setAttribute('aria-expanded', String(open))
    }

    function sync() {
        const saved = preference()
        if (started && saved !== 'yes') {
            location.reload()
            return
        }
        if (saved === 'yes') start()
        show(saved !== 'yes' && saved !== 'no')
    }

    settings.onclick = () => {
        show(true)
        panel.querySelector('button').focus({preventScroll:true})
    }
    panel.onkeydown = event => {
        if (event.key === 'Escape') {
            show(false)
            settings.focus({preventScroll:true})
        }
    }
    for (const button of panel.querySelectorAll('button')) {
        button.onclick = () => {
            try { localStorage.setItem(key, button.value) } catch { /* Page-only choice */ }
            show(false)
            if (button.value === 'yes') start()
            else if (started) location.reload()
        }
    }
    window.addEventListener('storage', e => { if (!e.key || e.key === key) sync() })
    window.addEventListener('pageshow', e => { if (e.persisted) sync() })
    sync()
})()
