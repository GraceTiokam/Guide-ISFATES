// Navigateur sans interface, utilisable aussi dans un conteneur : npm test -- --watch=false --browsers=ChromeSansInterface
module.exports = (config) => {
  config.set({
    frameworks: ['jasmine'],
    reporters: ['progress', 'kjhtml'],
    browsers: ['Chrome'],
    customLaunchers: {
      ChromeSansInterface: { base: 'ChromeHeadless', flags: ['--no-sandbox'] },
    },
  });
};
