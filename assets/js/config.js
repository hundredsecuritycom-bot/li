/* ====== এখানে আপনার সেটিং বসান ====== */
window.SITE_CONFIG = {
  APP_URL: "",              // Google Apps Script Web App URL (README দেখুন). ফাঁকা থাকলে ডেমো মোড (শুধু এই ব্রাউজারে সেভ হয়)
  LOCAL_PASSWORD: "admin123", // শুধু ডেমো মোডের পাসওয়ার্ড। লাইভ মোডে পাসওয়ার্ড backend/Code.gs এ থাকে
  GTM_ID: "",               // যেমন GTM-XXXXXXX
  PIXEL_ID: "",             // GTM ব্যবহার করলে এটা ফাঁকা রাখুন (ডুপ্লিকেট ইভেন্ট এড়াতে)
  DEFAULT: {
    brand: "আপনার ব্র্যান্ড",
    phone: "01629654102",
    messenger: "https://m.me/yourpage",
    cta: "অ্যাপয়েন্টমেন্ট নিন",
    sections: [
      { id: "banner", type: "banner", label: "হোম", title: "", visible: true },
      { id: "services", type: "services", label: "সার্ভিস", title: "আমরা যা যা সার্ভিস দিই", visible: true },
      { id: "products", type: "products", label: "প্রোডাক্ট", title: "আমাদের কাজ ও প্রোডাক্ট", visible: true },
      { id: "map", type: "map", label: "লোকেশন", title: "আমাদের লোকেশন", visible: true },
      { id: "video", type: "video", label: "ভিডিও", title: "আমাদের ভিডিও", visible: true },
      { id: "appointment", type: "appointment", label: "অ্যাপয়েন্টমেন্ট", title: "অ্যাপয়েন্টমেন্ট / অর্ডার", visible: true }
    ],
    banner: { image: "assets/img/banner.jpg", title: "আপনার ব্যবসার জন্য সেরা সমাধান", sub: "প্রফেশনাল সার্ভিস, দ্রুত ডেলিভারি" },
    services: ["প্রোডাক্ট অ্যাড ভিডিও এডিটিং", "লোগো ডিজাইন", "ফেসবুক অ্যাড ক্যাম্পেইন", "3D অ্যানিমেশন"],
    products: [
      { title: "প্রোডাক্ট অ্যাড ভিডিও", desc: "আপনার প্রোডাক্টের জন্য আকর্ষণীয় বিজ্ঞাপন ভিডিও। অ্যাডমিন প্যানেল থেকে এই লেখা বদলে নিন। এখানে সার্ভিসের পুরো বিবরণ লিখতে পারবেন, যা 'আরও দেখুন' বাটনে ক্লিক করলে সম্পূর্ণ দেখা যাবে।", image: "", video: "" }
    ],
    map: { link: "", address: "", agency: "আমাদের লোকেশন দেখুন" },
    video: { url: "" },
    menuExtra: [{ label: "ফেসবুক পেজ", url: "https://facebook.com/" }],
    footer: "© সর্বস্বত্ব সংরক্ষিত"
  }
};
