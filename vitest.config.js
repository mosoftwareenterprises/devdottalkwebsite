export default {
  test: {
    globals: true,
    environment: "node",
    include: ["tests/**/*.test.js", "src/_includes/features/**/*.test.js"],
  },
};
