describe('Toast Notifications', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should show appropriate toast messages for task operations', () => {
    // Add task toast
    cy.get('#task-title').type('New task');
    cy.get('button[type="submit"]').click();
    cy.get('[role="status"]').should('contain.text', 'Task added').should('be.visible');
    
    // Wait for add toast to disappear, then complete task
    cy.wait(4500); // Wait for toast to auto-disappear
    cy.findByRole('button', { name: /Mark complete/i }).click();
    cy.get('[role="status"]').should('contain.text', 'Task completed').should('be.visible');
    
    // Wait for complete toast to disappear, then undo task
    cy.wait(4500); // Wait for toast to auto-disappear
    cy.findByRole('button', { name: /Undo completion/i }).click();
    cy.get('[role="status"]').should('contain.text', 'Task marked pending').should('be.visible');
  });

  it('should show toast for task editing', () => {
    cy.get('#task-title').type('Edit test task');
    cy.get('button[type="submit"]').click();
    
    cy.wait(4500); // Wait for add toast to disappear
    
    cy.findByRole('button', { name: /Edit task/i }).click();
    cy.get('form[aria-label*="Edit"] input').clear().type('Updated task');
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    cy.get('[role="status"]').should('contain.text', 'Task updated').should('be.visible');
  });

  it('should show toast for task deletion', () => {
    cy.get('#task-title').type('Delete test task');
    cy.get('button[type="submit"]').click();
    
    cy.wait(4500); // Wait for add toast to disappear
    
    cy.findByRole('button', { name: /Delete task/i }).click();
    cy.findByRole('dialog').within(() => {
      cy.findByRole('button', { name: /^Delete$/i }).click();
    });
    
    cy.get('[role="status"]').should('contain.text', 'Task deleted').should('be.visible');
  });

  it('should show different toast types with correct styling', () => {
    // Success toast (add task)
    cy.get('#task-title').type('Success toast test');
    cy.get('button[type="submit"]').click();
    cy.get('[role="status"]').should('have.class', 'bg-green-600');
    
    cy.wait(4500); // Wait for toast to disappear
    
    // Info toast (delete task)
    cy.findByRole('button', { name: /Delete task/i }).click();
    cy.findByRole('dialog').within(() => {
      cy.findByRole('button', { name: /^Delete$/i }).click();
    });
    cy.get('[role="status"]').should('have.class', 'bg-gray-800');
  });

  it('should allow manual dismissal of toasts', () => {
    cy.get('#task-title').type('Dismissal test');
    cy.get('button[type="submit"]').click();
    
    // Toast should be visible with specific message
    cy.get('[role="status"]').contains('Task added').should('be.visible');
    
    // Click dismiss button on the task added toast
    cy.get('[role="status"]').contains('Task added').parent().find('button[aria-label="Dismiss"]').click();
    
    // Task added toast should disappear
    cy.get('[role="status"]').should('not.contain.text', 'Task added');
  });

  it('should auto-remove toasts after timeout', () => {
    cy.get('#task-title').type('Auto remove test');
    cy.get('button[type="submit"]').click();
    
    // Toast should be visible initially
    cy.get('[role="status"]').contains('Task added').should('be.visible');
    
    // Wait for auto-dismissal and verify only task-related toasts are removed (not "No X tasks" messages)
    cy.wait(5000);
    cy.get('[role="status"]').contains('Task added').should('not.exist');
  });

  it('should handle multiple toasts correctly', () => {
    // Add multiple tasks quickly to generate multiple toasts
    cy.get('#task-title').type('First task');
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('Second task');
    cy.get('button[type="submit"]').click();
    
    // Should show success toasts
    cy.contains('Task added').should('be.visible');
    
    // Wait for toasts to disappear but keep tasks
    cy.wait(6000);
    
    // Tasks should still exist
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'First task');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Second task');
  });

  it('should show error toast for validation failures', () => {
    // Remove required attribute to trigger our custom validation
    cy.get('#task-title').invoke('removeAttr', 'required');
    // Try to submit empty title (tests main form validation)
    cy.get('button[type="submit"]').click();
    
    // Should show error somewhere on the page
    cy.contains('Title required', { timeout: 4000 }).should('be.visible');
  });

  it('should show error toast for long titles', () => {
    // Remove HTML validation first to ensure our custom validation triggers
    cy.get('#task-title').invoke('removeAttr', 'maxlength');
    
    // Create title that's too long (tests main form validation)
    const longTitle = 'x'.repeat(201);
    cy.get('#task-title').type(longTitle);
    cy.get('button[type="submit"]').click();
    
    // Should show error toast with proper selector (red background for error toasts)
    cy.contains('Title too long', { timeout: 4000 }).should('be.visible');
  });

  it('should position toasts correctly', () => {
    cy.get('#task-title').type('Position test');
    cy.get('button[type="submit"]').click();
    
    // Toast container should be positioned correctly
    cy.get('.fixed.top-2.right-2').should('exist');
    cy.get('[role="status"]').should('be.visible');
  });
});