const { sessionStore, generateSessionId, parseCookies } = require('./session');

const users = [{ id: 1, username: 'user1', password: 'password1' }];

function handleLogin(req, res) {
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', () => {
    const { username, password } = JSON.parse(body);
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ message: 'Invalid credentials' }));
    }

    const sessionId = generateSessionId();
    sessionStore[sessionId] = { id: user.id, username: user.username };

    res.setHeader('Set-Cookie', `sessionId=${sessionId}; HttpOnly; Max-Age=86400`);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Login successful', user: sessionStore[sessionId] }));
  });
}

function handleProfile(req, res) {
  const cookies = parseCookies(req);
  const sessionId = cookies.sessionId;
  const session = sessionId && sessionStore[sessionId] ? sessionStore[sessionId] : {};

  if (!session.id) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ message: 'Unauthorized' }));
  }

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Profile accessed', user: session }));
}

function handleLogout(req, res) {
  const cookies = parseCookies(req);
  const sessionId = cookies.sessionId;
  
  if (sessionId) {
    delete sessionStore[sessionId];
    res.setHeader('Set-Cookie', `sessionId=; HttpOnly; Max-Age=0`);
  }
  
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Logout successful' }));
}

module.exports = { handleLogin, handleProfile, handleLogout };
