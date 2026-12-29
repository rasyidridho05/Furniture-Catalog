let handlerPromise;

async function getHandler() {
  if (!handlerPromise) {
    // Dynamic import memastikan Node memakai ESM loader untuk NestJS v12 (ESM-only),
    // menghindari ERR_REQUIRE_ESM di runtime serverless Vercel.
    handlerPromise = import('../dist/vercel.js').then((mod) => mod.default);
  }
  return handlerPromise;
}

export default async function handler(req, res) {
  try {
    const fn = await getHandler();
    return fn(req, res);
  } catch (err) {
    handlerPromise = null;
    throw err;
  }
}
