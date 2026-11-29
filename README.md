# ওয়েবসাইট টেমপ্লেট (অ্যাডমিন প্যানেল + অ্যাপয়েন্টমেন্ট + চ্যাট)

## ১. দ্রুত চালু (ডেমো মোড)
`index.html` ব্রাউজারে খুলুন (বা GitHub Pages এ আপলোড করুন)। ওয়েবসাইটের ফাঁকা জায়গায় **ডাবল ক্লিক** করুন (মোবাইলে নিচের 🔒 বাটন) → পাসওয়ার্ড `admin123` → এন্টার।
ডেমো মোডে সব ডেটা শুধু ওই ব্রাউজারে সেভ হয়।

## ২. লাইভ মোড (সব ডিভাইসে আপডেট + Google Sheet)
1. নতুন Google Sheet খুলুন → Extensions → Apps Script → `backend/Code.gs` এর কোড পেস্ট করুন।
2. `ADMIN_PASSWORD` বদলান। Deploy → New deployment → Web app → Execute as **Me**, Access **Anyone**।
3. পাওয়া URL টি `assets/js/config.js` এর `APP_URL` এ বসান। (কোড বদলালে নতুন ভার্সন Deploy করতে হবে।)
4. অ্যাপয়েন্টমেন্ট ও চ্যাট আপনার Sheet-এর `Appointments` / `Chats` ট্যাবে জমা হবে। অ্যাডমিন প্যানেলেও দেখা যাবে।
লাইভ মোডে পাসওয়ার্ড সার্ভারে যাচাই হয়, তাই ডেমো মোডের চেয়ে নিরাপদ।

## ৩. GTM ও Meta Pixel
`config.js` এ `GTM_ID` বসান। Pixel GTM-এর ভেতর থেকে চালালে `PIXEL_ID` ফাঁকা রাখুন। অ্যাপয়েন্টমেন্ট সাবমিটে `appointment_submit` ইভেন্ট dataLayer-এ যায় (GTM-এ Meta Lead ইভেন্টে ম্যাপ করুন)। সার্ভার-সাইড (CAPI) ট্র্যাকিংয়ের জন্য আলাদা GTM Server Container লাগে, সেটা GTM-এই সেটআপ হয়, এই কোডে নেই।

## ৪. ছবি
ছবি `assets/uploads/` এ রাখুন, GitHub এ push করুন, তারপর অ্যাডমিন প্যানেলে পাথ দিন (যেমন `assets/uploads/shop.jpg`)।
