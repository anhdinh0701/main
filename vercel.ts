const renderUrl = process.env.RENDER_BACKEND_URL;
if (!renderUrl) throw new Error('Set RENDER_BACKEND_URL to the HTTPS origin of the Render service.');

const backend = new URL(renderUrl);
if (backend.protocol !== 'https:' || backend.username || backend.password ||
    backend.pathname !== '/' || backend.search || backend.hash) {
  throw new Error('RENDER_BACKEND_URL must be a bare HTTPS origin.');
}

export const config = {
  framework: null,
  installCommand: '',
  buildCommand: '',
  outputDirectory: 'public',
  rewrites: [{ source: '/api/:path*', destination: `${backend.origin}/api/:path*` }],
};
