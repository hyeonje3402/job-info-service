const { createServer } = require('node:http');

createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/job-source') {
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end('<html><body><h1>E2E URL 채용 공고</h1><p>서울에서 백엔드 엔지니어를 채용합니다.</p></body></html>');
    return;
  }

  if (request.method !== 'POST' || request.url !== '/v1/chat/completions') {
    response.writeHead(404).end();
    return;
  }

  let body = '';
  request.setEncoding('utf8');
  request.on('data', (chunk) => { body += chunk; });
  request.on('end', () => {
    let messages;
    try {
      ({ messages } = JSON.parse(body));
    } catch {
      response.writeHead(400).end();
      return;
    }

    const prompt = Array.isArray(messages)
      ? messages.find(({ role }) => role === 'user')?.content
      : undefined;
    const isPdf = typeof prompt === 'string'
      && prompt.startsWith('[분석할 텍스트]\n')
      && prompt.slice('[분석할 텍스트]\n'.length).trim().length > 0;
    if (!isPdf && !prompt?.includes('E2E URL 채용 공고')) {
      response.writeHead(400).end();
      return;
    }

    const companyName = isPdf ? 'E2E PDF 회사' : 'E2E URL 회사';
    const content = JSON.stringify({
      jobPostings: [{ companyName, position: '백엔드 엔지니어', location: '서울' }],
    });
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
}).listen(8099, '127.0.0.1');
