import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Add custom colors, fonts, etc. here during hackathon
      // Example:
      // colors: {
      //   primary: '#your-color',
      // },
    },
  },
  plugins: [],
};

export default config;
