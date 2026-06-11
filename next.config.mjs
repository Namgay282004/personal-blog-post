/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' }, // allow any image host; tighten in prod
    ],
  },
  // @uiw/react-md-editor needs these transpiled
  transpilePackages: ['@uiw/react-md-editor', '@uiw/react-markdown-preview'],
};

export default nextConfig;
