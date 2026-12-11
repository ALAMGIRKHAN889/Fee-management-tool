import 'server-only';
import dns from 'node:dns';
import mongoose from 'mongoose';

// Mahine/din ka hisaab Pakistan ke waqt ke mutabiq (Node runtime mein TZ badalna kaam karta hai)
process.env.TZ = process.env.APP_TZ || 'Asia/Karachi';

// Kuch ISPs par Atlas ka SRV lookup fail hota hai. .env mein DNS_SERVERS=8.8.8.8,8.8.4.4 likhein.
// Vercel par iski zaroorat nahi, sirf local machine par lagta hai
if (process.env.DNS_SERVERS && !process.env.VERCEL) dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()).filter(Boolean));

// Dev hot-reload aur serverless mein ek hi connection dobara istemal hota hai (har request par naya connect nahi)
// MongoDB database ke naam mein space, ( ) . / \\ " $ jaise characters allowed nahi.
// Ghalat naam ho to khud saaf kar do, taake "Invalid namespace specified" error na aaye.
function safeDbName(raw) {
  const name = String(raw || '').trim().replace(/^['"]|['"]$/g, '')
    .replace(/[\s/\\."$*<>:|?()]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60);
  return name || 'tuitionfee';
}
const DB_NAME = safeDbName(process.env.DB_NAME);
if (process.env.DB_NAME && DB_NAME !== process.env.DB_NAME) {
  console.warn(`DB_NAME "${process.env.DB_NAME}" ghalat tha, "${DB_NAME}" istemal ho raha hai. Env mein bhi theek kar dein.`);
}

const g = globalThis;
g.__mongo ||= { conn: null, promise: null };

export async function connectDB() {
  if (g.__mongo.conn && mongoose.connection.readyState === 1) return g.__mongo.conn;
  if (!process.env.MONGODB_URI) throw new Error('.env mein MONGODB_URI missing hai');
  if (!g.__mongo.promise) {
    g.__mongo.promise = mongoose
      .connect(process.env.MONGODB_URI, {
        dbName: DB_NAME,
        serverSelectionTimeoutMS: 12000,
        maxPoolSize: 10,
      })
      .catch((err) => {
        g.__mongo.promise = null;
        console.error('MongoDB connect nahi hua:', err.message);
        throw Object.assign(new Error('Database se rabta nahi ho saka. Atlas > Network Access check karein.'), { status: 503 });
      });
  }
  g.__mongo.conn = await g.__mongo.promise;
  return g.__mongo.conn;
}
