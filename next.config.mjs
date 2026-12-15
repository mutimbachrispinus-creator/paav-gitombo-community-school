/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['africastalking'],
  experimental: {
    serverActions: { bodySizeLimit: '50mb' }
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.paav-gitomboschool.co.ke'
      },
      {
        protocol: 'https',
        hostname: 'paav-gitomboschool.co.ke'
      }
    ]
  },
  async redirects() {
    return [
      {
        source: '/admin',
        destination: '/staff-portal',
        permanent: false
      },
      {
        source: '/donate-now',
        destination: '/donate',
        permanent: true
      },
      {
        source: '/gallery-grid',
        destination: '/pictorial',
        permanent: true
      },
      {
        source: '/paav-events',
        destination: '/pictorial?category=Events%20%26%20Chapel',
        permanent: true
      },
      {
        source: '/staff',
        destination: '/leadership',
        permanent: true
      },
      {
        source: '/contact-us',
        destination: '/contact',
        permanent: true
      },
      {
        source: '/contact-me',
        destination: '/contact',
        permanent: true
      },
      {
        source: '/privacy-policy',
        destination: '/privacy',
        permanent: true
      },
      {
        source: '/about/ecde-level',
        destination: '/s/paav-ecde',
        permanent: true
      },
      {
        source: '/about/primary-school-level',
        destination: '/s/paav-primary',
        permanent: true
      },
      {
        source: '/about/junior-school-level',
        destination: '/s/paav-junior',
        permanent: true
      },
      {
        source: '/junior-secondary',
        destination: '/s/paav-junior',
        permanent: true
      },
      {
        source: '/senior-school',
        destination: '/s/paav-senior',
        permanent: true
      },
      {
        source: '/sports-and-arts',
        destination: '/co-curricular',
        permanent: true
      },
      {
        source: '/sports',
        destination: '/co-curricular',
        permanent: true
      }
    ];
  },
  webpack: (config, { dev }) => {
    if (!dev) {
      config.cache = false;
    }
    return config;
  }
};

export default nextConfig;
