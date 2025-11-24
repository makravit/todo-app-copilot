describe('DatePicker Interactions', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should allow clearing due date via DatePicker', () => {
    cy.get('#task-title').type('Task with date');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^15$/).click();
    cy.get('span[aria-label="Due date value"]').should('contain.text', '2025-11-15');
    
    // Clear the date
    cy.findByRole('button', { name: /Clear date/i }).click();
    cy.get('span[aria-label="Due date value"]').should('contain.text', 'No due date');
  });

  it('should close DatePicker modal with close button', () => {
    cy.get('#task-title').type('Test task');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    
    // Modal should be visible
    cy.get('[role="dialog"]').should('be.visible');
    
    // Close modal without selecting
    cy.findByRole('button', { name: /Close/i }).click();
    cy.get('[role="dialog"]').should('not.exist');
    
    // Date should remain empty
    cy.get('span[aria-label="Due date value"]').should('contain.text', 'No due date');
  });

  it('should select different dates correctly', () => {
    cy.get('#task-title').type('Multi-date task');
    
    // Select first date
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^5$/).click();
    cy.get('span[aria-label="Due date value"]').should('contain.text', '2025-11-05');
    
    // Change to different date
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^25$/).click();
    cy.get('span[aria-label="Due date value"]').should('contain.text', '2025-11-25');
  });

  it('should maintain date when editing task', () => {
    // Create task with date
    cy.get('#task-title').type('Task with maintained date');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^10$/).click();
    cy.get('button[type="submit"]').click();
    
    // Edit task
    cy.findByRole('button', { name: /Edit task/i }).click();
    
    // Date should be preserved in edit form
    cy.get('span[aria-label="Due date value"]').should('contain.text', '2025-11-10');
    
    // Save without changing date
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // Date should still be there
    cy.findByText('Due 2025-11-10').should('exist');
  });

  it('should allow changing date during edit', () => {
    // Create task with date
    cy.get('#task-title').type('Task to change date');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^15$/).click();
    cy.get('button[type="submit"]').click();
    
    // Edit task and change date
    cy.findByRole('button', { name: /Edit task/i }).click();
    // Use form selector to target the edit form's date picker button
    cy.get('form[aria-label*="Edit"] button[aria-label="Pick due date"]').click();
    cy.contains('button', /^20$/).click();
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // New date should be displayed
    cy.findByText('Due 2025-11-20').should('exist');
  });

  it('should allow clearing date during edit', () => {
    // Create task with date
    cy.get('#task-title').type('Task to clear date');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^12$/).click();
    cy.get('button[type="submit"]').click();
    
    // Edit task and clear date
    cy.findByRole('button', { name: /Edit task/i }).click();
    cy.findByRole('button', { name: /Clear date/i }).click();
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // Due date should no longer be displayed
    cy.findByText(/Due 2025-11-12/i).should('not.exist');
  });
});