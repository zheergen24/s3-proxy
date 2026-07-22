// Cloudflare Worker - S3 代理（CORS 降级）
const S3_HOST = 's3.cstcloud.cn';

export default {
  async fetch(request) {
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
    const s3Path = url.searchParams.get('s3path') || '/';
    const s3Url = `https://${S3_HOST}${s3Path}`;

    const headers = new Headers(request.headers);
    const body = ['PUT', 'POST'].includes(request.method)
      ? await request.arrayBuffer()
      : undefined;

    const s3Resp = await fetch(s3Url, {
      method: request.method,
      headers: headers,
      body: body,
    });

    const respHeaders = new Headers(s3Resp.headers);
    respHeaders.set('Access-Control-Allow-Origin', '*');

    return new Response(s3Resp.body, {
      status: s3Resp.status,
      headers: respHeaders,
    });
  },
};
