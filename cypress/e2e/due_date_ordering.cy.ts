describe('Pending list due date ordering', () => {
  it('orders same priority tasks by due date then tasks without due date', () => {
    cy.visit('/');
    // Earlier due task (day 5)
    cy.get('#task-title').type('Earlier due');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^5$/).click();
    cy.findByRole('button', { name: /Add task/i }).click();

    // No due task
    cy.get('#task-title').type('No due');
    cy.findByRole('button', { name: /Add task/i }).click();

    // Later due task (day 25)
    cy.get('#task-title').type('Later due');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^25$/).click();
    cy.findByRole('button', { name: /Add task/i }).click();

    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        expect(titles).to.deep.equal(['Earlier due', 'Later due', 'No due']);
      });
  });
});
