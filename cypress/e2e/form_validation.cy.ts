describe('Form Validation & Edge Cases', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should reject whitespace-only titles', () => {
    cy.get('#task-title').invoke('removeAttr', 'required').type('   ');
    cy.get('button[type="submit"]').click();
    cy.get('#task-title-error[role="alert"]', { timeout: 4000 }).should('contain.text', 'Title required');
  });

  it('should handle exactly 200 character titles', () => {
    const exactLength = 'a'.repeat(200);
    cy.get('#task-title').type(exactLength);
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', exactLength);
  });

  it('should trim whitespace from titles', () => {
    cy.get('#task-title').type('   Trimmed task   ');
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Trimmed task');
    cy.findByRole('list', { name: /pending tasks/i }).should('not.contain.text', '   Trimmed task   ');
  });

  it('should handle special characters in titles', () => {
    const specialTitle = 'Special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';
    cy.get('#task-title').type(specialTitle);
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', specialTitle);
  });

  it('should handle unicode characters in titles', () => {
    const unicodeTitle = 'Unicode: 🚀 测试 مرحبا Здравствуй';
    cy.get('#task-title').type(unicodeTitle);
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', unicodeTitle);
  });

  it('should validate title length during editing', () => {
    cy.get('#task-title').type('Original task');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Edit task/i }).click();
    
    // Clear and try empty title
    cy.get('form[aria-label*="Edit"] input').clear();
    // Remove any HTML validation attributes that might interfere
    cy.get('form[aria-label*="Edit"] input').invoke('removeAttr', 'required');
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // Should show specific error toast and stay in edit mode
    cy.contains('Title required', { timeout: 5000 }).should('be.visible');
    // Should still be in edit mode with original value restored
    cy.get('form[aria-label*="Edit"] input').should('have.value', 'Original task');
  });

  it('should validate long titles during editing', () => {
    cy.get('#task-title').type('Original task');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Edit task/i }).click();
    
    // Remove maxlength constraint and enter long title
    cy.get('form[aria-label*="Edit"] input').invoke('removeAttr', 'maxlength');
    cy.get('form[aria-label*="Edit"] input').clear();
    
    // Type a very long title to trigger validation
    const longTitle = 'a'.repeat(250); // Use 'a' instead of 'x' and make it even longer
    cy.get('form[aria-label*="Edit"] input').type(longTitle, { delay: 0 });
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // Look for validation message anywhere on the page
    cy.contains('Title too long').should('be.visible');
    // Should still be in edit mode with original value restored
    cy.get('form[aria-label*="Edit"] input').should('have.value', 'Original task');
  });

  it('should handle rapid form submissions', () => {
    // Rapidly click submit without changing title
    cy.get('#task-title').type('Rapid test');
    cy.get('button[type="submit"]').click();
    cy.get('button[type="submit"]').click();
    cy.get('button[type="submit"]').click();
    
    // Only one task should be created (title is cleared after successful submission)
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', 1);
  });

  it('should maintain form state after validation errors', () => {
    // Set up form with values
    cy.get('#task-title').type('Test task');
    cy.get('#task-priority').select('1');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^15$/).click();
    
    // Clear title to trigger validation error
    cy.get('#task-title').clear();
    cy.get('button[type="submit"]').click();
    
    // Should show error and maintain other field values
    cy.get('[role="alert"], [role="status"]').should('exist'); // Error may appear in toast or alert
    cy.get('#task-priority').should('have.value', '1'); // High
    cy.get('span[aria-label="Due date value"]').should('contain.text', '2025-11-15');
  });

  it('should handle form submission with all fields filled', () => {
    cy.get('#task-title').type('Complete task test');
    cy.get('#task-priority').select('3');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^20$/).click();
    cy.get('button[type="submit"]').click();
    
    // Task should be created with all properties
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.contains('Complete task test').should('exist');
      cy.contains('Low').should('exist');
      cy.contains('Due 2025-11-20').should('exist');
    });
  });

  it('should reset form after successful submission', () => {
    cy.get('#task-title').type('Reset test');
    cy.get('#task-priority').select('1');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    cy.contains('button', /^10$/).click();
    cy.get('button[type="submit"]').click();
    
    // Form should be reset to defaults
    cy.get('#task-title').should('have.value', '');
    cy.get('#task-priority').should('have.value', '2'); // Medium (default)
    cy.get('span[aria-label="Due date value"]').should('contain.text', 'No due date');
  });

  it('should maintain focus on title input after successful submission', () => {
    cy.get('#task-title').type('Focus test');
    cy.get('button[type="submit"]').click();
    
    // Title input should receive focus for rapid entry
    cy.get('#task-title').should('be.focused');
  });

  it('should handle boundary value for maxlength', () => {
    // Test exactly at the boundary (200 chars)
    const boundaryTitle = 'a'.repeat(199) + 'b'; // exactly 200 chars
    cy.get('#task-title').type(boundaryTitle);
    cy.get('button[type="submit"]').click();
    
    // Should succeed
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', boundaryTitle);
    
    // Test one over the boundary (201 chars) - use a fresh form
    cy.visit('/'); // Reset to get fresh form
    const overBoundaryTitle = 'a'.repeat(201);
    cy.get('#task-title').invoke('removeAttr', 'maxlength').invoke('removeAttr', 'required').type(overBoundaryTitle);
    cy.get('button[type="submit"]').click();
    
    // Should fail - error appears in the error element
    cy.get('#task-title-error[role="alert"]', { timeout: 4000 }).should('contain.text', 'Title too long');
  });
});