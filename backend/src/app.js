import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { User, publicUser } from './user.js';
import { loginSchema, registerSchema } from './validation.js';
const issuer = 'trawenza-api';
const audience = 'trawenza-web';
export async function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  // Configure a numeric trust proxy only for your actual host topology, never blanket true.
  const dummyHash = await bcrypt.hash('Timing-only dummy password; never an account', 12);
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) { if (!origin || config.origins.includes(origin)) callback(null, true); else { const error = new Error('This website is not allowed to access the API.'); error.status = 403; callback(error); } },
    methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'], credentials: false, maxAge: 600,
  }));
  app.use(express.json({ limit: '16kb' }));
  app.use('/api/auth', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many account attempts. Please try again in 15 minutes.' } });
  function validate(schema) {
    return (req, res, next) => {
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Please check your details.' });
      req.validated = parsed.data; next();
    };
  }
  const issue = user => jwt.sign({ v: user.sessionVersion }, config.JWT_SECRET, { subject: user.id, issuer, audience, algorithm: 'HS256', expiresIn: '24h' });
  async function requireAuth(req, res, next) {
    const header = req.get('Authorization') ?? '';
    if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Please sign in to continue.' });
    let claims;
    try { claims = jwt.verify(header.slice(7), config.JWT_SECRET, { algorithms: ['HS256'], issuer, audience, maxAge: '24h' }); }
    catch { return res.status(401).json({ message: 'Your session has expired. Please sign in again.' }); }
    if (typeof claims !== 'object' || typeof claims.sub !== 'string' || !mongoose.isValidObjectId(claims.sub) || !Number.isInteger(claims.v)) return res.status(401).json({ message: 'Invalid session. Please sign in again.' });
    const user = await User.findById(claims.sub).select('+sessionVersion');
    if (!user || user.sessionVersion !== claims.v) return res.status(401).json({ message: 'Your session has ended. Please sign in again.' });
    req.user = user; next();
  }
  app.get('/api/health', (_req, res) => res.status(mongoose.connection.readyState === 1 ? 200 : 503).json({ ok: mongoose.connection.readyState === 1 }));
  app.post('/api/auth/register', limiter, validate(registerSchema), async (req, res) => {
    const { name, email, phone, password } = req.validated;
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
    const passwordHash = await bcrypt.hash(password, 12);
    // The unique index also rejects simultaneous registrations with the same email.
    const user = await User.create({ name, email, phone, passwordHash });
    res.status(201).json({ token: issue(user), user: publicUser(user) });
  });
  app.post('/api/auth/login', limiter, validate(loginSchema), async (req, res) => {
    const { email, password } = req.validated;
    const user = await User.findOne({ email }).select('+passwordHash +sessionVersion');
    const matches = await bcrypt.compare(password, user?.passwordHash ?? dummyHash);
    if (!user || !matches) return res.status(401).json({ message: 'Email or password is incorrect.' });
    res.json({ token: issue(user), user: publicUser(user) });
  });
  app.get('/api/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));
  app.post('/api/auth/logout', requireAuth, async (req, res) => {
    await User.updateOne({ _id: req.user.id }, { $inc: { sessionVersion: 1 } });
    res.json({ message: 'Signed out. All existing account sessions have ended.' });
  });
  app.use((_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
  app.use((error, _req, res, _next) => {
    if (error?.code === 11000) return res.status(409).json({ message: 'An account with this email already exists. Please sign in.' });
    if (error?.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid request body.' });
    if (error?.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
    if (error?.status === 403) return res.status(403).json({ message: 'This website is not allowed to access the API.' });
    // Never return connection strings, database errors, JWT secrets or password hashes.
    res.status(500).json({ message: 'The account server could not complete your request. Please try again later.' });
  });
  return app;
}
