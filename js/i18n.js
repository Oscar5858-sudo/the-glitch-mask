/* i18n.js — tiny dictionary i18n (EN / FA with RTL).
   Usage in markup: <span data-i18n="key">default</span>
   JS reads the active dictionary directly via I18N.t('key'). */

const I18N = {
  lang: 'en',
  dicts: {
    en: {
      'meta.dir': 'ltr',
      'footer.simulated': 'SIMULATION ONLY — no real people, no real money.',
      'boot.title': 'THE GLITCH MASK',
      'boot.tagline': 'Deepfakes are getting good. Get good first.',
      'boot.sub': '3 simulated video calls. One of them is a real human. Can you tell who is who?',
      'boot.start': 'START',
      'boot.howto': 'HOW TO PLAY',
      'boot.sound': 'SOUND: ON',
      'boot.sound-off': 'SOUND: OFF',
      'boot.reduce': 'REDUCE EFFECTS: OFF',
      'boot.reduce-on': 'REDUCE EFFECTS: ON',
      'how.title': 'HOW TO PLAY',
      'how.1': 'A “relative” or “boss” video-calls you with an urgent money problem.',
      'how.2': 'Pinch to zoom. Drag to look around. Tilt your phone — the face tilts too.',
      'how.3': 'Tap anything that looks wrong. Real deepfakes glitch at the eyes, mouth, ears, hair line and neck.',
      'how.4': 'Then decide: TRUST, VERIFY or REPORT.',
      'how.5': 'One caller is a genuine human. Falsely reporting a real person costs points. Stay sharp, not paranoid.',
      'how.back': 'GOT IT',
      'hud.glitches': 'GLITCHES',
      'hud.hearts': 'TRUST',
      'hud.time': 'TIME',
      'hud.level': 'LVL',
      'call.incoming': 'INCOMING VIDEO CALL…',
      'call.answer': 'ANSWER',
      'call.ignore': 'IGNORE (skip level)',
      'call.connected': 'CONNECTED',
      'call.inspect': 'INSPECT — pinch to zoom, drag to look, TAP what looks fake',
      'call.report': 'REPORT',
      'call.next': 'MAKE A DECISION',
      'call.found': 'FOUND',
      'call.miss': 'MISS',
      'dec.title': 'WHAT DO YOU DO?',
      'dec.trust': 'TRUST\nSend the money',
      'dec.verify': 'VERIFY\nHang up & call back',
      'dec.report': 'REPORT\nIt is a scam',
      'toast.found': 'GLITCH FOUND',
      'toast.miss': 'NOTHING THERE',
      'toast.ok': 'OK',
      'res.next': 'NEXT CALL',
      'res.finish': 'SEE RESULTS',
      'check.title': 'REAL-LIFE CHECKLIST',
      'check.sub': 'If a call feels wrong, work the list. It works on every scam, not just deepfakes.',
      'check.1': 'Hang up and call back on a number you already have.',
      'check.2': 'Ask something only the real person would know.',
      'check.3': 'Never pay with gift cards or crypto under pressure.',
      'check.4': 'Slow down. Real emergencies survive 10 minutes of checking.',
      'check.done': 'DONE',
      'score.title': 'SCAN COMPLETE',
      'score.rank': 'RANK',
      'score.download': 'DOWNLOAD CARD',
      'score.share': 'SHARE',
      'score.replay': 'PLAY AGAIN',
      'score.glitches': 'Glitches found',
      'score.speed': 'Speed bonus',
      'score.decisions': 'Right decisions',
      'score.penalty': 'False accusations',
      'score.total': 'TOTAL SCORE',
      'score.share-fallback': 'Copied to clipboard',
      'share.text': 'I scored {score}/100 — {rank} — in THE GLITCH MASK. Can you spot the deepfake?'
    },
    fa: {
      'meta.dir': 'rtl',
      'footer.simulated': 'فقط شبیه‌سازی — بدون آدم واقعی، بدون پول واقعی',
      'boot.title': 'ماسک گلیچ',
      'boot.tagline': 'دیپ‌فیک‌ها روزبه‌روز بهتر می‌شوند. تو زودتر حرفه‌ای شو.',
      'boot.sub': '۳ تماس تصویری شبیه‌سازی‌شده. یکی‌شان انسان واقعی است. می‌توانی تشخیص بدهی؟',
      'boot.start': 'شروع',
      'boot.howto': 'راهنما',
      'boot.sound': 'صدا: روشن',
      'boot.sound-off': 'صدا: خاموش',
      'boot.reduce': 'کاهش جلوه‌ها: خاموش',
      'boot.reduce-on': 'کاهش جلوه‌ها: روشن',
      'how.title': 'راهنمای بازی',
      'how.1': 'یک «فامیل» یا «رئیس» با یک مشکل فوری پولی تماس تصویری می‌گیرد.',
      'how.2': 'برای بزرگ‌نمایی دو انگشت بگذار. برای حرکت بکش. گوشی را کج کن تا صورت هم کج شود.',
      'how.3': 'به هر چیزی که مشکوک است ضربه بزن. دیپ‌فیک‌ها در چشم، دهان، گوش، خط مو و گردن خطا دارند.',
      'how.4': 'بعد تصمیم بگیر: اعتماد، بررسی یا گزارش.',
      'how.5': 'یکی از تماس‌گیرنده‌ها انسان واقعی است. گزارش اشتباهِ آدم واقعی امتیاز کم می‌کند. هوشیار باش، نه پارانویا.',
      'how.back': 'متوجه شدم',
      'hud.glitches': 'خطاها',
      'hud.hearts': 'اعتماد',
      'hud.time': 'زمان',
      'hud.level': 'مرحله',
      'call.incoming': 'تماس تصویری ورودی…',
      'call.answer': 'پاسخ بده',
      'call.ignore': 'بی‌خیال (رد کردن مرحله)',
      'call.connected': 'وصل شد',
      'call.inspect': 'بررسی — بزرگ‌نمایی کن، بکش، به مشکوک‌ها ضربه بزن',
      'call.report': 'گزارش',
      'call.next': 'تصمیم بگیر',
      'call.found': 'پیدا شد',
      'call.miss': 'اینجا چیزی نیست',
      'dec.title': 'چه کار می‌کنی؟',
      'dec.trust': 'اعتماد\nپول را بفرست',
      'dec.verify': 'بررسی\nقطع کن و خودت تماس بگیر',
      'dec.report': 'گزارش\nکلاهبرداری است',
      'toast.found': 'خطا پیدا شد',
      'toast.miss': 'اینجا چیزی نیست',
      'toast.ok': 'باشه',
      'res.next': 'تماس بعدی',
      'res.finish': 'دیدن نتیجه',
      'check.title': 'چک‌لیست واقعی',
      'check.sub': 'اگر تماسی مشکوک بود، این لیست را اجرا کن. روی هر کلاهبرداری جواب می‌دهد.',
      'check.1': 'قطع کن و به شماره‌ای که خودت داری زنگ بزن.',
      'check.2': 'سوالی بپرس که فقط خودِ آدم جوابش را می‌داند.',
      'check.3': 'تحت فشار هرگز با گیفت‌کارت یا رمزارز پول نفرست.',
      'check.4': 'عجله نکن. هر اورژانسی واقعی ۱۰ دقیقه بررسی را تحمل می‌کند.',
      'check.done': 'تمام',
      'score.title': 'اسکن کامل شد',
      'score.rank': 'عنوان',
      'score.download': 'دانلود کارت',
      'score.share': 'اشتراک',
      'score.replay': 'دوباره بازی کن',
      'score.glitches': 'خطاهای پیداشده',
      'score.speed': 'پاداش سرعت',
      'score.decisions': 'تصمیم‌های درست',
      'score.penalty': 'گزارش‌های اشتباه',
      'score.total': 'امتیاز کل',
      'score.share-fallback': 'در کلیپ‌بورد کپی شد',
      'share.text': 'من {score} از ۱۰۰ گرفتم — {rank} — در ماسک گلیچ. تو می‌توانی دیپ‌فیک را تشخیص بدهی؟'
    }
  },

  set(lang) {
    this.lang = this.dicts[lang] ? lang : 'en';
    document.documentElement.lang = this.lang;
    document.documentElement.dir = this.t('meta.dir');
    document.body.classList.toggle('fa', this.lang === 'fa');
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = this.t(el.dataset.i18n);
      if (v) el.textContent = v;
    });
    // update visible toggle labels that live in buttons
    document.querySelectorAll('[data-i18n-btn]').forEach(el => {
      const v = this.t(el.dataset.i18nBtn);
      if (v) el.textContent = v;
    });
    window.dispatchEvent(new CustomEvent('langchange'));
  },

  t(key) {
    return (this.dicts[this.lang] && this.dicts[this.lang][key]) || this.dicts.en[key] || '';
  }
};
