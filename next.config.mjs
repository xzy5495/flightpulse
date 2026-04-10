import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  /**
   * npm 常把 @radix-ui/react-use-size 提升到顶层，但部分解析仍指向
   * react-popper/node_modules/.../react-use-size（该目录可能不存在），导致 ENOENT。
   */
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@radix-ui/react-use-size": path.resolve(
        __dirname,
        "node_modules/@radix-ui/react-use-size",
      ),
    };
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.kiwi.com",
        pathname: "/airlines/**",
      },
    ],
  },
};

export default nextConfig;
