export const CONFIG = {
  appName: 'خانه مهارت',
  designer: 'احسان افشارمنش',
  version: '1.1.0',
  apiUrl: 'https://script.google.com/macros/s/AKfycbxM0S7VLjfzp-ScNvDF-veoysUGs_eL4cI-co75Z4YMVidRdSvVkJIlTK9n2DVSWILSxg/exec',
  usernamePrefix: 'sf'
};

export const LEVELS = [
  { min: 0, title: 'تازه‌وارد' },
  { min: 100, title: 'کنجکاو' },
  { min: 250, title: 'پویا' },
  { min: 500, title: 'ماهر' },
  { min: 1000, title: 'الگو' },
  { min: 2000, title: 'استاد' },
  { min: 4000, title: 'راهنما' }
];

export const AVATARS = [
  { id: 'fox', icon: '🦊', price: 0 },
  { id: 'owl', icon: '🦉', price: 50 },
  { id: 'panda', icon: '🐼', price: 80 },
  { id: 'cat', icon: '🐱', price: 60 },
  { id: 'tiger', icon: '🐯', price: 120 },
  { id: 'dragon', icon: '🐲', price: 200 }
];

export const GAMES = {
  'breathing': { name: 'تنفس آرام', icon: '🫧' },
  'emotion-wheel': { name: 'چرخ هیجان', icon: '🎡' },
  'memory': { name: 'پازل حافظه', icon: '🧩' },
  'story': { name: 'داستان نیمه‌تمام', icon: '📖' },
  'situation-cards': { name: 'کارت موقعیت', icon: '🎴' },
  'focus-puzzle': { name: 'بازی تمرکز', icon: '🎯' }
};

export const SKILLS = [
  { id: 'self-awareness', name: 'خودآگاهی', icon: '🪞', color: '#7c5cff', desc: 'شناخت احساسات، ارزش‌ها و ویژگی‌های خود', missions: [
    { id: 'sa1', title: 'آینه سه‌گانه', desc: 'سه ویژگی مثبت و یک ویژگی که می‌خواهی رشد دهی را بنویس.', type: 'worksheet', points: 10, fields: ['ویژگی مثبت ۱', 'ویژگی مثبت ۲', 'ویژگی مثبت ۳', 'ویژگی قابل رشد'] },
    { id: 'sa2', title: 'نقشه ارزش‌ها', desc: 'پنج ارزش مهم زندگی‌ات را فهرست کن.', type: 'worksheet', points: 10, fields: ['ارزش ۱', 'ارزش ۲', 'ارزش ۳', 'ارزش ۴', 'ارزش ۵'] },
    { id: 'sa3', title: 'دفتر احساس امروز', desc: 'امروز چه احساسی داشتی؟ نامش را بنویس و دلیلش را توضیح بده.', type: 'worksheet', points: 10, fields: [{ label: 'احساس امروز و دلیلش', type: 'textarea', min: 20 }] },
    { id: 'sa4', title: 'چرخ احساسات', desc: 'بازی چرخ احساسات را کامل کن.', type: 'game', game: 'emotion-wheel', points: 20 },
    { id: 'sa5', title: 'نامه به خود', desc: 'یک نامه کوتاه به خودِ پنج سال بعدت بنویس.', type: 'worksheet', points: 15, fields: [{ label: 'نامه‌ات', type: 'textarea', min: 50 }] }
  ]},
  { id: 'empathy', name: 'همدلی', icon: '💗', color: '#ff5c8a', desc: 'دیدن دنیا از نگاه دیگری', missions: [
    { id: 'em1', title: 'کفش دیگری', desc: 'یک موقعیت را از دید شخص مقابل بنویس و بگو چه حسی داشت.', type: 'worksheet', points: 10, fields: [{ label: 'از دید او', type: 'textarea', min: 30 }] },
    { id: 'em2', title: 'گوش دادن فعال', desc: 'در مکالمه بعدی، فقط گوش بده و بعد خلاصه‌اش را بنویس.', type: 'worksheet', points: 10, fields: [{ label: 'خلاصه‌ی شنیده‌ها', type: 'textarea', min: 30 }] },
    { id: 'em3', title: 'کارت موقعیت', desc: 'بازی کارت موقعیت همدلی را کامل کن.', type: 'game', game: 'situation-cards', points: 20 },
    { id: 'em4', title: 'سه تعریف صادقانه', desc: 'سه چیز که در سه نفر تحسین می‌کنی را بنویس.', type: 'worksheet', points: 10, fields: ['تعریف برای نفر ۱', 'تعریف برای نفر ۲', 'تعریف برای نفر ۳'] },
    { id: 'em5', title: 'نامه‌ای به یک دوست', desc: 'نامه‌ای بنویس که نشان دهی او را می‌فهمی.', type: 'worksheet', points: 15, fields: [{ label: 'نامه', type: 'textarea', min: 50 }] }
  ]},
  { id: 'communication', name: 'ارتباط مؤثر', icon: '💬', color: '#00e5a0', desc: 'بیان روشن خواسته‌ها و شنیدن دقیق', missions: [
    { id: 'co1', title: 'من پیام', desc: 'یک جمله با ساختار «من احساس می‌کنم... چون... و می‌خواهم...» بنویس.', type: 'worksheet', points: 10, fields: ['احساس من', 'دلیل', 'خواسته‌ی من'] },
    { id: 'co2', title: 'پرسش باز', desc: 'پنج پرسش باز برای شروع گفتگو بنویس.', type: 'worksheet', points: 10, fields: ['پرسش ۱', 'پرسش ۲', 'پرسش ۳', 'پرسش ۴', 'پرسش ۵'] },
    { id: 'co3', title: 'داستان نیمه‌تمام', desc: 'بازی داستان نیمه‌تمام را کامل کن.', type: 'game', game: 'story', points: 20 },
    { id: 'co4', title: 'نه گفتن محترمانه', desc: 'سه روش مؤدبانه نه گفتن را بنویس.', type: 'worksheet', points: 10, fields: ['روش ۱', 'روش ۲', 'روش ۳'] },
    { id: 'co5', title: 'گفتگوی سخت', desc: 'سناریوی یک گفتگوی سخت را بنویس و راهکارت را توضیح بده.', type: 'worksheet', points: 15, fields: [{ label: 'سناریو و راهکار', type: 'textarea', min: 40 }] }
  ]},
  { id: 'interpersonal', name: 'روابط بین‌فردی', icon: '🤝', color: '#ffc94a', desc: 'ساختن و نگه‌داشتن روابط سالم', missions: [
    { id: 'ip1', title: 'مرزهای من', desc: 'سه مرز شخصی مهم خودت را بنویس.', type: 'worksheet', points: 10, fields: ['مرز ۱', 'مرز ۲', 'مرز ۳'] },
    { id: 'ip2', title: 'حل تعارض', desc: 'یک تعارض کوچک را بنویس و دو راه‌حل سالم پیشنهاد بده.', type: 'worksheet', points: 15, fields: ['تعارض', 'راه‌حل ۱', 'راه‌حل ۲'] },
    { id: 'ip3', title: 'کارت موقعیت رابطه', desc: 'بازی کارت موقعیت را کامل کن.', type: 'game', game: 'situation-cards', points: 20 },
    { id: 'ip4', title: 'حمایتگری', desc: 'بنویس چطور می‌توانی از یک دوست در سختی حمایت کنی.', type: 'worksheet', points: 10, fields: [{ label: 'چطور حمایت می‌کنم', type: 'textarea', min: 30 }] },
    { id: 'ip5', title: 'پیمان رابطه', desc: 'پنج اصل برای روابط سالمت بنویس.', type: 'worksheet', points: 15, fields: ['اصل ۱', 'اصل ۲', 'اصل ۳', 'اصل ۴', 'اصل ۵'] }
  ]},
  { id: 'decision', name: 'تصمیم‌گیری', icon: '🎯', color: '#a48bff', desc: 'انتخاب آگاهانه بین گزینه‌ها', missions: [
    { id: 'de1', title: 'چهار گزینه', desc: 'یک تصمیم کوچک را با چهار گزینه بنویس.', type: 'worksheet', points: 10, fields: ['گزینه ۱', 'گزینه ۲', 'گزینه ۳', 'گزینه ۴'] },
    { id: 'de2', title: 'مقیاس مزایا', desc: 'برای یک تصمیم، سه مزیت و سه عیب بنویس.', type: 'worksheet', points: 10, fields: ['مزیت ۱', 'مزیت ۲', 'مزیت ۳', 'عیب ۱', 'عیب ۲', 'عیب ۳'] },
    { id: 'de3', title: 'چرخ انتخاب', desc: 'بازی چرخ انتخاب را کامل کن.', type: 'game', game: 'emotion-wheel', points: 20 },
    { id: 'de4', title: 'تصمیم دیروز', desc: 'یک تصمیم دیروزت را بازبینی کن و بنویس چه یاد گرفتی.', type: 'worksheet', points: 10, fields: [{ label: 'بازبینی', type: 'textarea', min: 30 }] },
    { id: 'de5', title: 'تصمیم بزرگ', desc: 'یک تصمیم بزرگ پیش رو را با مراحل مشخص بنویس.', type: 'worksheet', points: 15, fields: [{ label: 'تصمیم و مراحل', type: 'textarea', min: 40 }] }
  ]},
  { id: 'problem-solving', name: 'حل مسئله', icon: '🧩', color: '#7c5cff', desc: 'شکستن مسئله به قدم‌های کوچک', missions: [
    { id: 'ps1', title: 'مسئله من', desc: 'یک مسئله را دقیق و کوتاه بنویس.', type: 'worksheet', points: 10, fields: [{ label: 'مسئله', type: 'textarea', min: 20 }] },
    { id: 'ps2', title: 'طوفان فکری', desc: 'پنج راه‌حل برای آن مسئله بنویس.', type: 'worksheet', points: 15, fields: ['راه‌حل ۱', 'راه‌حل ۲', 'راه‌حل ۳', 'راه‌حل ۴', 'راه‌حل ۵'] },
    { id: 'ps3', title: 'پازل حافظه', desc: 'بازی حافظه را کامل کن.', type: 'game', game: 'memory', points: 20 },
    { id: 'ps4', title: 'قدم کوچک', desc: 'کوچک‌ترین قدم برای حل مسئله‌ات را بنویس.', type: 'worksheet', points: 10, fields: [{ label: 'قدم کوچک', type: 'textarea', min: 20 }] },
    { id: 'ps5', title: 'مسئله حل‌شده', desc: 'یک مسئله قبلی که حل کردی را بنویس و از خودت تشکر کن.', type: 'worksheet', points: 15, fields: [{ label: 'مسئله و تشکر', type: 'textarea', min: 30 }] }
  ]},
  { id: 'creative', name: 'تفکر خلاق', icon: '✨', color: '#00e5a0', desc: 'دیدن راه‌های تازه', missions: [
    { id: 'cr1', title: 'پنج استفاده', desc: 'برای یک شیء پنج کاربرد غیرمعمول بنویس.', type: 'worksheet', points: 10, fields: ['کاربرد ۱', 'کاربرد ۲', 'کاربرد ۳', 'کاربرد ۴', 'کاربرد ۵'] },
    { id: 'cr2', title: 'ترکیب عجیب', desc: 'دو چیز بی‌ربط را ترکیب کن و یک ایده تازه بساز.', type: 'worksheet', points: 10, fields: [{ label: 'ایده ترکیبی', type: 'textarea', min: 30 }] },
    { id: 'cr3', title: 'داستان خلاق', desc: 'بازی داستان خلاق را کامل کن.', type: 'game', game: 'story', points: 20 },
    { id: 'cr4', title: 'اگر جای... بودم', desc: 'اگر جای یک شخصیت معروف بودی چه می‌کردی؟', type: 'worksheet', points: 10, fields: [{ label: 'می‌کردم...', type: 'textarea', min: 30 }] },
    { id: 'cr5', title: 'ایده امروز', desc: 'یک ایده کوچک تازه امروز را بنویس.', type: 'worksheet', points: 15, fields: [{ label: 'ایده', type: 'textarea', min: 20 }] }
  ]},
  { id: 'critical', name: 'تفکر نقادانه', icon: '🔍', color: '#ffc94a', desc: 'پرسیدن، بررسی و تشخیص', missions: [
    { id: 'cc1', title: 'خبر یا شایعه', desc: 'یک خبر را بنویس و سه پرسش برای بررسی آن مطرح کن.', type: 'worksheet', points: 10, fields: ['خبر', 'پرسش ۱', 'پرسش ۲', 'پرسش ۳'] },
    { id: 'cc2', title: 'دو طرف', desc: 'یک موضوع بحث‌برانگیز را از دو طرف بنویس.', type: 'worksheet', points: 15, fields: ['طرف موافق', 'طرف مخالف'] },
    { id: 'cc3', title: 'کارت تشخیص', desc: 'بازی کارت موقعیت را کامل کن.', type: 'game', game: 'situation-cards', points: 20 },
    { id: 'cc4', title: 'تعصب من', desc: 'یک باور قبلی که تغییر کرد را بنویس.', type: 'worksheet', points: 10, fields: [{ label: 'باور قبلی و تغییرش', type: 'textarea', min: 30 }] },
    { id: 'cc5', title: 'پرسش‌های طلایی', desc: 'پنج پرسش بنویس که همیشه قبل از قبول کردن چیزی باید بپرسی.', type: 'worksheet', points: 15, fields: ['پرسش ۱', 'پرسش ۲', 'پرسش ۳', 'پرسش ۴', 'پرسش ۵'] }
  ]},
  { id: 'emotion', name: 'مدیریت هیجان', icon: '🌊', color: '#ff5c8a', desc: 'شناخت، پذیرش و تنظیم احساسات', missions: [
    { id: 'ec1', title: 'نام‌گذاری', desc: 'سه احساس قوی امروزت را نام‌گذاری کن.', type: 'worksheet', points: 10, fields: ['احساس ۱', 'احساس ۲', 'احساس ۳'] },
    { id: 'ec2', title: 'بدن و هیجان', desc: 'وقتی عصبانی می‌شوی بدنت چه حسی دارد؟ بنویس.', type: 'worksheet', points: 10, fields: [{ label: 'حس بدنی', type: 'textarea', min: 20 }] },
    { id: 'ec3', title: 'چرخ هیجان', desc: 'بازی چرخ هیجان را کامل کن.', type: 'game', game: 'emotion-wheel', points: 20 },
    { id: 'ec4', title: 'تنفس آرام', desc: 'بازی تنفس را کامل کن.', type: 'game', game: 'breathing', points: 20 },
    { id: 'ec5', title: 'تخلیه سالم', desc: 'پنج روش سالم تخلیه هیجان بنویس.', type: 'worksheet', points: 15, fields: ['روش ۱', 'روش ۲', 'روش ۳', 'روش ۴', 'روش ۵'] }
  ]},
  { id: 'stress', name: 'مدیریت استرس', icon: '🫧', color: '#a48bff', desc: 'آرام کردن ذهن و بدن', missions: [
    { id: 'st1', title: 'منابع استرس', desc: 'سه منبع استرس این هفته‌ات را بنویس.', type: 'worksheet', points: 10, fields: ['منبع ۱', 'منبع ۲', 'منبع ۳'] },
    { id: 'st2', title: 'تنفس جعبه‌ای', desc: 'بازی تنفس را کامل کن.', type: 'game', game: 'breathing', points: 20 },
    { id: 'st3', title: 'فهرست آرامش', desc: 'پنج چیز که آرامت می‌کند بنویس.', type: 'worksheet', points: 10, fields: ['آرام‌کننده ۱', 'آرام‌کننده ۲', 'آرام‌کننده ۳', 'آرام‌کننده ۴', 'آرام‌کننده ۵'] },
    { id: 'st4', title: 'بازی تمرکز', desc: 'بازی تمرکز را کامل کن.', type: 'game', game: 'focus-puzzle', points: 20 },
    { id: 'st5', title: 'برنامه آرامش', desc: 'یک برنامه هفتگی کوچک برای کاهش استرس بنویس.', type: 'worksheet', points: 15, fields: [{ label: 'برنامه', type: 'textarea', min: 40 }] }
  ]},
  { id: 'time', name: 'مدیریت زمان', icon: '⏰', color: '#00e5a0', desc: 'اولویت‌بندی و تمرکز', missions: [
    { id: 'ti1', title: 'اولویت‌ها', desc: 'سه اولویت امروزت را بنویس.', type: 'worksheet', points: 10, fields: ['اولویت ۱', 'اولویت ۲', 'اولویت ۳'] },
    { id: 'ti2', title: 'ماتریس زمان', desc: 'برای چهار کار، مهم/فوری را مشخص کن.', type: 'worksheet', points: 15, fields: ['کار ۱ (مهم/فوری؟)', 'کار ۲ (مهم/فوری؟)', 'کار ۳ (مهم/فوری؟)', 'کار ۴ (مهم/فوری؟)'] },
    { id: 'ti3', title: 'بازی تمرکز', desc: 'بازی تمرکز را کامل کن.', type: 'game', game: 'focus-puzzle', points: 20 },
    { id: 'ti4', title: 'دزد وقت', desc: 'سه چیز که وقتت را می‌دزدد بنویس.', type: 'worksheet', points: 10, fields: ['دزد ۱', 'دزد ۲', 'دزد ۳'] },
    { id: 'ti5', title: 'برنامه هفته', desc: 'یک برنامه هفتگی واقع‌بینانه بنویس.', type: 'worksheet', points: 15, fields: [{ label: 'برنامه', type: 'textarea', min: 40 }] }
  ]},
  { id: 'saying-no', name: 'مهارت نه گفتن', icon: '🛑', color: '#ffc94a', desc: 'مرز سالم و انتخاب آگاهانه', missions: [
    { id: 'sn1', title: 'نه‌های من', desc: 'سه چیز که این هفته نه گفتی یا باید می‌گفتی بنویس.', type: 'worksheet', points: 10, fields: ['نه ۱', 'نه ۲', 'نه ۳'] },
    { id: 'sn2', title: 'فشار همسالان', desc: 'یک موقعیت فشار دوستان را بنویس و راه نه گفتن پیشنهاد بده.', type: 'worksheet', points: 15, fields: [{ label: 'موقعیت و راه‌حل', type: 'textarea', min: 40 }] },
    { id: 'sn3', title: 'کارت موقعیت', desc: 'بازی کارت موقعیت را کامل کن.', type: 'game', game: 'situation-cards', points: 20 },
    { id: 'sn4', title: 'بدون احساس گناه', desc: 'بنویس چرا نه گفتن گاهی لازم است و گناه ندارد.', type: 'worksheet', points: 10, fields: [{ label: 'چرا نه گفتن لازم است', type: 'textarea', min: 30 }] },
    { id: 'sn5', title: 'جمله‌های آماده', desc: 'سه جمله آماده برای نه گفتن مؤدبانه بنویس.', type: 'worksheet', points: 15, fields: ['جمله ۱', 'جمله ۲', 'جمله ۳'] }
  ]},
  { id: 'anger-control', name: 'کنترل خشم', icon: '🔥', color: '#ff4d6d', desc: 'شناخت و مدیریت خشم', missions: [
    { id: 'ah1', title: 'محرک‌های خشم', desc: 'سه چیزی که تو را عصبانی می‌کند بنویس.', type: 'worksheet', points: 10, fields: ['محرک ۱', 'محرک ۲', 'محرک ۳'] },
    { id: 'ah2', title: 'نشانه‌های بدنی', desc: 'وقتی عصبانی می‌شوی بدنت چه نشانه‌هایی می‌دهد؟', type: 'worksheet', points: 10, fields: ['نشانه ۱', 'نشانه ۲', 'نشانه ۳'] },
    { id: 'ah3', title: 'تنفس هنگام خشم', desc: 'بازی تنفس را کامل کن.', type: 'game', game: 'breathing', points: 20 },
    { id: 'ah4', title: 'موقعیت خشم', desc: 'بازی کارت موقعیت را کامل کن.', type: 'game', game: 'situation-cards', points: 20 },
    { id: 'ah5', title: 'نامه به خودِ خشمگین', desc: 'برای خودت در لحظه‌ی خشم نامه‌ای بنویس.', type: 'worksheet', points: 15, fields: [{ label: 'نامه', type: 'textarea', min: 50 }] }
  ]},
  { id: 'assertiveness', name: 'جرات‌مندی', icon: '💪', color: '#7c5cff', desc: 'بیان نیازها بدون پرخاشگری', missions: [
    { id: 'as1', title: 'موقعیت‌های سخت', desc: 'سه موقعیتی که نتوانستی نظرت را بگویی بنویس.', type: 'worksheet', points: 10, fields: ['موقعیت ۱', 'موقعیت ۲', 'موقعیت ۳'] },
    { id: 'as2', title: 'حقوق من', desc: 'پنج حق شخصی خودت را بنویس.', type: 'worksheet', points: 10, fields: ['حق ۱', 'حق ۲', 'حق ۳', 'حق ۴', 'حق ۵'] },
    { id: 'as3', title: 'کارت جرات‌مندی', desc: 'بازی کارت موقعیت را کامل کن.', type: 'game', game: 'situation-cards', points: 20 },
    { id: 'as4', title: 'درخواست کردن', desc: 'یک درخواست محترمانه بنویس که می‌خواهی بکنی.', type: 'worksheet', points: 10, fields: [{ label: 'درخواست', type: 'textarea', min: 30 }] },
    { id: 'as5', title: 'جمله‌های جرات‌مندانه', desc: 'سه جمله جرات‌مندانه برای موقعیت‌های سخت بنویس.', type: 'worksheet', points: 15, fields: ['جمله ۱', 'جمله ۲', 'جمله ۳'] }
  ]},
  { id: 'self-care', name: 'خودمراقبتی', icon: '🌱', color: '#00e5a0', desc: 'مراقبت روزانه از خود', missions: [
    { id: 'sc1', title: 'عادت‌های سلامت', desc: 'سه عادت خوب برای سلامتت بنویس.', type: 'worksheet', points: 10, fields: ['عادت ۱', 'عادت ۲', 'عادت ۳'] },
    { id: 'sc2', title: 'مرزهای انرژی', desc: 'چه چیزهایی انرژی‌ات را می‌گیرد؟', type: 'worksheet', points: 10, fields: [{ label: 'انرژی‌گیرها', type: 'textarea', min: 30 }] },
    { id: 'sc3', title: 'پازل حافظه', desc: 'بازی حافظه را کامل کن.', type: 'game', game: 'memory', points: 20 },
    { id: 'sc4', title: 'برنامه استراحت', desc: 'یک برنامه استراحت روزانه بنویس.', type: 'worksheet', points: 10, fields: [{ label: 'برنامه استراحت', type: 'textarea', min: 30 }] },
    { id: 'sc5', title: 'هدیه به خود', desc: 'سه هدیه کوچک به خودت بده.', type: 'worksheet', points: 15, fields: ['هدیه ۱', 'هدیه ۲', 'هدیه ۳'] }
  ]}
];

export function findSkill(id) { return SKILLS.find(s => s.id === id); }
export function findMission(skillId, missionId) {
  const s = findSkill(skillId);
  return s ? s.missions.find(m => m.id === missionId) : null;
}
export function levelOf(score) {
  let lvl = LEVELS[0];
  for (const l of LEVELS) if (score >= l.min) lvl = l;
  const idx = LEVELS.indexOf(lvl);
  const next = LEVELS[idx + 1] || null;
  return { ...lvl, index: idx, next };
}
