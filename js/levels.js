/* levels.js — all level data.
   Hotspot coords are PERCENTAGES {x, y, r} relative to the displayed portrait
   (same 3:4 frame for every level), so they scale with any image resolution.
   NOTE: values below are sensible defaults for typical head-and-shoulders
   portraits. Fine-tune them in 30 seconds with the built-in editor:
   open the game with #calibrate — see README "Calibrating hotspots". */

const LEVELS = [

  /* ---------- LEVEL 1 — “the boss” — obvious glitches ---------- */
  {
    id: 1,
    file: 'assets/level1.jpg',
    who: { en: 'MR. DIRECTOR', fa: 'مدیرعامل' },
    label: { en: 'Video call from work', fa: 'تماس تصویری از محل کار' },
    emoji: '👔',
    scenario: {
      en: [
        '<b>19:42.</b> A video call from your director. He is on a bad connection, talking fast.',
        '<span class="quote">“I am stuck in a meeting with the ministry. I need 2,000 in gift cards in the next 20 minutes or we lose the contract. Buy them now, send me the codes, I will repay you tomorrow.”</span>',
        'He never calls this late. But it looks like him… and sounds like him.'
      ],
      fa: [
        '<b>۱۹:۴۲.</b> تماس تصویری مدیرعامل. خطش بد است و سریع حرف می‌زند.',
        '<span class="quote">«توی جلسه با وزارتخانه گیر کرده‌ام. تا ۲۰ دقیقه دیگه ۲ هزار تومان کارت هدیه لازم دارم وگرنه قرارداد را از دست می‌دهیم. الان بخر، کدها را بفرست، فردا پس می‌دهم.»</span>',
        'او هرگز این وقت تماس نمی‌گیرد. اما شبیه خودشه… و صدا هم شبیه خودشه.'
      ]
    },
    isReal: false,
    correct: 'report',
    hotspots: [
      { x: 50, y: 36, r: 9,  glitch: 'g-blink', lesson: { en: 'The eyes blink at machine speed, or not at all. Real eyelids are lazy.', fa: 'چشم‌ها با سرعت ماشین پلک می‌زنند یا اصلاً نمی‌زنند. پلک واقعی تنبل است.' } },
      { x: 50, y: 55, r: 10, glitch: 'g-lip',   lesson: { en: 'Lip shapes do not match the words — the classic deepfake tell.', fa: 'شکل لب‌ها با کلمات جور نیست — نشانه کلاسیک دیپ‌فیک.' } },
      { x: 82, y: 40, r: 7,  glitch: 'g-edge',  lesson: { en: 'The ear edge flickers and doubles — boundaries fail first.', fa: 'لبه گوش سوسو می‌زند و دوتا می‌شود — مرزها اول خراب می‌شوند.' } },
      { x: 50, y: 72, r: 8,  glitch: 'g-color', lesson: { en: 'Skin colour jumps at the neck — the face was pasted on.', fa: 'رنگ پوست روی گردن پرش دارد — صورت به تن چسبانده شده.' } },
      { x: 30, y: 78, r: 8,  glitch: 'g-warp',  lesson: { en: 'The collar bends like liquid. Fabric should not melt.', fa: 'یقه مثل مایع خم می‌شود — پارچه نباید ذوب شود.' } }
    ]
  },

  /* ---------- LEVEL 2 — “the granddaughter” — subtle glitches ---------- */
  {
    id: 2,
    file: 'assets/level2.jpg',
    who: { en: 'SARA (GRANDDAUGHTER)', fa: 'سارا (نوه)' },
    label: { en: 'Video call from family', fa: 'تماس تصویری خانوادگی' },
    emoji: '👩',
    scenario: {
      en: [
        '<b>22:15.</b> Your granddaughter Sara. She is crying, whispering.',
        '<span class="quote">“Grandma, please do not tell Mum… I crashed the car and the police want the fine paid tonight. Can you send it by money transfer? I will explain everything tomorrow.”</span>',
        'She never calls this late. But that is definitely her voice, her glasses…'
      ],
      fa: [
        '<b>۲۲:۱۵.</b> نوه‌ات سارا. گریه می‌کند و نجوا می‌زند.',
        '<span class="quote">«مامان‌بزرگ، لطفاً به مامان نگو… ماشین را لنگر انداختم و پلیس می‌گوید جریمه امشب باید پرداخت شود. می‌توانی واریز کنی؟ فردا همه‌چیز را توضیح می‌دهم.»</span>',
        'او هرگز این وقت زنگ نمی‌زند. اما صداش مال خودشه، عینکش هم…'
      ]
    },
    isReal: false,
    correct: 'verify',
    hotspots: [
      { x: 38, y: 22, r: 9,  glitch: 'g-blur',   lesson: { en: 'Hair edges blur into the background — the model cannot draw strands.', fa: 'لبه موها در پس‌زمینه محو می‌شود — مدل نمی‌تواند تار مو بکشد.' } },
      { x: 62, y: 36, r: 7,  glitch: 'g-warp',   lesson: { en: 'The glasses frame warps where it crosses the cheek — it bends, glass should not.', fa: 'فریم عینک روی گونه تاب می‌خورد — شیشه نمی‌تواند خم شود.' } },
      { x: 30, y: 48, r: 6,  glitch: 'g-color',  lesson: { en: 'The earring melts and drifts — jewellery confuses face models.', fa: 'گوشواره ذوب می‌شود و می‌لغزد — جواهر مدل‌های چهره را گیج می‌کند.' } },
      { x: 63, y: 52, r: 8,  glitch: 'g-smooth', lesson: { en: 'One cheek is suspiciously smooth — real skin has pores everywhere.', fa: 'یک گونه به‌طرز مشکوکی صاف است — پوست واقعی همه‌جا منفذ دارد.' } },
      { x: 50, y: 62, r: 9,  glitch: 'g-lip',    lesson: { en: 'Words arrive a beat before the lips move — sync drift.', fa: 'کلمات یک ضرب قبل از لب‌ها می‌رسند — هم‌زمانی به‌هم می‌ریزد.' } }
    ]
  },

  /* ---------- LEVEL 3 — “grandpa” — REAL, no glitches ---------- */
  {
    id: 3,
    file: 'assets/level3.jpg',
    who: { en: 'BABA (GRANDFATHER)', fa: 'بابا (پدربزرگ)' },
    label: { en: 'Video call from family', fa: 'تماس تصویری خانوادگی' },
    emoji: '👴',
    scenario: {
      en: [
        '<b>18:05.</b> Your father. Calm, smiling, a bit grainy.',
        '<span class="quote">“We are fine! Your mother says hello. Listen — can you bring her heart medicine on Friday? The pharmacy called, the prescription is ready.”</span>',
        'No rush. No money. No pressure. But after the last two calls… maybe you should tap a few things anyway?'
      ],
      fa: [
        '<b>۱۸:۰۵.</b> پدرت. آرام، خندان، کمی نویزی.',
        '<span class="quote">«ما خوبیم! مادرت سلام می‌رسونه. گوش کن — جمعه می‌تونی داروی قلبش رو بیاری؟ داروخانه زنگ زد، نسخه آماده‌ست.»</span>',
        'نه عجله، نه پول، نه فشار. اما بعد از دو تماس قبلی… شاید بهتر باشد باز هم چند جا را چک کنی؟'
      ]
    },
    isReal: true,
    correct: 'trust',
    hotspots: [] // genuine human — nothing to find
  }
];

/* Ranks by final score */
const RANKS = [
  { min: 90, en: 'Deepfake Slayer', fa: 'قاتل دیپ‌فیک' },
  { min: 70, en: 'Scam Hunter',    fa: 'شکارچی کلاهبردار' },
  { min: 50, en: 'Sharp Eyes',     fa: 'چشم تیز' },
  { min: 30, en: 'Cautious',       fa: 'محتاط' },
  { min: 0,  en: 'Easy Target',    fa: 'هدف آسان' }
];

/* Decision outcomes: [level.isReal ? realRow : fakeRow][choice] */
const OUTCOMES = {
  fake: {
    trust: {
      verdict: { en: 'SCAMMED', fa: 'فریب خوردی' },
      head: { en: 'You sent the money. It was a deepfake.', fa: 'پول را فرستادی. آن دیپ‌فیک بود.' },
      facts: {
        en: ['Lost: the “urgent” money — gone for good.', 'Gift cards / crypto = untraceable = unrecoverable.', 'The scammers will call again — you are now on a “pays” list.'],
        fa: ['ضرر: پولِ «فوری» — برای همیشه رفت.', 'کارت هدیه و رمزارز = غیرقابل ردیابی = غیرقابل بازگشت.', 'کلاهبردارها دوباره تماس می‌گیرند — تو در لیست «پول می‌دهد» هستی.']
      }
    },
    verify: {
      verdict: { en: 'SAVED (by one call)', fa: 'نجات یافتی (با یک تماس)' },
      head: { en: 'You hung up and called back on the real number. Nobody knew anything.', fa: 'قطع کردی و به شماره واقعی زنگ زدی. هیچ‌کس چیزی نمی‌دانست.' },
      facts: {
        en: ['A real relative will never object to a callback.', '30 seconds of checking beat a 3,000 scam.', 'This is exactly what police and banks recommend.'],
        fa: ['فامیل واقعی هیچ‌وقت به تماس دوباره اعتراض نمی‌کند.', '۳۰ ثانیه بررسی، یک کلاهبرداری ۳۰۰۰تومانی را شکست داد.', 'دقیقاً همان چیزی که پلیس و بانک‌ها توصیه می‌کنند.']
      }
    },
    report: {
      verdict: { en: 'SCAM CAUGHT', fa: 'کلاهبرداری لو رفت' },
      head: { en: 'You spotted the glitches and called it out. Nothing was paid.', fa: 'خطاها را دیدی و رسوایی کردی. هیچ پولی پرداخت نشد.' },
      facts: {
        en: ['No money lost. The “boss” was pixels.', 'Reporting protects the next victim too.', 'Best outcome for a fake caller.'],
        fa: ['هیچ پولی از دست نرفت. «مدیر» فقط پیکسل بود.', 'گزارش کردن، قربانی بعدی را هم محافظت می‌کند.', 'بهترین پایان برای تماس‌گیرنده جعلی.']
      }
    }
  },
  real: {
    trust: {
      verdict: { en: 'GENUINE CALL', fa: 'تماس واقعی' },
      head: { en: 'It really was your father. No scam, no loss — just family.', fa: 'واقعاً پدرت بود. نه کلاهبرداری، نه ضرر — فقط خانواده.' },
      facts: {
        en: ['Not every odd-looking call is a scam.', 'Calm voice + no money request + real details = usually fine.', 'Still okay to double-check anything that involves money.'],
        fa: ['هر تماس عجیب کلاهبرداری نیست.', 'صدای آرام + درخواست پولِ هیچ + جزئیات واقعی = معمولاً سالم.', 'به‌هرحال اگر پای پول وسط باشد، دوباره چک کردن اشکال ندارد.']
      }
    },
    verify: {
      verdict: { en: 'WISE CHECK', fa: 'بررسی عاقلانه' },
      head: { en: 'You asked to call back — and it was really him. He was happy you checked.', fa: 'خواستی دوباره تماس بگیری — و واقعاً خودش بود. از اینکه چک کردی خوشحال شد.' },
      facts: {
        en: ['A real person is never insulted by verification.', 'Small cost (one extra call), big protection.', 'The habit itself is the win.'],
        fa: ['آدم واقعی از بررسی ناراحت نمی‌شود.', 'هزینه کم (یک تماس اضافه)، محافظت زیاد.', 'خودِ این عادت، پیروزی است.']
      }
    },
    report: {
      verdict: { en: 'FALSE ALARM', fa: 'گزارش اشتباه' },
      head: { en: 'You reported a real human. He was hurt — and you missed his message.', fa: 'یک انسان واقعی را گزارش کردی. دلش شکست — و پیامش را از دست دادی.' },
      facts: {
        en: ['Penalty: -15 points. Paranoia has a cost too.', 'Accusing family damages trust — scammers love that.', 'Rule of thumb: verify through another channel, do not accuse.'],
        fa: ['جریمه: ۱۵− امتیاز. پارانویا هم هزینه دارد.', 'متهم کردن فامیل اعتماد را می‌شکند — کلاهبردارها همین را دوست دارند.', 'قانون کلی: از یک راه دیگه بررسی کن، متهم نکن.']
      }
    }
  }
};
