import raw from "./projects.json";
export type Lang = "id" | "en";
export const languages: Lang[] = ["id", "en"];
export const filters = ["all", "ios", "ml", "web", "ux"] as const;
export type Filter = (typeof filters)[number];
export const catalog: Record<
  string,
  [string, Filter[], string, string, string?, string?]
> = {
  fruch: [
    "Fruch",
    ["ios", "ml"],
    "Saya memimpin pengembangan Fruch, melatih model pengenalan buah dan mengekspornya ke Core ML.",
    "I led the Fruch team, trained fruit recognition models and exported them to Core ML.",
    "98,22% akurasi jenis buah",
    "98.22% fruit type accuracy",
  ],
  petner: [
    "Petner",
    ["ios"],
    "Saya membuat prototipe pemindaian LiDAR dan penampil 3D dengan ARKit dan RealityKit. Tim mengujinya melalui TestFlight.",
    "I built a LiDAR scanning prototype and a 3D viewer with ARKit and RealityKit for the team to test via TestFlight.",
  ],
  chessrecs: [
    "Opening Chess Recommender System",
    ["ml", "web"],
    "Saya membangun layanan rekomendasi pembukaan catur dengan FastAPI dan men-deploy-nya ke Cloud Run. Demo saat ini offline.",
    "I built a chess opening recommendation service with FastAPI and deployed it to Cloud Run. The demo is offline.",
    "Rekomendasi hibrida",
    "Hybrid recommendations",
  ],
  nazeit: [
    "Nazeit",
    ["ios"],
    "Saya mengubah rute penerbangan menjadi jadwal tidur tiga fase untuk membantu pengguna beradaptasi dengan zona waktu baru.",
    "I turned flight itineraries into three-phase sleep schedules that help travellers adapt to a new time zone.",
  ],
  sprout: [
    "Sprout",
    ["ios", "ml"],
    "Saya melatih IndoBERT untuk mempersempit pilihan emosi saat pengguna menulis jurnal.",
    "I trained IndoBERT to narrow down emotion choices for journal entries.",
    "0,883 macro F1 pada ulasan SmSA",
    "0.883 macro F1 on SmSA reviews",
  ],
  "step-up": [
    "Step Up",
    ["ios"],
    "Saya mengembangkan autentikasi dan profil serta menyinkronkan aktivitas dengan Firebase Firestore.",
    "I built authentication and profiles and synced activity with Firebase Firestore.",
  ],
  redire: [
    "Redire",
    ["ios", "ux"],
    "Saya mewawancarai pekerja dan menguji prototipe Sketch untuk membantu mereka kembali fokus setelah istirahat.",
    "I interviewed workers and tested a Sketch prototype to help them regain focus after breaks.",
  ],
  vocintern: [
    "VocIntern Platform",
    ["web"],
    "Saya mengembangkan backend Laravel, halaman publik dan dasbor admin untuk portal magang siswa vokasi.",
    "I built the Laravel backend, public pages and admin dashboard for a vocational internship portal.",
  ],
  hairmuse: [
    "HairMuse App",
    ["ml", "web"],
    "Saya membangun model klasifikasi bentuk wajah dan menyiapkan API untuk integrasi aplikasi Android.",
    "I built a face shape classifier and prepared an API for the Android app.",
    "Klasifikasi citra",
    "Image classification",
  ],
  "tesla-forecasting": [
    "Tesla Stock Prediction",
    ["ml"],
    "Saya membandingkan model deret waktu untuk memprediksi harga saham Tesla dari data historis.",
    "I compared time series models for forecasting Tesla share prices from historical data.",
    "Peramalan deret waktu",
    "Time series forecasting",
  ],
};
export const slugs = Object.keys(catalog);
export function getProjects(lang: Lang) {
  const id = lang === "id";
  if (raw.length !== slugs.length) throw Error("Check project catalog");
  return slugs.map((slug) => {
    const [title, tags, summaryId, summaryEn, metricId, metricEn] =
      catalog[slug];
    const source = raw.find((x) => x.title === title);
    if (!source) throw Error("Missing " + slug);
    const name =
      (
        {
          chessrecs: "ChessRecs",
          hairmuse: "HairMuse",
          vocintern: "VocIntern",
        } as Record<string, string>
      )[slug] ?? title;
    const screen =
      slug === "step-up"
        ? "stepup"
        : slug === "tesla-forecasting"
          ? "tesla"
          : slug;
    const image =
      slug === "fruch"
        ? "/workspace/fruch.webp"
        : ["hairmuse", "tesla"].includes(screen)
          ? "/workspace/screens/" + screen + ".webp"
          : source.image;
    return {
      slug,
      name,
      title,
      tags,
      image,
      screen,
      tech: source.tech.join(" · "),
      context: id ? source.context_id : source.context_en,
      description: id ? source.desc_id : source.desc_en,
      contribution: id ? source.contribution_id : source.contribution_en,
      summary: id ? summaryId : summaryEn,
      metric: id ? metricId : metricEn,
      app: source.app_store,
      repo: source.link,
      site: source.website,
    };
  });
}
export type Project = ReturnType<typeof getProjects>[number];
export function experiences(lang: Lang) {
  const id = lang === "id";
  return [
    {
      org: "Freelance",
      role: "Web Developer & Machine Learning Developer",
      date: id ? "Des 2025 – Sekarang" : "Dec 2025 – Present",
      intro: id
        ? "Saya membangun dan menguji aplikasi web klien serta menerapkan model machine learning."
        : "I develop and test client web applications and deploy machine learning models.",
      details: id
        ? "Saya memeriksa konsistensi data saat migrasi, memperbaiki aplikasi PHP dan Laravel lama, serta mengonfigurasi VPS Linux untuk deployment."
        : "I check records during migrations, fix legacy PHP and Laravel applications, and configure Linux servers for deployment.",
      skills: ["PHP / Laravel", "SQL", "Linux VPS"],
      projects: [],
    },
    {
      org: "Apple Developer Academy @ Infinite Learning",
      role: "Learner · iOS Development, UI/UX & Design Thinking",
      date: id ? "Mar – Des 2026" : "Mar – Dec 2026",
      intro: id
        ? "Saya memimpin Fruch sebagai Project Manager dan AI/ML Engineer, dari perencanaan hingga ekspor model ke Core ML."
        : "I led Fruch as Project Manager and AI/ML Engineer, from planning to exporting models to Core ML.",
      details: id
        ? "Di Batam, saya mengirim prototipe LiDAR Petner ke TestFlight, mengembangkan Nazeit secara mandiri, dan melatih IndoBERT untuk Sprout. Saya juga mengerjakan autentikasi Step Up dan riset pengguna Redire."
        : "In Batam I delivered the Petner LiDAR prototype to TestFlight, built Nazeit independently and trained IndoBERT for Sprout. I also worked on Step Up authentication and Redire user research.",
      skills: ["SwiftUI", "ARKit", "Core ML"],
      projects: ["fruch", "petner", "nazeit", "sprout", "step-up", "redire"],
    },
    {
      org: id ? "LLDIKTI Wilayah I" : "LLDIKTI Region I",
      role: id
        ? "Peserta magang · Bidang Kelembagaan"
        : "Internship Trainee · Institutional Division",
      date: id ? "Jul – Agu 2024" : "Jul – Aug 2024",
      intro: id
        ? "Saya mengumpulkan dan memeriksa data perguruan tinggi di wilayah kerja LLDIKTI I."
        : "I collected and checked higher education records for LLDIKTI Region I.",
      details: id
        ? "Saya merangkum data utama perguruan tinggi untuk memudahkan pemeriksaan internal dan penyusunan laporan."
        : "I summarised key university figures for internal review and reporting.",
      skills: id
        ? ["Pengumpulan", "Validasi", "Pelaporan"]
        : ["Collection", "Validation", "Reporting"],
      projects: [],
    },
  ];
}
