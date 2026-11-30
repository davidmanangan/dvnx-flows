export function requiredSecret(name: 'JWT_SECRET' | 'ENCRYPTION_KEY'): string {
  const value = process.env[name];
  if (!value || value.length < 32 || /^(your-|default-|change-me)/i.test(value)) {
    throw new Error(`Configure ${name} with a unique random secret of at least 32 characters`);
  }
  return value;
}
