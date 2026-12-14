const uri = process.env.MONGODB_URI || '';

const authority = uri.match(/^mongodb\+srv:\/\/([^/?#]+)/i)?.[1] || '';
const at = authority.lastIndexOf('@');
const credentials = at >= 0 ? authority.slice(0, at) : '';
const username = credentials.split(':')[0] || '';
const password = credentials.includes(':') ? credentials.slice(credentials.indexOf(':') + 1) : '';

console.log('URI starts correctly:', uri.startsWith('mongodb+srv://'));
console.log('Username has unescaped special characters:', /[$:/?#\[\]@]/.test(username));
console.log('Password has unescaped special characters:', /[$:/?#\[\]@]/.test(password));
console.log('URI contains quotation marks:', /["'`]/.test(uri));
console.log('URI contains # character:', uri.includes('#'));
console.log('URI contains spaces:', /\s/.test(uri));
console.log('Query option names:', uri.split('?')[1]?.split('&').map(x => x.split('=')[0]) || []);
