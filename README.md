# The Harvard Academy - Fee Manager (Next.js)

Purana React (Vite) frontend aur Express backend ab **ek hi Next.js 16 app** hain.
Pages aur API dono isi project mein hain, is liye alag server chalane ki zaroorat nahi.

## Chalane ka tareeqa
Har naya zip **khali folder** mein extract karein (purane folder ke upar nahi), warna purani files reh kar build error deti hain.

```bash
npm install
npm run dev          # http://localhost:3000
```
Phone par test karna ho to PC aur phone ek hi WiFi par rakhein aur phone mein `http://<PC-ka-IP>:3000` kholein.

Production:
```bash
npm run build
npm start
```

## .env.local
`.env.local` file pehle se bani hui hai (MongoDB Atlas ka URI is mein hai). Ye file GitHub par **upload nahi hoti** (`.gitignore` mein hai).

| Key | Kaam |
|---|---|
| `MONGODB_URI` | Atlas connection string |
| `ADMIN_USERNAME` | Settings save karne ke liye username (abhi `admin`) |
| `ADMIN_PASSWORD` | Settings save karne ke liye password (abhi `admin123`, **zaroor badlein**) |
| `ACADEMY_NAME`, `ACADEMY_PHONE` | Shuru ki value. Baad mein app ki **Settings** se badlein |
| `COUNTRY_CODE` | WhatsApp number ke liye (92) |
| `DNS_SERVERS` | Agar Atlas ka SRV lookup fail ho (kuch ISPs par) |

**Password badalna:** `.env.local` mein `ADMIN_PASSWORD="NayaPassword"` likhein aur server **restart** karein (`Ctrl+C`, phir `npm run dev` / `npm start`). Env file sirf server shuru hote waqt parhi jati hai.

(Optional) Password ki jagah hash rakhna ho: `npm run hash -- NayaPassword` chalayein aur jo line aaye wo `.env.local` mein daalein. Hash ke har `$` se pehle `\` zaroori hai, warna Next.js hash bigaar deta hai.

## Vercel par deploy
1. Project GitHub par push karein, phir Vercel mein import karein.
2. Vercel > Settings > Environment Variables mein `.env.local` wali keys daal dein (`ADMIN_PASSWORD` samait). `DNS_SERVERS` ki zaroorat nahi.
3. MongoDB Atlas > Network Access mein `0.0.0.0/0` allow karein.

## Speed: kya kiya gaya
- **Data cache (TanStack Query)**: har screen ka data phone/browser mein save hota hai. App dobara kholein to pichla data foran dikhta hai aur background mein chupke se taaza ho jata hai (stale-while-revalidate). Cache 24 ghante tak rehta hai.
- **Prefetch**: app khulte hi Students, Fees, Report aur History ka data pehle se aa jata hai. Kisi student par ungli rakhte hi us ki detail load hona shuru ho jati hai.
- **Optimistic update**: "Paid" dabate hi row foran update hoti hai, delete karte hi card foran hat jata hai.
- **Search**: typing par 250ms debounce, aur naya result aane tak purani list dikhti rehti hai (khali screen nahi).
- **Chhota bundle**: charts alag se load hote hain, icons tree-shake hote hain, logo `next/image` se compress hota hai, font self-hosted hai.
- **Server**: MongoDB connection dobara istemal hota hai, dashboard ki saari queries parallel chalti hain, zaroori indexes lage hain.

## Login aur Settings
- App mein login page **nahi** hai: link kholte hi Dashboard khulta hai. Is liye app ka link sirf apne paas rakhein.
- **Settings** (mobile par upar right, tablet/laptop par sidebar mein neeche): Academy name, Admin WhatsApp number aur WhatsApp API (optional). Save karne ke liye har dafa admin username/password maanga jata hai, taake koi aur contact na badal sake.
- WhatsApp API ka Access Token server par save hota hai, browser ko kabhi wapas nahi bheja jata.

## WhatsApp
- Message mein student ka naam, fee aur aakhir mein academy name + admin number jata hai (student ID nahi).
- Phone/tablet par WhatsApp button seedha **WhatsApp app** mein usi parent ki chat kholta hai (Chrome ka page nahi). Computer par WhatsApp Web/Desktop khulta hai.

## UI
- **Mobile (768px se chhota)**: app jaisa UI. Neeche floating tab bar (chalti hui pill), upar se khench kar refresh, floating Add button, neeche se aane wali sheet (khench kar band), tap par halki vibration (Android), keyboard khulne par nav chhup jata hai, zoom band.
- **Tablet (768px+)**: web app UI. Bayen taraf icons wali sidebar, cards 2 columns mein, upar search.
- **Laptop (1024px+)**: poori sidebar (chhoti/bari ho sakti hai), tables, multi-column dashboard.
- **Animations (Motion)**: page transitions (andar wale pages side se aate hain), list stagger, numbers count-up, theme toggle.
- Dark mode, "Add to Home Screen" (PWA manifest + shortcuts).

## Folder
```
app/
  (app)/          saare pages (Dashboard, Students, Fees, Reports, About, Settings)
  api/            backend (purane Express routes)
components/       AppShell (nav/sidebar), UI, charts, StudentForm
lib/              api client, queries (cache), format, whatsapp
lib/server/       MongoDB connection, models, fee ka hisaab, admin check
```

## Fee ka hisaab (pehle jaisa)
Due = (admission se aaj tak ke mahine × monthly fee) − jama shuda fee. Ek mahine ki fee qiston mein jama ho sakti hai, mahine ki fee se zyada nahi.
Waqt Pakistan (Asia/Karachi) ke mutabiq.

**Note**: Payment History bagair search ke sirf taaza 300 payments dikhati hai (jaldi load ke liye). Purani payment ke liye student ka naam ya ID search karein, tab saari dikhti hain.
