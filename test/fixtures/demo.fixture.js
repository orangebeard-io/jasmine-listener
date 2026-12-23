describe('outer', () => {
  describe('inner', () => {
    it('passes', () => {
      expect(1).toBe(1);
    });
  });
  it('fails', () => {
    expect('actual').toBe('expected');
  });
  xit('is excluded', () => {});
});
