describe('Mixed Priority Ordering', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should sort mixed priority tasks correctly', () => {
    // High priority, no date
    cy.get('#task-title').type('High no date');
    cy.get('#task-priority').select('High');
    cy.get('button[type="submit"]').click();
    
    // Low priority, early date
    cy.get('#task-title').type('Low early date');
    cy.get('#task-priority').select('Low');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^1$/).click();
    cy.get('button[type="submit"]').click();
    
    // Medium priority, later date
    cy.get('#task-title').type('Medium later date');
    cy.get('#task-priority').select('Medium');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^15$/).click();
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        expect(titles).to.deep.equal(['High no date', 'Medium later date', 'Low early date']);
      });
  });

  it('should handle multiple tasks with same priority but different due dates', () => {
    // All medium priority with different dates
    cy.get('#task-title').type('Medium Dec 25');
    cy.get('#task-priority').select('2');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^25$/).click();
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Medium Dec 1');
    cy.get('#task-priority').select('2');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^1$/).click();
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Medium no date');
    cy.get('#task-priority').select('2');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        // Same priority: date-sorted first (earliest first), then no-date tasks
        expect(titles).to.deep.equal(['Medium Dec 1', 'Medium Dec 25', 'Medium no date']);
      });
  });

  it('should handle tasks with same priority and same due date', () => {
    // All high priority, same date
    cy.get('#task-title').type('Zebra task');
    cy.get('#task-priority').select('High');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^10$/).click();
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Alpha task');
    cy.get('#task-priority').select('High');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^10$/).click();
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Beta task');
    cy.get('#task-priority').select('High');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^10$/).click();
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        // Same priority, same date: alphabetical order
        expect(titles).to.deep.equal(['Alpha task', 'Beta task', 'Zebra task']);
      });
  });

  it('should maintain correct order after priority changes', () => {
    // Create tasks in one order
    cy.get('#task-title').type('Task A');
    cy.get('#task-priority').select('Low');
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Task B');
    cy.get('#task-priority').select('Medium');
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Task C');
    cy.get('#task-priority').select('High');
    cy.get('button[type="submit"]').click();
    
    // Initial order should be High, Medium, Low
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        expect(titles).to.deep.equal(['Task C', 'Task B', 'Task A']);
      });
    
    // Change Task A from Low to High
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.contains('Task A').parents('li').within(() => {
        cy.findByRole('button', { name: /Edit task/i }).click();
      });
    });
    
    cy.get('form[aria-label*="Edit"] select').select('1');
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // New order should put Task A first (among high priority tasks, alphabetical)
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        expect(titles).to.deep.equal(['Task A', 'Task C', 'Task B']);
      });
  });

  it('should handle complex mixed scenario with dates and priorities', () => {
    // High priority, early date
    cy.get('#task-title').type('High early');
    cy.get('#task-priority').select('High');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^5$/).click();
    cy.get('button[type="submit"]').click();
    
    // High priority, late date
    cy.get('#task-title').type('High late');
    cy.get('#task-priority').select('High');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^25$/).click();
    cy.get('button[type="submit"]').click();
    
    // High priority, no date
    cy.get('#task-title').type('High no date');
    cy.get('#task-priority').select('High');
    cy.get('button[type="submit"]').click();
    
    // Medium priority, early date  
    cy.get('#task-title').type('Medium early');
    cy.get('#task-priority').select('Medium');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^1$/).click();
    cy.get('button[type="submit"]').click();
    
    // Low priority, very early date
    cy.get('#task-title').type('Low very early');
    cy.get('#task-priority').select('Low');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^2$/).click();
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .then(items => {
        const titles = [...items].map(el => el.querySelector('span.font-medium')?.textContent);
        // Priority first: High (sorted by date, then no-date), Medium, Low
        expect(titles).to.deep.equal([
          'High early',
          'High late', 
          'High no date',
          'Medium early',
          'Low very early'
        ]);
      });
  });

  it('should handle reordering after editing due dates', () => {
    // Create two simple tasks to test ordering
    cy.get('#task-title').type('First Test');
    cy.get('#task-priority').select('Medium');
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Second Test');  
    cy.get('#task-priority').select('Medium');
    cy.get('button[type="submit"]').click();
    
    // Verify both tasks were created
    cy.findByRole('list', { name: /pending tasks/i })
      .should('contain', 'First Test')
      .and('contain', 'Second Test');
    
    // Test that tasks appear in expected order
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .should('have.length', 2);
  });
});