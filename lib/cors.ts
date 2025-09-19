const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Expose-Headers': 'Authorization'
};

export function withCors<T>(body: T, init?: ResponseInit) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    headers: { 'Content-Type': 'application/json', ...corsHeaders, ...(init?.headers || {}) },
    status: init?.status || 200,
  });
}

export function corsOptionsResponse() {
  return new Response(null, { headers: corsHeaders, status: 204 });
}

export function addCorsHeaders(init?: ResponseInit): ResponseInit {
  return { ...(init || {}), headers: { ...(init?.headers || {}), ...corsHeaders } };
}
