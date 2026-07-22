// Vercel Function - S3 代理
// 部署后访问：https://<项目名>.vercel.app/api/proxy

const S3_HOST = 's3.cstcloud.cn';

export default async function handler(request) {
  // CORS 预检
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, PUT, DELETE, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Max-Age': '86400',
      },
    });
  }

  const url = new URL(request.url);
  const s3Url = `https://${S3_HOST}${url.pathname}${url.search}`;

  // 复制请求头（包含 aws4fetch 的签名头）
  const headers = new Headers(request.headers);

  const body = ['PUT', 'POST'].includes(request.method)
    ? await request.arrayBuffer()
    : undefined;

  // 转发到 S3
  const s3Resp = await fetch(s3Url, {
    method: request.method,
    headers: headers,
    body: body,
  });

  // 添加 CORS 头返回
  const respHeaders = new Headers(s3Resp.headers);
  respHeaders.set('Access-Control-Allow-Origin', '*');

  return new Response(s3Resp.body, {
    status: s3Resp.status,
    headers: respHeaders,
  });
}
