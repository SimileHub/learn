import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    // 在受限环境里用 worker_threads 替代 fork，避免命名管道权限问题
    workerThreads: true,
  },
  // 在受限沙箱里跳过 Next 内部 spawn 的类型检查；单独运行 npm run typecheck 仍然完整检查
  typescript: {
    ignoreBuildErrors: process.env.NEXT_SKIP_TYPE_CHECK === '1',
  },
}

export default nextConfig
