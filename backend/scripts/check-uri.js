const uri = process.env.MONGODB_URI || '';

console.log('URI exists:', Boolean(uri));
console.log('Starts correctly:', uri.startsWith('mongodb+srv://'));
console.log('Contains placeholder:', /<|>/.test(uri));
console.log('Contains spaces:', /\s/.test(uri));

try {
  const u = new URL(uri);
  console.log('Hostname:', u.hostname);
  console.log('Username present:', Boolean(u.username));
  console.log('Password present:', Boolean(u.password));
  console.log('Database path:', u.pathname);
} catch (e) {
  console.log('URI format:', e.name);
}
