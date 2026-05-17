import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../lib/prisma';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function generateUniqueSlug(base: string): Promise<string> {
  let slug = slugify(base);
  let attempt = slug;
  let counter = 1;
  while (await prisma.organization.findUnique({ where: { slug: attempt } })) {
    attempt = `${slug}-${counter}`;
    counter++;
  }
  return attempt;
}

function generateTokens(userId: string): { accessToken: string; refreshToken: string } {
  const jwtSecret = process.env.JWT_SECRET;
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;

  if (!jwtSecret || !jwtRefreshSecret) {
    throw new Error('JWT secrets not configured');
  }

  const accessToken = jwt.sign({ userId }, jwtSecret, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ userId }, jwtRefreshSecret, { expiresIn: '7d' });

  return { accessToken, refreshToken };
}

export async function register(data: {
  orgName: string;
  name: string;
  email: string;
  password: string;
}) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    const err = new Error('Email already registered') as any;
    err.statusCode = 409;
    throw err;
  }

  const slug = await generateUniqueSlug(data.orgName);
  const hashedPassword = await bcrypt.hash(data.password, 12);

  const organization = await prisma.organization.create({
    data: { name: data.orgName, slug },
  });

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: 'OWNER',
      organizationId: organization.id,
    },
  });

  const { accessToken, refreshToken } = generateTokens(user.id);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt },
  });

  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    organization,
    accessToken,
    refreshToken,
  };
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { organization: true },
  });

  if (!user || !user.isActive) {
    const err = new Error('Invalid email or password') as any;
    err.statusCode = 401;
    throw err;
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    const err = new Error('Invalid email or password') as any;
    err.statusCode = 401;
    throw err;
  }

  const { accessToken, refreshToken } = generateTokens(user.id);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await prisma.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt },
  });

  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    organization: user.organization,
    accessToken,
    refreshToken,
  };
}

export async function logout(refreshToken: string): Promise<void> {
  await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
}

export async function refresh(refreshToken: string): Promise<{ accessToken: string }> {
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET;
  if (!jwtRefreshSecret) throw new Error('JWT_REFRESH_SECRET not configured');

  let payload: { userId: string };
  try {
    payload = jwt.verify(refreshToken, jwtRefreshSecret) as { userId: string };
  } catch {
    const err = new Error('Invalid or expired refresh token') as any;
    err.statusCode = 401;
    throw err;
  }

  const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
  if (!stored || stored.expiresAt < new Date()) {
    if (stored) await prisma.refreshToken.delete({ where: { id: stored.id } });
    const err = new Error('Refresh token not found or expired') as any;
    err.statusCode = 401;
    throw err;
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) throw new Error('JWT_SECRET not configured');

  const accessToken = jwt.sign({ userId: payload.userId }, jwtSecret, { expiresIn: '15m' });
  return { accessToken };
}
