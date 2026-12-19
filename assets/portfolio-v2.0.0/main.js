/* ============================================================
   个人主页交互
   - 中英文切换（记忆选择）
   - 滚动渐显动画
   - 作品灯箱
   - 导航高亮 + 吸顶阴影
   ============================================================ */

(function () {
  'use strict';

  /* ---------- 中英文切换 ---------- */
  var LANG_KEY = 'portfolio-lang';
  var saved; try { saved = localStorage.getItem(LANG_KEY); } catch(e) {}
  if (saved !== 'en' && saved !== 'zh') saved = null;
  var current = saved || (navigator.language && navigator.language.toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en');

  function applyLang(lang) {
    current = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';

    document.querySelectorAll('[data-zh]').forEach(function (el) {
      var value = el.dataset[lang];
      if (value !== undefined) el.textContent = value;
    });

    var cn=lang==='zh';
    document.querySelector('meta[name="description"]').content=cn?'王耀琛的结构研发作品集，涵盖车载光机、智能大灯、投影镜头及工程验证。':'Chan Wang’s mechanical R&D portfolio covering automotive optical engines, smart headlamps, projection lenses and validation.';
    document.title=cn?'王耀琛 · 车载光学作品集':'Chan Wang · Automotive Optics Portfolio';
    document.querySelector('.brand').setAttribute('aria-label',cn?'回到顶部':'Back to top');
    document.querySelector('.hero-avatar img').alt=cn?'王耀琛':'Chan Wang';
    document.querySelectorAll('.work').forEach(function(fig){
      fig.querySelector('img').alt=fig.dataset[cn?'captionZh':'captionEn'];
    });
    lastActiveLink=null;
    onScroll();
    // 语言按钮高亮
    var zh = document.querySelector('.lang-zh');
    var en = document.querySelector('.lang-en');
    if (zh) zh.classList.toggle('active', lang === 'zh');
    if (en) en.classList.toggle('active', lang === 'en');

    // 灯箱打开时同步更新说明文字
    syncLightboxCaption();

    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* 隐私模式下忽略 */ }
  }

  var langToggle = document.getElementById('langToggle');
  if (langToggle) {
    langToggle.addEventListener('click', function () {
      applyLang(current === 'zh' ? 'en' : 'zh');
    });
  }

  /* ---------- 滚动渐显动画 ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 作品灯箱 ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var closeBtn = document.getElementById('lightboxClose');

  function syncLightboxCaption() {
    if (!lightbox.classList.contains('open')) return;
    var fig = lightbox._figure;
    if (!fig) return;
    var cap = fig.dataset[current === 'zh' ? 'captionZh' : 'captionEn'];
    lightboxCaption.textContent = cap || '';
  }


  var closingTimer,openingFrame;
  function openLightbox(fig,img) {
    clearTimeout(closingTimer);
    cancelAnimationFrame(openingFrame);
    lightbox._figure=fig;
    lightboxImg.src=img.currentSrc||img.src;
    lightboxImg.alt=img.alt;
    lightboxCaption.textContent=fig.dataset[current==='zh'?'captionZh':'captionEn'];
    lightbox.hidden=false;
    document.body.style.overflow='hidden';
    document.querySelectorAll('body > header,main,footer').forEach(el=>el.inert=true);
    closeBtn.focus({preventScroll:true});
    openingFrame=requestAnimationFrame(()=>lightbox.classList.add('open'));
  }
  function closeLightbox() {
    if(lightbox.hidden || !lightbox._figure) return;
    cancelAnimationFrame(openingFrame);
    lightbox.classList.remove('open');
    document.body.style.overflow='';
    document.querySelectorAll('body > header,main,footer').forEach(el=>el.inert=false);
    lightbox._figure.focus({preventScroll:true});
    lightbox._figure=null;
    closingTimer=setTimeout(()=>{lightbox.hidden=true;lightboxImg.removeAttribute('src')},260);
  }
  lightbox.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();closeBtn.focus()}});
  document.querySelectorAll('.work').forEach(function (fig) {
    fig.addEventListener('click', function () {
      var img = fig.querySelector('img');
      if (img) openLightbox(fig, img);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLightbox();
  });

  /* ---------- 导航高亮 + 吸顶阴影 ---------- */
  var header = document.getElementById('siteHeader');
  var navList = document.querySelector('.nav-links');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var lastActiveLink = null;

  // 移动端导航可横向滚动：高亮项切换时，把它滚进可视区域（居中）
  function scrollActiveIntoView(a) {
    if (!navList) return;
    if (navList.scrollWidth <= navList.clientWidth) return; // 无横向溢出（桌面端）不处理
    var navRect = navList.getBoundingClientRect();
    var aRect = a.getBoundingClientRect();
    var target = navList.scrollLeft + (aRect.left - navRect.left) - (navList.clientWidth / 2) + (aRect.width / 2);
    target = Math.max(0, Math.min(target, navList.scrollWidth - navList.clientWidth));
    if ('scrollTo' in navList) {
      navList.scrollTo({ left: target, behavior: 'smooth' });
    } else {
      navList.scrollLeft = target;
    }
  }

  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 8);

    var currentId = '';
    sections.forEach(function (sec) {
      if (y + 140 >= sec.offsetTop) currentId = sec.getAttribute('id');
    });

    if (y + innerHeight >= document.documentElement.scrollHeight-2) currentId='contact';
    var activeLink = null;
    navLinks.forEach(function (a) {
      var isActive = a.getAttribute('href') === '#' + currentId;
      a.classList.toggle('active', isActive); if(isActive) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current');
      if (isActive) activeLink = a;
    });

    if (activeLink && activeLink !== lastActiveLink) {
      scrollActiveIntoView(activeLink);
      lastActiveLink = activeLink;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize',()=>{lastActiveLink=null;onScroll()});

  /* ---------- 初始化 ---------- */
  applyLang(current);
})();

document.querySelectorAll('.work').forEach(el=>el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}});
