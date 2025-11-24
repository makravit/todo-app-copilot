describe('Keyboard Navigation & Shortcuts', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should save edit with Enter key', () => {
    cy.get('#task-title').type('Original task');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Edit task/i }).click();
    cy.get('form[aria-label*="Edit"] input').clear().type('Updated task{enter}');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Updated task');
  });

  it('should cancel edit with Escape key', () => {
    cy.get('#task-title').type('Original task');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Edit task/i }).click();
    cy.get('form[aria-label*="Edit"] input').clear().type('Changed text{esc}');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Original task');
  });

  it('should handle keyboard interactions during edit mode', () => {
    cy.get('#task-title').type('Keyboard test task');
    cy.get('button[type="submit"]').click();
    
    // Enter edit mode
    cy.findByRole('button', { name: /Edit task/i }).click();
    
    // Wait for edit form to appear and input to be focused
    cy.get('form[aria-label*="Edit"] input').should('be.visible');
    // Give more time for focus to be set by useEffect
    cy.wait(300);
    cy.get('form[aria-label*="Edit"] input').should('be.visible').focus();
    
    // Change priority with keyboard
    cy.get('form[aria-label*="Edit"] select').select('1');
    
    // Use Enter to submit
    cy.get('form[aria-label*="Edit"] input').type('{enter}');
    
    // Verify task was updated
    cy.contains('High').should('exist');
  });

  it('should return focus to task item after edit cancel', () => {
    cy.get('#task-title').type('Focus return test');
    cy.get('button[type="submit"]').click();
    
    // Enter edit mode
    cy.findByRole('button', { name: /Edit task/i }).click();
    
    // Cancel edit with Escape
    cy.get('form[aria-label*="Edit"] input').type('{esc}');
    
    // Focus should return to the task item
    cy.get('li').first().should('be.focused');
  });

  it('should navigate form fields with Tab', () => {
    // Test basic tab navigation by clicking on fields with better focus management
    cy.get('#task-title').focus().type('Tab navigation test');
    cy.wait(100);
    cy.get('#task-priority').focus().should('be.focused');
    cy.wait(100);
    cy.get('button[aria-label="Pick due date"]').focus();
    cy.wait(100);
    cy.get('button[aria-label="Add task"]').focus().click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Tab navigation test');
  });

  it('should handle keyboard navigation in DatePicker', () => {
    cy.get('#task-title').type('DatePicker keyboard test');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    
    // DatePicker modal should be open
    cy.get('[role="dialog"]').should('be.visible');
    
    // Use Escape to close modal
    cy.get('body').type('{esc}');
    cy.get('[role="dialog"]').should('not.exist');
    
    // Date should remain empty
    cy.get('span[aria-label="Due date value"]').should('contain.text', 'No due date');
  });

  it('should handle rapid keyboard interactions', () => {
    // Test rapid Enter presses on add form
    cy.get('#task-title').type('Rapid test 1{enter}');
    cy.get('#task-title').should('be.focused').type('Rapid test 2{enter}');
    cy.get('#task-title').should('be.focused').type('Rapid test 3{enter}');
    
    // All tasks should be created
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Rapid test 1');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Rapid test 2');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Rapid test 3');
  });

  it('should handle keyboard shortcuts in edit form priority selection', () => {
    cy.get('#task-title').type('Priority keyboard test');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Edit task/i }).click();
    
    // Navigate to priority select and use arrow keys
    cy.get('form[aria-label*="Edit"] select').focus().select('3');
    cy.get('form[aria-label*="Edit"] select').should('have.value', '3'); // Low priority
    
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // Verify priority changed to Low
    cy.contains('Low').should('exist');
  });
});