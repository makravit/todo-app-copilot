describe('Error Handling', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should handle localStorage quota exceeded gracefully', () => {
    // Create a task first to establish working state
    cy.get('#task-title').type('Normal task');
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Normal task');
    
    // Mock localStorage to throw quota exceeded error
    cy.window().then(win => {
      cy.stub(win.localStorage, 'setItem').throws(new DOMException('Quota exceeded', 'QuotaExceededError'));
    });
    
    // Try to add another task
    cy.get('#task-title').type('Storage error task');
    cy.get('button[type="submit"]').click();
    
    // Should show error toast
    cy.get('[role="status"]').should('contain.text', 'Failed to add task');
    cy.get('[role="status"]').should('have.class', 'bg-red-600');
    
    // Task should not be added to list
    cy.findByRole('list', { name: /pending tasks/i }).should('not.contain.text', 'Storage error task');
  });

  it('should handle localStorage unavailable gracefully', () => {
    // Create initial task
    cy.get('#task-title').type('Initial task');
    cy.get('button[type="submit"]').click();
    
    // Mock localStorage to be unavailable
    cy.window().then(win => {
      cy.stub(win.localStorage, 'setItem').throws(new Error('localStorage not available'));
    });
    
    cy.get('#task-title').type('Unavailable storage task');
    cy.get('button[type="submit"]').click();
    
    // Should handle error gracefully
    cy.get('[role="status"]').should('contain.text', 'Failed to add task');
  });

  it('should handle corrupted localStorage data gracefully', () => {
    // Manually corrupt localStorage
    cy.window().then(win => {
      win.localStorage.setItem('tasks', 'invalid json data');
    });
    
    // Refresh page to trigger loading of corrupted data
    cy.reload();
    
    // App should still load (might show empty state or handle gracefully)
    cy.get('h1').should('contain.text', 'To-Do App');
    
    // Should be able to add new tasks despite corruption
    cy.get('#task-title').type('Recovery test task');
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Recovery test task');
  });

  it('should handle network errors gracefully (if applicable)', () => {
    // For this localStorage-based app, network errors are less relevant
    // but we can test offline scenarios if the app has online features
    
    // Test that the app works offline (localStorage-based)
    cy.get('#task-title').type('Offline task');
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Offline task');
  });

  it('should handle rapid successive operations gracefully', () => {
    // Create tasks rapidly
    for (let i = 1; i <= 5; i++) {
      cy.get('#task-title').type(`Rapid task ${i}`);
      cy.get('button[type="submit"]').click();
    }
    
    // All tasks should be created
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', 5);
    
    // Complete all tasks rapidly
    for (let i = 0; i < 5; i++) {
      cy.findByRole('list', { name: /pending tasks/i }).within(() => {
        cy.get('button[aria-label="Mark complete"]').first().click();
      });
    }
    
    // All tasks should be moved to completed
    cy.findByRole('list', { name: /completed tasks/i }).children().should('have.length', 5);
    cy.contains(/No pending tasks/i).should('exist');
  });

  it('should handle memory pressure gracefully', () => {
    // Create a large number of tasks to test memory handling
    for (let i = 1; i <= 100; i++) {
      cy.get('#task-title').type(`Memory test task ${i}`);
      cy.get('button[type="submit"]').click();
    }
    
    // App should remain responsive
    cy.get('h1').should('contain.text', 'To-Do App');
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', 100);
    
    // Should still be able to interact with tasks
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.get('button[aria-label="Mark complete"]').first().click();
    });
    
    cy.findByRole('list', { name: /completed tasks/i }).children().should('have.length', 1);
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', 99);
  });

  it('should handle invalid task data in storage', () => {
    // Create valid task first
    cy.get('#task-title').type('Valid task');
    cy.get('button[type="submit"]').click();
    
    // Inject invalid task data into localStorage
    cy.window().then(win => {
      const validTasks = JSON.parse(win.localStorage.getItem('tasks') || '[]');
      const invalidTasks = [
        ...validTasks,
        { id: 'invalid1', title: '', priority: 'invalid' }, // Invalid priority
        { id: 'invalid2', priority: 1 }, // Missing title
        { id: 'invalid3', title: 'Valid title', priority: 1, dueDate: 'invalid-date' }, // Invalid date
        null, // Null entry
        'invalid-object' // Non-object entry
      ];
      win.localStorage.setItem('tasks', JSON.stringify(invalidTasks));
    });
    
    // Reload page
    cy.reload();
    
    // App should handle invalid data gracefully and show valid tasks
    cy.get('h1').should('contain.text', 'To-Do App');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Valid task');
    
    // Should still allow adding new tasks
    cy.get('#task-title').type('Post-recovery task');
    cy.get('button[type="submit"]').click();
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Post-recovery task');
  });

  it('should handle browser limitations gracefully', () => {
    // Test very long task titles that might cause display issues (main form validation)
    const veryLongTitle = 'A'.repeat(500); // Longer than max allowed
    cy.get('#task-title').invoke('removeAttr', 'maxlength').invoke('removeAttr', 'required').type(veryLongTitle);
    cy.get('button[type="submit"]').click();
    
    // Should show validation error, not crash
    cy.get('#task-title-error[role="alert"]', { timeout: 4000 }).should('contain.text', 'Title too long');
    
    // Test with maximum allowed length
    const maxTitle = 'A'.repeat(200);
    cy.get('#task-title').clear().type(maxTitle);
    cy.get('button[type="submit"]').click();
    
    // Should work normally
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', maxTitle);
  });

  it('should handle concurrent modifications gracefully', () => {
    // Create a task
    cy.get('#task-title').type('Concurrent test');
    cy.get('button[type="submit"]').click();
    
    // Simulate concurrent modification by directly modifying localStorage
    cy.window().then(win => {
      const tasks = JSON.parse(win.localStorage.getItem('tasks') || '[]');
      if (tasks.length > 0) {
        tasks[0].title = 'Modified externally';
        win.localStorage.setItem('tasks', JSON.stringify(tasks));
      }
    });
    
    // Try to edit the task
    cy.findByRole('button', { name: /Edit task/i }).click();
    cy.get('form[aria-label*="Edit"] input').clear().type('User modification');
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // The user's modification should take precedence
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'User modification');
  });
});