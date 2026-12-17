const dns = require('dns');
const mongoose = require('mongoose');

let cachedPromise = null;

/**
 * Fallback for networks/ISPs where UDP DNS TXT lookups for mongodb+srv:// time out.
 * Resolves SRV shard hosts + TXT options via DNS-over-HTTPS and builds a standard mongodb:// URI.
 */
async function buildStandardUriFromSrv(srvUri) {
  const parsed = new URL(srvUri);
  const host = parsed.hostname;
  const auth = parsed.username
    ? `${parsed.username}${parsed.password ? `:${parsed.password}` : ''}@`
    : '';
  const dbPath = parsed.pathname && parsed.pathname !== '/' ? parsed.pathname : '/restaurant_management';

  let srvRecords = [];
  try {
    srvRecords = await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
  } catch {
    const srvRes = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(`_mongodb._tcp.${host}`)}&type=SRV`);
    const srvJson = await srvRes.json();
    srvRecords = (srvJson.Answer || []).map((a) => {
      const parts = String(a.data || '').trim().split(/\s+/);
      return { port: Number(parts[2]) || 27017, name: String(parts[3] || '').replace(/\.$/, '') };
    });
  }

  if (!srvRecords.length) {
    throw new Error(`Could not resolve SRV records for ${host}`);
  }

  const hosts = srvRecords.map((r) => `${r.name}:${r.port || 27017}`).join(',');

  const params = new URLSearchParams(parsed.search);
  if (!params.has('tls') && !params.has('ssl')) {
    params.set('tls', 'true');
  }

  try {
    const txtRes = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=TXT`);
    const txtJson = await txtRes.json();
    const txtData = String(txtJson.Answer?.[0]?.data || '').replace(/^"|"$/g, '');
    if (txtData) {
      const txtParams = new URLSearchParams(txtData);
      for (const [k, v] of txtParams.entries()) {
        if (!params.has(k)) params.set(k, v);
      }
    }
  } catch {
    if (!params.has('authSource')) params.set('authSource', 'admin');
  }

  return `mongodb://${auth}${hosts}${dbPath}?${params.toString()}`;
}

async function canResolveSrvTxtQuickly(host, timeoutMs = 2500) {
  let timer;
  try {
    await Promise.race([
      dns.promises.resolveTxt(host),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('TXT_TIMEOUT')), timeoutMs);
      }),
    ]);
    return true;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function connectWithSrvFallback(uri) {
  const parsed = new URL(uri);
  const needsDbName = !parsed.pathname || parsed.pathname === '/';
  const baseOptions = {
    serverSelectionTimeoutMS: 10000,
    ...(needsDbName ? { dbName: 'restaurant_management' } : {}),
  };

  if (uri.startsWith('mongodb+srv://')) {
    const txtOk = await canResolveSrvTxtQuickly(parsed.hostname);
    if (!txtOk) {
      console.warn('SRV TXT DNS timed out locally; connecting via SRV/DoH fallback...');
      const fallbackUri = await buildStandardUriFromSrv(uri);
      return mongoose.connect(fallbackUri, {
        serverSelectionTimeoutMS: 15000,
        ...(needsDbName ? { dbName: 'restaurant_management' } : {}),
      });
    }
  }

  return mongoose.connect(uri, baseOptions);
}

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri =
    process.env.Mongo_Atlas ||
    process.env.MONGO_ATLAS ||
    process.env.MONGO_URI ||
    'mongodb://127.0.0.1:27017/restaurant_management';

  if (uri.includes('<db_password>')) {
    throw new Error(
      'Mongo_Atlas in server/.env still contains the placeholder "<db_password>". Replace <db_password> with your actual MongoDB Atlas database user password.'
    );
  }

  if (!cachedPromise) {
    cachedPromise = connectWithSrvFallback(uri).catch((err) => {
      cachedPromise = null;
      throw err;
    });
  }

  const conn = await cachedPromise;
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
