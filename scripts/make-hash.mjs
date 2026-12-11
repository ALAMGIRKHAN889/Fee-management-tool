// Naya admin password ka hash:  npm run hash -- MeraNayaPassword
import bcrypt from 'bcryptjs';
const pw = process.argv[2];
if (!pw) { console.log('Istemal: npm run hash -- <password>'); process.exit(1); }
const h = bcrypt.hashSync(pw, 10);
console.log('Vercel / hosting dashboard ke liye:\n' + h);
console.log('\n.env.local file ke liye:\nADMIN_PASSWORD_HASH="' + h.replace(/\$/g, '\\$') + '"');
