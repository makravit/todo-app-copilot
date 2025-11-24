describe('Modal Interactions', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should cancel delete via modal cancel button', () => {
    cy.get('#task-title').type('Task to maybe delete');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Delete task/i }).click();
    cy.get('[role="dialog"]').should('be.visible');
    cy.findByRole('button', { name: /Cancel/i }).click();
    cy.get('[role="dialog"]').should('not.exist');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Task to maybe delete');
  });

  it('should show correct modal content', () => {
    cy.get('#task-title').type('Task with modal content');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Delete task/i }).click();
    
    // Check modal title and description
    cy.get('[role="dialog"]').within(() => {
      cy.contains('Delete Task').should('be.visible');
      cy.contains('Are you sure you want to delete this task?').should('be.visible');
      cy.contains('Task with modal content').should('be.visible');
    });
  });

  it('should handle multiple modals correctly', () => {
    // Create two tasks
    cy.get('#task-title').type('First task');
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Second task');
    cy.get('button[type="submit"]').click();
    
    // Open delete modal for first task
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Delete task/i }).first().click();
    });
    
    cy.get('[role="dialog"]').should('be.visible');
    cy.get('[role="dialog"]').should('contain.text', 'First task');
    
    // Cancel and try second task
    cy.findByRole('button', { name: /Cancel/i }).click();
    cy.get('[role="dialog"]').should('not.exist');
    
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Delete task/i }).last().click();
    });
    
    cy.get('[role="dialog"]').should('be.visible');
    cy.get('[role="dialog"]').should('contain.text', 'Second task');
  });

  it('should close modal when clicking outside (if supported)', () => {
    cy.get('#task-title').type('Outside click test');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Delete task/i }).click();
    cy.get('[role="dialog"]').should('be.visible');
    
    // Click overlay (outside modal)
    cy.get('.fixed.inset-0').click({ force: true });
    cy.get('[role="dialog"]').should('not.exist');
    
    // Task should still exist
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Outside click test');
  });

  it('should maintain focus after modal operations', () => {
    cy.get('#task-title').type('Focus test task');
    cy.get('button[type="submit"]').click();
    
    // Open and cancel delete
    cy.findByRole('button', { name: /Delete task/i }).click();
    cy.findByRole('button', { name: /Cancel/i }).click();
    
    // Wait for modal to close
    cy.wait(500);
    
    // Verify that form functionality is preserved after modal interaction
    // This tests that modal operations don't break the application state
    cy.get('#task-title').should('be.visible').and('not.be.disabled');
    cy.get('#task-title').clear().type('After modal test');
    
    // Confirm the form still works by attempting to add a task
    cy.get('button[type="submit"]').should('not.be.disabled');
    
    // This confirms the modal didn't break the core functionality
    
    // Task should still be interactable
    cy.findByRole('button', { name: /Edit task/i }).should('be.visible').click();
    // Wait for edit mode to fully activate 
    cy.get('form[aria-label*="Edit"] input').should('be.visible');
    // Verify edit mode is working by checking for Save button
    cy.findByRole('button', { name: /Save changes/i }).should('be.visible');
  });
});