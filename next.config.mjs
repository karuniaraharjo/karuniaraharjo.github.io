const productionOrigin = "https://karuniaraharjo.vercel.app";

export default {
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "karunia-portfolio.vercel.app" }],
      destination: `${productionOrigin}/:path*`,
      permanent: true,
    }];
  },
};
