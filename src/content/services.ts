import {
  Activity,
  BrickWall,
  Cable,
  CircuitBoard,
  Gauge,
  House,
  Lightbulb,
  Network,
  PanelTop,
  Plug,
  RefreshCw,
  SearchCheck,
  Sparkles,
  Store,
  ToggleRight,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/lib/locales";

export type ServiceGroup = "install" | "panels" | "lighting" | "diagnostics" | "objects";

type ServiceText = { title: string; short: string; intro: string; includes: string[] };

export type Service = {
  slug: string;
  group: ServiceGroup;
  icon: LucideIcon;
  /** Unsplash photo id */
  image: string;
} & Record<Locale, ServiceText>;

export const services: Service[] = [
  {
    slug: "montazh-elektroprovodki",
    group: "install",
    icon: Cable,
    image: "photo-1601462904263-f2fa0c851cb9",
    ru: {
      title: "Монтаж электропроводки",
      short: "Разводка силовых и осветительных линий по согласованной схеме с расчётом нагрузки.",
      intro:
        "Проектируем и прокладываем проводку так, чтобы сеть выдерживала реальную нагрузку: кухня, кондиционеры, бойлер и бытовая техника получают отдельные линии с правильным сечением кабеля и защитой.",
      includes: [
        "Схема расстановки точек и расчёт нагрузки",
        "Прокладка медного кабеля нужного сечения",
        "Разделение линий на группы: свет, розетки, мощные потребители",
        "Монтаж распаечных и подрозетных коробок",
        "Проверка изоляции и маркировка линий",
      ],
    },
    uz: {
      title: "Elektr simlarini montaj qilish",
      short: "Kuch va yoritish liniyalarini yuklama hisobi bilan kelishilgan sxema boʻyicha tortish.",
      intro:
        "Elektr tarmogʻini haqiqiy yuklamaga bardosh beradigan qilib loyihalaymiz va yotqizamiz: oshxona, konditsionerlar, boyler va maishiy texnika toʻgʻri kesimli kabel va himoyaga ega alohida liniyalarga ulanadi.",
      includes: [
        "Nuqtalar joylashuvi sxemasi va yuklama hisobi",
        "Kerakli kesimdagi mis kabelni yotqizish",
        "Liniyalarni guruhlarga ajratish: yoritish, rozetkalar, quvvatli isteʼmolchilar",
        "Taqsimlash va rozetka ostki qutilarini oʻrnatish",
        "Izolyatsiyani tekshirish va liniyalarni markirovka qilish",
      ],
    },
  },
  {
    slug: "ustanovka-elektroshchitov",
    group: "panels",
    icon: PanelTop,
    image: "photo-1544724569-5f546fd6f2b5",
    ru: {
      title: "Установка электрощитов",
      short: "Монтаж квартирных, этажных и уличных щитов с подключением ввода и групповых линий.",
      intro:
        "Электрощит — сердце электросети объекта. Устанавливаем встраиваемые и навесные щиты, подключаем вводной кабель и групповые линии, проверяем работу защитных устройств.",
      includes: [
        "Подбор корпуса щита под количество модулей",
        "Встраиваемый или навесной монтаж",
        "Подключение вводного кабеля и групповых линий",
        "Подключение защитного заземления",
        "Проверка автоматов и УЗО после подключения",
      ],
    },
    uz: {
      title: "Elektr shchitlarini oʻrnatish",
      short: "Xonadon, qavat va koʻcha shchitlarini kirish va guruh liniyalarini ulagan holda oʻrnatish.",
      intro:
        "Elektr shchiti — obyekt elektr tarmogʻining yuragi. Devorga oʻrnatiladigan va osma shchitlarni montaj qilamiz, kirish kabeli va guruh liniyalarini ulaymiz, himoya qurilmalari ishini tekshiramiz.",
      includes: [
        "Modullar soniga mos shchit korpusini tanlash",
        "Devor ichiga yoki osma montaj",
        "Kirish kabeli va guruh liniyalarini ulash",
        "Himoya yerga ulanishini ulash",
        "Ulangandan soʻng avtomatlar va UZOni tekshirish",
      ],
    },
  },
  {
    slug: "sborka-elektroshchitov",
    group: "panels",
    icon: CircuitBoard,
    image: "photo-1576446468729-7674e99608f5",
    ru: {
      title: "Сборка электрощитов",
      short: "Сборка щитов по схеме: автоматы, УЗО, дифавтоматы, реле напряжения, маркировка.",
      intro:
        "Собираем щиты под конкретный объект: подбираем номиналы автоматов под сечение кабеля, ставим УЗО и реле напряжения, аккуратно раскладываем провода и маркируем каждую группу.",
      includes: [
        "Однолинейная схема щита",
        "Подбор номиналов автоматических выключателей",
        "Установка УЗО, дифавтоматов и реле напряжения",
        "Аккуратная разводка шин и проводов",
        "Маркировка групп и передача схемы владельцу",
      ],
    },
    uz: {
      title: "Elektr shchitlarini yigʻish",
      short: "Shchitlarni sxema boʻyicha yigʻish: avtomatlar, UZO, difavtomatlar, kuchlanish relesi, markirovka.",
      intro:
        "Shchitlarni aniq obyekt uchun yigʻamiz: avtomatlar nominalini kabel kesimiga moslab tanlaymiz, UZO va kuchlanish relesini oʻrnatamiz, simlarni tartibli joylashtiramiz va har bir guruhni markirovka qilamiz.",
      includes: [
        "Shchitning bir chiziqli sxemasi",
        "Avtomatik oʻchirgichlar nominalini tanlash",
        "UZO, difavtomatlar va kuchlanish relesini oʻrnatish",
        "Shinalar va simlarni tartibli ulash",
        "Guruhlarni markirovka qilish va sxemani egasiga topshirish",
      ],
    },
  },
  {
    slug: "protyazhka-kabelya",
    group: "install",
    icon: Network,
    image: "photo-1761507320645-b11a00bfcc34",
    ru: {
      title: "Протяжка кабеля",
      short: "Прокладка силовых и слаботочных кабелей в гофре, кабель-каналах, лотках и под землёй.",
      intro:
        "Прокладываем кабель скрыто и открыто: в стенах, полу, за подвесным потолком, по лоткам и в земле. Кабель защищаем гофротрубой или каналом, чтобы его можно было обслуживать и заменить.",
      includes: [
        "Выбор трассы и способа прокладки",
        "Прокладка в гофротрубе, кабель-канале или лотке",
        "Силовые линии и слаботочные сети (интернет, ТВ)",
        "Подземная прокладка к постройкам на участке",
        "Проверка целостности и изоляции кабеля",
      ],
    },
    uz: {
      title: "Kabel tortish",
      short: "Kuch va kuchsiz tok kabellarini gofra, kabel-kanal, lotok va yer ostida yotqizish.",
      intro:
        "Kabelni yashirin va ochiq usulda yotqizamiz: devor, pol ichida, osma shift ortida, lotoklarda va yer ostida. Kabelni keyinchalik xizmat koʻrsatish va almashtirish mumkin boʻlishi uchun gofra quvur yoki kanal bilan himoyalaymiz.",
      includes: [
        "Trassa va yotqizish usulini tanlash",
        "Gofra quvur, kabel-kanal yoki lotokda yotqizish",
        "Kuch liniyalari va kuchsiz tok tarmoqlari (internet, TV)",
        "Hovlidagi inshootlarga yer ostidan yotqizish",
        "Kabel butunligi va izolyatsiyasini tekshirish",
      ],
    },
  },
  {
    slug: "shtroblenie-sten",
    group: "install",
    icon: BrickWall,
    image: "photo-1623161551706-318825cd18ef",
    ru: {
      title: "Штробление стен",
      short: "Ровные штробы под кабель и подрозетники в кирпиче, бетоне и газоблоке.",
      intro:
        "Штробы прокладываем строго вертикально и горизонтально — так трассы кабеля легко найти при дальнейшем ремонте. Глубину выбираем с учётом материала стены и толщины штукатурки.",
      includes: [
        "Разметка трасс по уровню",
        "Штробление кирпича, бетона и газоблока",
        "Высверливание отверстий под подрозетники",
        "Минимизация пыли при работе",
        "Заделка штроб после прокладки кабеля",
      ],
    },
    uz: {
      title: "Devorlarni shtroblash",
      short: "Gʻisht, beton va gazoblokda kabel va rozetka qutilari uchun tekis ariqchalar ochish.",
      intro:
        "Ariqchalarni (shtrobalarni) qatʼiy vertikal va gorizontal ochamiz — keyingi taʼmirlashda kabel trassasini topish oson boʻladi. Chuqurlikni devor materiali va suvoq qalinligini hisobga olib tanlaymiz.",
      includes: [
        "Trassalarni sath boʻyicha belgilash",
        "Gʻisht, beton va gazoblokni shtroblash",
        "Rozetka qutilari uchun teshiklar ochish",
        "Ish vaqtida changni kamaytirish",
        "Kabel yotqizilgandan soʻng ariqchalarni berkitish",
      ],
    },
  },
  {
    slug: "montazh-rozetok",
    group: "install",
    icon: Plug,
    image: "photo-1484024091473-858a1e7ece52",
    ru: {
      title: "Монтаж розеток",
      short: "Установка и перенос розеток, силовые розетки для плиты, духовки и кондиционера.",
      intro:
        "Устанавливаем розетки там, где они действительно нужны: у рабочего стола, кухонной столешницы, телевизора и кровати. Для мощной техники прокладываем отдельные линии.",
      includes: [
        "Установка подрозетников и розеток",
        "Перенос и добавление новых точек",
        "Силовые розетки для плиты и духового шкафа",
        "Розетки с заземлением и защитными шторками",
        "Проверка полярности и наличия заземления",
      ],
    },
    uz: {
      title: "Rozetkalarni oʻrnatish",
      short: "Rozetkalarni oʻrnatish va koʻchirish, plita, duxovka va konditsioner uchun quvvatli rozetkalar.",
      intro:
        "Rozetkalarni haqiqatan kerak joyga oʻrnatamiz: ish stoli, oshxona stoli, televizor va karavot yonida. Quvvatli texnika uchun alohida liniyalar tortamiz.",
      includes: [
        "Rozetka qutilari va rozetkalarni oʻrnatish",
        "Nuqtalarni koʻchirish va yangilarini qoʻshish",
        "Plita va duxovka uchun quvvatli rozetkalar",
        "Yerga ulangan va himoya pardali rozetkalar",
        "Qutblilik va yerga ulanish mavjudligini tekshirish",
      ],
    },
  },
  {
    slug: "ustanovka-vyklyuchateley",
    group: "install",
    icon: ToggleRight,
    image: "photo-1556217994-22de7face210",
    ru: {
      title: "Установка выключателей",
      short: "Одно- и многоклавишные, проходные, перекрёстные выключатели и диммеры.",
      intro:
        "Продумываем управление светом так, чтобы им было удобно пользоваться: проходные выключатели в коридоре и спальне, диммеры для гостиной, отдельные клавиши для зон освещения.",
      includes: [
        "Одно- и многоклавишные выключатели",
        "Проходные и перекрёстные схемы",
        "Установка диммеров",
        "Монтаж на одной высоте по разметке",
        "Проверка работы всех групп освещения",
      ],
    },
    uz: {
      title: "Oʻchirgichlarni oʻrnatish",
      short: "Bir va koʻp klavishli, oʻtuvchi, kesishuvchi oʻchirgichlar va dimmerlar.",
      intro:
        "Yoritishni boshqarishni qulay qilib rejalashtiramiz: yoʻlak va yotoqxonada oʻtuvchi oʻchirgichlar, mehmonxona uchun dimmerlar, yoritish zonalari uchun alohida klavishlar.",
      includes: [
        "Bir va koʻp klavishli oʻchirgichlar",
        "Oʻtuvchi va kesishuvchi sxemalar",
        "Dimmerlarni oʻrnatish",
        "Belgilash boʻyicha bir xil balandlikda montaj",
        "Barcha yoritish guruhlari ishini tekshirish",
      ],
    },
  },
  {
    slug: "montazh-osveshcheniya",
    group: "lighting",
    icon: Lightbulb,
    image: "photo-1455043390614-7a8273cd8209",
    ru: {
      title: "Монтаж освещения",
      short: "Люстры, точечные и трековые светильники, бра, уличное и фасадное освещение.",
      intro:
        "Подключаем любые светильники — от люстры до трековых систем и уличных прожекторов. Помогаем разбить свет на сценарии: общий, рабочий и декоративный.",
      includes: [
        "Монтаж люстр, бра и подвесных светильников",
        "Точечные светильники в натяжном и гипсокартонном потолке",
        "Трековые и магнитные системы",
        "Уличное и фасадное освещение",
        "Разделение освещения на группы и сценарии",
      ],
    },
    uz: {
      title: "Yoritishni montaj qilish",
      short: "Qandillar, nuqtali va trekli chiroqlar, bra, koʻcha va fasad yoritishi.",
      intro:
        "Har qanday chiroqni ulaymiz — qandildan tortib trek tizimlari va koʻcha projektorlarigacha. Yoritishni ssenariylarga ajratishga yordam beramiz: umumiy, ishchi va dekorativ.",
      includes: [
        "Qandil, bra va osma chiroqlarni montaj qilish",
        "Tortma va gipsokarton shiftda nuqtali chiroqlar",
        "Trekli va magnitli tizimlar",
        "Koʻcha va fasad yoritishi",
        "Yoritishni guruhlar va ssenariylarga ajratish",
      ],
    },
  },
  {
    slug: "led-podsvetka",
    group: "lighting",
    icon: Sparkles,
    image: "photo-1584259097630-4d5cb684a0ec",
    ru: {
      title: "LED-подсветка",
      short: "Скрытая подсветка потолков, ниш, лестниц и кухонной зоны в алюминиевом профиле.",
      intro:
        "LED-подсветка создаёт мягкий свет и визуально увеличивает пространство. Монтируем ленту в алюминиевый профиль с рассеивателем, подбираем блок питания с запасом и размещаем его так, чтобы к нему был доступ.",
      includes: [
        "Подбор ленты по яркости и цветовой температуре",
        "Монтаж в алюминиевый профиль с рассеивателем",
        "Расчёт и установка блоков питания",
        "Диммирование и управление с пульта",
        "Подсветка потолка, ниш, лестниц и кухни",
      ],
    },
    uz: {
      title: "LED yoritish",
      short: "Shift, tokcha, zinapoya va oshxona zonasining alyuminiy profildagi yashirin yoritilishi.",
      intro:
        "LED yoritish yumshoq yorugʻlik beradi va xonani vizual kengaytiradi. Lentani tarqatuvchili alyuminiy profilga oʻrnatamiz, quvvat blokini zaxira bilan tanlaymiz va unga kirish oson boʻladigan joyga joylashtiramiz.",
      includes: [
        "Lentani yorqinlik va rang harorati boʻyicha tanlash",
        "Tarqatuvchili alyuminiy profilga montaj",
        "Quvvat bloklarini hisoblash va oʻrnatish",
        "Dimmerlash va pult orqali boshqarish",
        "Shift, tokcha, zinapoya va oshxonani yoritish",
      ],
    },
  },
  {
    slug: "zamena-provodki",
    group: "install",
    icon: RefreshCw,
    image: "photo-1635335874521-7987db781153",
    ru: {
      title: "Замена старой проводки",
      short: "Замена алюминиевой и изношенной проводки на медную с новым щитом и защитой.",
      intro:
        "Старая алюминиевая проводка не рассчитана на современную технику: контакты греются, изоляция трескается. Меняем её на медный кабель, собираем новый щит с УЗО и делим сеть на группы.",
      includes: [
        "Оценка состояния существующей сети",
        "Демонтаж старой проводки",
        "Новая медная проводка с разделением на группы",
        "Новый щит с автоматами и УЗО",
        "Замер изоляции и проверка защиты при сдаче",
      ],
    },
    uz: {
      title: "Eski elektr simlarini almashtirish",
      short: "Alyuminiy va eskirgan simlarni yangi shchit va himoya bilan mis simlarga almashtirish.",
      intro:
        "Eski alyuminiy simlar zamonaviy texnikaga moʻljallanmagan: kontaktlar qiziydi, izolyatsiya yoriladi. Ularni mis kabelga almashtiramiz, UZO bilan yangi shchit yigʻamiz va tarmoqni guruhlarga ajratamiz.",
      includes: [
        "Mavjud tarmoq holatini baholash",
        "Eski simlarni demontaj qilish",
        "Guruhlarga ajratilgan yangi mis simlar",
        "Avtomatlar va UZO bilan yangi shchit",
        "Topshirishda izolyatsiyani oʻlchash va himoyani tekshirish",
      ],
    },
  },
  {
    slug: "diagnostika-elektriki",
    group: "diagnostics",
    icon: Activity,
    image: "photo-1758101755915-462eddc23f57",
    ru: {
      title: "Диагностика электрики",
      short: "Проверка состояния сети: изоляция, заземление, защита, нагрев контактов.",
      intro:
        "Диагностика показывает реальное состояние электросети перед покупкой квартиры, ремонтом или подключением мощной техники. По итогам вы получаете список проблем и рекомендации.",
      includes: [
        "Осмотр щита и состояния автоматов",
        "Измерение сопротивления изоляции линий",
        "Проверка заземления и работы УЗО",
        "Поиск перегретых и ослабленных контактов",
        "Отчёт с рекомендациями по исправлению",
      ],
    },
    uz: {
      title: "Elektr tarmogʻini diagnostika qilish",
      short: "Tarmoq holatini tekshirish: izolyatsiya, yerga ulash, himoya, kontaktlar qizishi.",
      intro:
        "Diagnostika kvartira sotib olish, taʼmirlash yoki quvvatli texnikani ulashdan oldin elektr tarmogʻining haqiqiy holatini koʻrsatadi. Natijada muammolar roʻyxati va tavsiyalarni olasiz.",
      includes: [
        "Shchit va avtomatlar holatini koʻzdan kechirish",
        "Liniyalar izolyatsiya qarshiligini oʻlchash",
        "Yerga ulash va UZO ishini tekshirish",
        "Qizigan va boʻshashgan kontaktlarni aniqlash",
        "Tuzatish boʻyicha tavsiyalar bilan hisobot",
      ],
    },
  },
  {
    slug: "poisk-neispravnostey",
    group: "diagnostics",
    icon: SearchCheck,
    image: "photo-1553873002-785d775854c9",
    ru: {
      title: "Поиск неисправностей",
      short: "Выбивает автомат, срабатывает УЗО, нет света в комнате — находим причину и устраняем.",
      intro:
        "Находим причину неисправности последовательной проверкой линий измерительными приборами, а не заменой всего подряд. После поиска устраняем проблему и проверяем линию повторно.",
      includes: [
        "Выезд и опрос о симптомах неисправности",
        "Поиск обрыва, короткого замыкания и утечки",
        "Проверка розеток, выключателей и коробок",
        "Устранение причины неисправности",
        "Повторная проверка линии после ремонта",
      ],
    },
    uz: {
      title: "Nosozliklarni aniqlash",
      short: "Avtomat oʻchib qoladi, UZO ishlaydi, xonada chiroq yoʻq — sababini topamiz va bartaraf etamiz.",
      intro:
        "Nosozlik sababini hamma narsani ketma-ket almashtirish bilan emas, liniyalarni oʻlchov asboblari bilan tekshirib topamiz. Shundan soʻng muammoni bartaraf etamiz va liniyani qayta tekshiramiz.",
      includes: [
        "Chiqish va nosozlik belgilari haqida soʻrash",
        "Uzilish, qisqa tutashuv va tok sizishini aniqlash",
        "Rozetkalar, oʻchirgichlar va qutilarni tekshirish",
        "Nosozlik sababini bartaraf etish",
        "Taʼmirdan soʻng liniyani qayta tekshirish",
      ],
    },
  },
  {
    slug: "elektromontazh-kvartir",
    group: "objects",
    icon: Gauge,
    image: "photo-1741764014072-68953e93cd48",
    ru: {
      title: "Электромонтаж квартир",
      short: "Электрика под ключ в новостройках и вторичном жилье: от схемы до сдачи.",
      intro:
        "Делаем электрику в квартире от проекта до финальной проверки: схема точек, штробление, проводка, щит, розетки, выключатели и освещение. Согласуем этапы с другими ремонтными работами.",
      includes: [
        "План розеток, выключателей и светильников",
        "Штробление и прокладка кабеля",
        "Сборка и установка квартирного щита",
        "Чистовой монтаж электроустановочных изделий",
        "Проверка всех линий и передача схемы",
      ],
    },
    uz: {
      title: "Xonadonlarda elektr montaji",
      short: "Yangi va ikkilamchi uy-joylarda kalitga topshirish asosida elektr ishlari: sxemadan topshirishgacha.",
      intro:
        "Kvartirada elektr ishlarini loyihadan yakuniy tekshiruvgacha bajaramiz: nuqtalar sxemasi, shtroblash, simlar, shchit, rozetkalar, oʻchirgichlar va yoritish. Bosqichlarni boshqa taʼmirlash ishlari bilan kelishib olamiz.",
      includes: [
        "Rozetka, oʻchirgich va chiroqlar rejasi",
        "Shtroblash va kabel yotqizish",
        "Xonadon shchitini yigʻish va oʻrnatish",
        "Elektr oʻrnatish buyumlarini yakuniy montaj qilish",
        "Barcha liniyalarni tekshirish va sxemani topshirish",
      ],
    },
  },
  {
    slug: "elektromontazh-domov",
    group: "objects",
    icon: House,
    image: "photo-1580587771525-78b9dba3b914",
    ru: {
      title: "Электромонтаж частных домов",
      short: "Ввод, главный щит, поэтажная разводка, заземление и освещение участка.",
      intro:
        "В частном доме электрика сложнее: ввод от линии, главный и этажные щиты, контур заземления, линии к постройкам и уличное освещение. Продумываем систему целиком, с запасом под будущие нагрузки.",
      includes: [
        "Ввод и главный распределительный щит",
        "Этажные щиты и разводка по помещениям",
        "Контур защитного заземления",
        "Линии к гаражу, бане и другим постройкам",
        "Уличное и ландшафтное освещение",
      ],
    },
    uz: {
      title: "Xususiy uylarda elektr montaji",
      short: "Kirish, bosh shchit, qavatlar boʻyicha tarqatish, yerga ulash va hovli yoritishi.",
      intro:
        "Xususiy uyda elektr tizimi murakkabroq: liniyadan kirish, bosh va qavat shchitlari, yerga ulash konturi, inshootlarga liniyalar va koʻcha yoritishi. Tizimni kelajakdagi yuklamalar uchun zaxira bilan yaxlit rejalashtiramiz.",
      includes: [
        "Kirish va bosh taqsimlash shchiti",
        "Qavat shchitlari va xonalar boʻyicha tarqatish",
        "Himoya yerga ulash konturi",
        "Garaj, hammom va boshqa inshootlarga liniyalar",
        "Koʻcha va landshaft yoritishi",
      ],
    },
  },
  {
    slug: "elektromontazh-kommercheskih-pomeshcheniy",
    group: "objects",
    icon: Store,
    image: "photo-1631193816258-28b44b21e78b",
    ru: {
      title: "Электромонтаж коммерческих помещений",
      short: "Офисы, магазины, кафе и салоны: розеточные группы, освещение, выделенные линии.",
      intro:
        "Для бизнеса важно, чтобы электрика не останавливала работу. Проектируем розеточные группы под рабочие места и оборудование, освещение торгового зала и выделенные линии для серверной, кассы и холодильников.",
      includes: [
        "Розеточные группы под рабочие места",
        "Выделенные линии для оборудования",
        "Освещение офисов, залов и витрин",
        "Щиты с учётом нагрузки и резервирования",
        "Работы в согласованное время, в том числе вечером",
      ],
    },
    uz: {
      title: "Tijorat binolarida elektr montaji",
      short: "Ofislar, doʻkonlar, kafe va salonlar: rozetka guruhlari, yoritish, ajratilgan liniyalar.",
      intro:
        "Biznes uchun elektr tizimi ishni toʻxtatmasligi muhim. Ish joylari va uskunalar uchun rozetka guruhlarini, savdo zali yoritishini hamda server, kassa va muzlatgichlar uchun ajratilgan liniyalarni loyihalaymiz.",
      includes: [
        "Ish joylari uchun rozetka guruhlari",
        "Uskunalar uchun ajratilgan liniyalar",
        "Ofis, zal va vitrinalarni yoritish",
        "Yuklama va zaxiralashni hisobga olgan shchitlar",
        "Kelishilgan vaqtda, jumladan kechqurun ishlash",
      ],
    },
  },
];

export const serviceSlugs = services.map((s) => s.slug);
export const getService = (slug: string) => services.find((s) => s.slug === slug);

/** Unsplash image URL helper (images are served through next/image) */
export const photo = (id: string) => `https://images.unsplash.com/${id}`;
