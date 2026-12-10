export type LegacyNewsLocale = "en" | "id" | "ru" | "uz";

export const legacyNewsItem = {
  publishedAt: null,
  slug: "mecca-hotel-tashkent-international-tourism-fair",
  image: "/images/news/titf-handshake.jpg",
  imageWidth: 1280,
  imageHeight: 853,
  supportingImages: ["/images/news/titf-signing.jpg", "/images/news/titf-delegation.jpg"],
  video: "/videos/news/titf-handover.mp4",
};

export function newsPath(locale: LegacyNewsLocale, slug?: string) {
  return `/${locale}/news${slug ? `/${slug}` : ""}`;
}

export type LegacyNewsCopy = {
  nav: string; eyebrow: string; title: string; intro: string;
  featured: string; category: string; location: string; format: string;
  read: string; back: string; videoTitle: string; videoIntro: string;
  watch: string; videoFallback: string;
  article: {
    title: string; excerpt: string; alt: string; caption: string;
    lead: string; sections: { title: string; paragraphs: string[] }[];
    photos: { alt: string; caption: string }[];
    filmCaption: string;
  };
};

const originalNewsCopy: Record<Exclude<LegacyNewsLocale, "id">, LegacyNewsCopy> = {
  en: {
    nav: "News", eyebrow: "The Mecca journal", title: "Stories & perspectives",
    intro: "News, partnerships and moments from Mecca Boutique Hotel, shared through words and film.",
    featured: "Featured story", category: "Partnerships", location: "Tashkent, Uzbekistan",
    format: "Article & video", read: "Read the story", back: "All news",
    videoTitle: "In focus: the official handover",
    videoIntro: "A closer look at the signing and appointment, captured on film at TITF.",
    watch: "Watch the event film", videoFallback: "Open the event video",
    article: {
      title: "Mecca Hotel appointed an official participant at TITF",
      excerpt: "An official handover and signing alongside Mr. Riskulov Akbar Tolibjonovich mark a new step in tourism and hospitality cooperation between Indonesia and Uzbekistan.",
      alt: "Representatives shake hands during the official handover at the Tashkent International Tourism Fair",
      caption: "A handshake marks the official handover at the Tashkent International Tourism Fair (TITF).",
      photos: [
        { alt: "Representatives sign documents at TITF with the flags of Uzbekistan and Indonesia on the table", caption: "The signing ceremony at TITF, with the flags of Uzbekistan and Indonesia." },
        { alt: "Five participants pose together in front of the TITF backdrop", caption: "Participants gather for a group photograph following the ceremony." },
      ],
      lead: "Mecca Hotel has marked its appointment as an official participant at the Tashkent International Tourism Fair (TITF), following an official handover and signing alongside Mr. Riskulov Akbar Tolibjonovich. The occasion represents a significant step in the hotel’s engagement with the international tourism and hospitality community.",
      sections: [
        { title: "A platform for international cooperation", paragraphs: [
          "The appointment places Mecca Hotel within a forum for dialogue and exchange across the tourism sector. Participation at TITF provides an opportunity to introduce the hotel to international industry partners and build relationships around the shared priorities of tourism and hospitality.",
          "The formal handover reflects EGI Resources’ commitment to international collaboration and to developing its presence in global markets. For Mecca Hotel, it offers a foundation for further conversations with partners seeking closer connections with Uzbekistan."
        ] },
        { title: "Strengthening links between Indonesia and Uzbekistan", paragraphs: [
          "The partnership brings an Indonesia–Uzbekistan perspective to the hotel’s international engagement. It highlights the role hospitality can play in connecting people, businesses and destinations, while creating space for the exchange of ideas and experience.",
          "Mecca Hotel’s participation at TITF is a step towards stronger professional relationships across both markets. The focus is on building those connections through sustained dialogue, mutual understanding and a shared commitment to welcoming international travellers."
        ] }
      ],
      filmCaption: "Event film documenting the official handover and signing at TITF."
    }
  },
  ru: {
    nav: "Новости", eyebrow: "Журнал Mecca", title: "События и истории",
    intro: "Новости, партнёрства и важные моменты Mecca Boutique Hotel — в статьях и видео.",
    featured: "Главная история", category: "Партнёрство", location: "Ташкент, Узбекистан",
    format: "Статья и видео", read: "Читать статью", back: "Все новости",
    videoTitle: "В фокусе: официальная церемония",
    videoIntro: "Видеорепортаж о подписании и официальном назначении на TITF.",
    watch: "Смотреть видео события", videoFallback: "Открыть видео события",
    article: {
      title: "Mecca Hotel стал официальным участником TITF",
      excerpt: "Официальная церемония и подписание с участием господина Рискулова Акбара Толибжоновича стали новым шагом в сотрудничестве Индонезии и Узбекистана в сфере туризма и гостеприимства.",
      alt: "Рукопожатие представителей на официальной церемонии Ташкентской международной туристической ярмарки",
      caption: "Рукопожатие в ходе официальной церемонии на Ташкентской международной туристической ярмарке (TITF).",
      photos: [
        { alt: "Представители подписывают документы на TITF; на столе флаги Узбекистана и Индонезии", caption: "Церемония подписания на TITF с флагами Узбекистана и Индонезии." },
        { alt: "Пять участников позируют для совместного снимка на фоне стенда TITF", caption: "Общая фотография участников после церемонии." },
      ],
      lead: "Mecca Hotel получил статус официального участника Ташкентской международной туристической ярмарки (TITF). Назначение было отмечено официальной церемонией и подписанием с участием господина Рискулова Акбара Толибжоновича. Это событие стало важным шагом в развитии связей отеля с международным туристическим и гостиничным сообществом.",
      sections: [
        { title: "Площадка для международного сотрудничества", paragraphs: [
          "Участие в TITF открывает для Mecca Hotel возможности для профессионального диалога и обмена опытом в туристической отрасли. Ярмарка позволяет представить отель международным партнёрам и выстраивать отношения на основе общих интересов в сфере туризма и гостеприимства.",
          "Официальная церемония отражает приверженность EGI Resources международному сотрудничеству и развитию своего присутствия на мировых рынках. Для Mecca Hotel это основа для дальнейшего диалога с партнёрами, заинтересованными в укреплении связей с Узбекистаном."
        ] },
        { title: "Укрепление связей между Индонезией и Узбекистаном", paragraphs: [
          "Партнёрство придаёт международной деятельности отеля особое индонезийско-узбекское направление. Оно подчёркивает роль гостеприимства в сближении людей, компаний и туристических направлений, создавая пространство для обмена идеями и опытом.",
          "Участие Mecca Hotel в TITF — шаг к укреплению профессиональных отношений между двумя рынками. В центре внимания — последовательный диалог, взаимопонимание и общее стремление радушно принимать международных путешественников."
        ] }
      ],
      filmCaption: "Видео официальной церемонии и подписания на TITF."
    }
  },
  uz: {
    nav: "Yangiliklar", eyebrow: "Mecca jurnali", title: "Voqealar va hikoyalar",
    intro: "Mecca Boutique Hotel yangiliklari, hamkorliklari va muhim lahzalari — maqolalar va videolarda.",
    featured: "Asosiy maqola", category: "Hamkorlik", location: "Toshkent, O‘zbekiston",
    format: "Maqola va video", read: "Maqolani o‘qish", back: "Barcha yangiliklar",
    videoTitle: "Diqqat markazida: rasmiy topshirish marosimi",
    videoIntro: "TITF doirasidagi imzolash va rasmiy tayinlov marosimidan videolavha.",
    watch: "Tadbir videosini ko‘rish", videoFallback: "Tadbir videosini ochish",
    article: {
      title: "Mecca Hotel TITFning rasmiy ishtirokchisi etib tayinlandi",
      excerpt: "Janob Riskulov Akbar Tolibjonovich ishtirokidagi rasmiy topshirish va imzolash marosimi Indoneziya va O‘zbekiston o‘rtasidagi turizm hamda mehmondo‘stlik hamkorligida yangi qadam bo‘ldi.",
      alt: "Toshkent xalqaro turizm yarmarkasidagi rasmiy topshirish marosimida vakillar qo‘l siqishmoqda",
      caption: "Toshkent xalqaro turizm yarmarkasidagi (TITF) rasmiy topshirish marosimida qo‘l siqish lahzasi.",
      photos: [
        { alt: "Vakillar TITFda hujjatlarni imzolamoqda; stolda O‘zbekiston va Indoneziya bayroqlari", caption: "O‘zbekiston va Indoneziya bayroqlari bilan TITFdagi imzolash marosimi." },
        { alt: "Besh nafar ishtirokchi TITF yozuvi fonida birgalikda suratga tushmoqda", caption: "Marosimdan so‘ng ishtirokchilarning umumiy surati." },
      ],
      lead: "Mecca Hotel Toshkent xalqaro turizm yarmarkasining (TITF) rasmiy ishtirokchisi etib tayinlandi. Ushbu tayinlov janob Riskulov Akbar Tolibjonovich ishtirokidagi rasmiy topshirish va imzolash marosimi bilan nishonlandi. Bu voqea mehmonxonaning xalqaro turizm va mehmondo‘stlik hamjamiyati bilan aloqalarini rivojlantirishda muhim qadam bo‘ldi.",
      sections: [
        { title: "Xalqaro hamkorlik uchun maydon", paragraphs: [
          "TITFdagi ishtirok Mecca Hotel uchun turizm sohasi vakillari bilan muloqot qilish va tajriba almashish imkoniyatini yaratadi. Yarmarka mehmonxonani xalqaro hamkorlarga tanishtirish hamda turizm va mehmondo‘stlikdagi umumiy manfaatlar asosida aloqalar o‘rnatish uchun maydon bo‘lib xizmat qiladi.",
          "Rasmiy topshirish marosimi EGI Resources kompaniyasining xalqaro hamkorlik va jahon bozorlaridagi ishtirokini kengaytirishga sodiqligini aks ettiradi. Mecca Hotel uchun esa bu O‘zbekiston bilan yanada yaqin aloqalar o‘rnatishga intilayotgan hamkorlar bilan keyingi muloqotlar uchun asosdir."
        ] },
        { title: "Indoneziya va O‘zbekiston o‘rtasidagi aloqalarni mustahkamlash", paragraphs: [
          "Hamkorlik mehmonxonaning xalqaro faoliyatida Indoneziya–O‘zbekiston yo‘nalishiga alohida e’tibor qaratadi. U mehmondo‘stlikning insonlar, biznes vakillari va sayohat yo‘nalishlarini bog‘lashdagi o‘rnini ko‘rsatib, g‘oya va tajriba almashish uchun imkoniyat yaratadi.",
          "Mecca Hotelning TITFdagi ishtiroki ikki bozor o‘rtasidagi professional munosabatlarni mustahkamlash sari qo‘yilgan qadamdir. Bunda izchil muloqot, o‘zaro anglashuv va xalqaro sayohatchilarni samimiy kutib olishga bo‘lgan umumiy intilish asosiy o‘rinda turadi."
        ] }
      ],
      filmCaption: "TITF doirasidagi rasmiy topshirish va imzolash marosimi aks etgan videolavha."
    }
  }
};

/** The original site had no Indonesian edition; this translation preserves its facts. */
const indonesianNewsCopy: LegacyNewsCopy = {
  nav: "Berita", eyebrow: "Jurnal Mecca", title: "Cerita & perspektif",
  intro: "Berita, kemitraan, dan momen dari Mecca Boutique Hotel, dibagikan melalui tulisan dan film.",
  featured: "Cerita pilihan", category: "Kemitraan", location: "Tashkent, Uzbekistan",
  format: "Artikel & video", read: "Baca cerita", back: "Semua berita",
  videoTitle: "Sorotan: serah terima resmi",
  videoIntro: "Melihat lebih dekat penandatanganan dan penunjukan resmi yang direkam di TITF.",
  watch: "Tonton film acara", videoFallback: "Buka video acara",
  article: {
    title: "Mecca Hotel ditunjuk sebagai peserta resmi TITF",
    excerpt: "Serah terima resmi dan penandatanganan bersama Bapak Riskulov Akbar Tolibjonovich menandai langkah baru dalam kerja sama pariwisata dan perhotelan antara Indonesia dan Uzbekistan.",
    alt: "Para perwakilan berjabat tangan saat serah terima resmi di Tashkent International Tourism Fair",
    caption: "Jabat tangan menandai serah terima resmi di Tashkent International Tourism Fair (TITF).",
    photos: [
      { alt: "Para perwakilan menandatangani dokumen di TITF dengan bendera Uzbekistan dan Indonesia di atas meja", caption: "Penandatanganan di TITF dengan bendera Uzbekistan dan Indonesia." },
      { alt: "Lima peserta berfoto bersama di depan latar TITF", caption: "Para peserta berkumpul untuk foto bersama setelah upacara." },
    ],
    lead: "Mecca Hotel menandai penunjukannya sebagai peserta resmi Tashkent International Tourism Fair (TITF) melalui serah terima resmi dan penandatanganan bersama Bapak Riskulov Akbar Tolibjonovich. Momen ini merupakan langkah penting dalam keterlibatan hotel dengan komunitas pariwisata dan perhotelan internasional.",
    sections: [
      { title: "Wadah kerja sama internasional", paragraphs: [
        "Penunjukan ini menempatkan Mecca Hotel dalam sebuah forum dialog dan pertukaran di sektor pariwisata. Keikutsertaan di TITF memberikan kesempatan untuk memperkenalkan hotel kepada mitra industri internasional dan membangun hubungan berdasarkan prioritas bersama dalam pariwisata dan perhotelan.",
        "Serah terima resmi ini mencerminkan komitmen EGI Resources terhadap kolaborasi internasional dan pengembangan kehadirannya di pasar global. Bagi Mecca Hotel, hal ini menjadi landasan untuk percakapan lebih lanjut dengan mitra yang ingin membangun hubungan lebih erat dengan Uzbekistan."
      ] },
      { title: "Memperkuat hubungan antara Indonesia dan Uzbekistan", paragraphs: [
        "Kemitraan ini menghadirkan perspektif Indonesia–Uzbekistan dalam keterlibatan internasional hotel. Hal ini menyoroti peran perhotelan dalam menghubungkan masyarakat, bisnis, dan destinasi, sekaligus membuka ruang pertukaran gagasan dan pengalaman.",
        "Keikutsertaan Mecca Hotel di TITF merupakan langkah menuju hubungan profesional yang lebih kuat di kedua pasar. Fokusnya adalah membangun hubungan tersebut melalui dialog yang berkelanjutan, saling pengertian, dan komitmen bersama untuk menyambut wisatawan internasional."
      ] }
    ],
    filmCaption: "Film acara yang mendokumentasikan serah terima resmi dan penandatanganan di TITF.",
  },
};

export const legacyNewsCopy: Record<LegacyNewsLocale, LegacyNewsCopy> = {
  ...originalNewsCopy,
  id: indonesianNewsCopy,
};

export const legacyNewsSource = {
  content: "makka-hotel/web/app/news.ts",
  originalLocales: ["en", "ru", "uz"],
  translatedLocales: ["id"],
  publicationDateSupplied: false,
} as const;
