describe('Completed list ordering', () => {
  it('orders by completedAt desc then title', () => {
    cy.clock(new Date('2025-11-23T10:00:00Z').getTime(), ['Date']);
    cy.visit('/');
    // Add two tasks A and B
    cy.get('#task-title').type('Alpha');
    cy.get('button[type="submit"]').click();
    cy.get('#task-title').type('Bravo');
    cy.get('button[type="submit"]').click();
    // Complete Alpha at time T
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Complete/i }).first().click();
    });
    // Advance clock and complete Bravo at T+60s (should appear first)
    cy.tick(60000);
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Complete/i }).first().click();
    });
    cy.findByRole('list', { name: /completed tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        expect(titles).to.deep.equal(['Bravo', 'Alpha']);
      });
  });
  it('tie-breaker by title when same timestamp', () => {
    cy.clock(new Date('2025-11-23T12:00:00Z').getTime(), ['Date']);
    cy.visit('/');
    cy.get('#task-title').type('Charlie');
    cy.get('button[type="submit"]').click();
    cy.get('#task-title').type('Delta');
    cy.get('button[type="submit"]').click();
    // Complete both without ticking (same timestamp)
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Complete/i }).first().click();
    });
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Complete/i }).first().click();
    });
    cy.findByRole('list', { name: /completed tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        // Alpha sorting replaced; tie breaker alphabetical asc: Charlie then Delta
        expect(titles).to.deep.equal(['Charlie', 'Delta']);
      });
  });
});
