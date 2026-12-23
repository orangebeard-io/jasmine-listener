const path = require('node:path');
const { FakeOrangebeard } = require('./support/fakeOrangebeard');

const root = path.resolve(__dirname, '..');

describe('jasmine listener', () => {
  let server;

  beforeEach(async () => {
    server = await new FakeOrangebeard().start();
    const jasmine = path.join(root, 'node_modules', 'jasmine', 'bin', 'jasmine.js');
    const { code, output } = await server.run(
      [jasmine, '--helper=support/reportToOrangebeard.js', 'fixtures/demo.fixture.js'],
      { cwd: __dirname, testset: 'jasmine tests' },
    );
    expect(code).withContext(output).toBe(3); // one failing spec
  }, 30000);

  afterEach(() => server.stop());

  it('reports into one run, which is finished last', () => {
    const [start, ...otherStarts] = server.sent('/test-run/start');
    const [finish, ...otherFinishes] = server.sent('/test-run/finish/');
    expect([otherStarts, otherFinishes]).toEqual([[], []]);
    expect(start.body.testSetName).toBe('jasmine tests');
    expect(finish.path).toContain(start.response);
    expect(server.requests.at(-1)).toBe(finish);
  });

  it('reports every spec with its status, and its suites', () => {
    expect(server.statuses()).toEqual({
      passes: 'PASSED',
      fails: 'FAILED',
      'is excluded': 'SKIPPED',
    });
    const suites = server.sent('/suite/start').flatMap((r) => r.body.suiteNames);
    expect(suites.sort()).toEqual(['demo.fixture.js', 'inner', 'outer']);
  });

  it('logs the code of a spec and why it failed', () => {
    const failed = server.sent('/test/start').find((r) => r.body.testName === 'fails');
    const logs = server
      .sent('/log')
      .flatMap((r) => r.body)
      .filter((log) => log.testUUID === failed.response);
    expect(logs.map((log) => log.logLevel).sort()).toEqual(['ERROR', 'INFO']);
    expect(logs.find((log) => log.logLevel === 'INFO').message).toContain("expect('actual')");
    expect(logs.find((log) => log.logLevel === 'ERROR').message).toContain('expected');
  });
});
