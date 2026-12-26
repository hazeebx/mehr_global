(() => {
    const header = document.querySelector('header');
    const homeMenu = document.querySelector('.mobile-menu');
    const mobile = matchMedia(homeMenu ? '(max-width:768px)' : '(max-width:900px)');
    if (homeMenu) {
        const trigger = header.querySelector('.mobile-menu-btn');
        const close = homeMenu.querySelector('.mobile-menu-close');
        const hide = () => {
            homeMenu.classList.remove('active');
            trigger.setAttribute('aria-expanded','false');
        };
        hide();
        trigger.addEventListener('click', () => {
            trigger.setAttribute('aria-expanded','true');
            close.focus();
        });
        homeMenu.addEventListener('click', event => {
            if (event.target.closest('a,button')) hide();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && homeMenu.classList.contains('active')) {
                hide();
                trigger.focus();
            }
        });
        mobile.addEventListener('change', hide);
        return;
    }

    const ar = document.documentElement.lang === 'ar';
    const root = new URL('../', document.currentScript.src);
    const home = ar ? 'mehr_ar_text_only.html' : 'index.html';
    const about = 'about_us_page/' + (ar ? 'about_ar.html' : 'about_page.html');
    const targets = [home, about, 'services_page/services' + (ar ? '_ar' : '') + '.html', home+'#contact_section', about+'#gallery'];
    const names = ar ? ['الرئيسية','من نحن','الخدمات','تواصل معنا','المعرض'] : ['Home','About','Services','Contact','Gallery'];
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'menu-trigger';
    trigger.setAttribute('aria-label', ar ? 'فتح القائمة' : 'Open menu');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.innerHTML = '<span></span><span></span><span></span>';
    const menu = document.createElement('dialog');
    menu.className = 'site-menu';
    menu.setAttribute('aria-label',ar ? 'القائمة الرئيسية' : 'Main menu');
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label',ar ? 'إغلاق القائمة' : 'Close menu');
    close.textContent = '×';
    const language = header.querySelector('a[hreflang]');
    const switcher = language.cloneNode(true);
    switcher.className = 'menu-language';
    const links = document.createElement('nav');
    targets.forEach((path,i) => {
        const link = document.createElement('a');
        link.href = new URL(path,root);
        link.textContent = names[i];
        links.append(link);
    });
    menu.append(close,switcher,links);
    document.body.append(menu);
    header.append(trigger);
    header.classList.add('menu-ready');
    trigger.onclick = () => {
        switcher.href = language.href;
        menu.showModal();
    };
    menu.onclick = event => {
        if (event.target.closest('a,button')) menu.close();
    };
    mobile.addEventListener('change', () => menu.close());
})();
