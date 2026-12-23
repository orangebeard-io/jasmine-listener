// Reports with the listener that was just built, only where a token is configured (the pipelines).
if (process.env.ORANGEBEARD_TOKEN) {
  const { OrangebeardReporter } = require('../../dist/reporter/OrangebeardReporter');
  jasmine.getEnv().addReporter(new OrangebeardReporter());
}
