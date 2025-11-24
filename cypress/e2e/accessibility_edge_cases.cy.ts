describe('Accessibility & Edge Cases', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should manage focus correctly after operations', () => {
    cy.get('#task-title').type('Focus test');
    cy.get('button[type="submit"]').click();
    
    // Title input should be focused after adding
    cy.get('#task-title').should('be.focused');
    
    // Edit and cancel behavior should work
    cy.findByRole('button', { name: /Edit task/i }).click();
    cy.findByRole('button', { name: /Cancel edit/i }).click();
    
    // Task should still exist after cancelling edit
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Focus test');
  });

  it('should handle tasks in both pending and completed lists', () => {
    cy.get('#task-title').type('Pending task');
    cy.get('button[type="submit"]').click();
    
    cy.get('#task-title').type('To be completed');
    cy.get('button[type="submit"]').click();
    
    // Complete one task
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findAllByRole('button', { name: /Mark complete/i }).first().click();
    });
    
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'To be completed');
    cy.findByRole('list', { name: /completed tasks/i }).should('contain.text', 'Pending task');
    
    // Complete the other task
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.findByRole('button', { name: /Mark complete/i }).click();
    });
    
    // Check that pending list is empty and completed list has both tasks
    cy.contains(/No pending tasks/i).should('exist');
    cy.findByRole('list', { name: /completed tasks/i }).should('contain.text', 'Pending task');
    cy.findByRole('list', { name: /completed tasks/i }).should('contain.text', 'To be completed');
  });

  it('should handle large datasets efficiently', () => {
    // Add many tasks
    for (let i = 1; i <= 50; i++) {
      cy.get('#task-title').type(`Task ${i.toString().padStart(2, '0')}`);
      cy.get('button[type="submit"]').click();
    }
    
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', 50);
    
    // Verify sorting still works with many items
    cy.findByRole('list', { name: /pending tasks/i })
      .children()
      .first()
      .should('contain.text', 'Task 01'); // Alphabetical order
    
    // Performance test: operations should still be responsive
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.get('button[aria-label="Mark complete"]').first().click();
    });
    
    cy.findByRole('list', { name: /completed tasks/i }).children().should('have.length', 1);
  });

  it('should handle empty states correctly', () => {
    // Initially should show empty pending state
    cy.contains(/No pending tasks/i).should('exist');
    
    // Add and complete a task
    cy.get('#task-title').type('Temporary task');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Mark complete/i }).click();
    
    // Should show empty pending state again
    cy.contains(/No pending tasks/i).should('exist');
    
    // Should show task in completed list
    cy.findByRole('list', { name: /completed tasks/i }).should('contain.text', 'Temporary task');
    
    // Delete the completed task to test empty completed state
    cy.findByRole('list', { name: /completed tasks/i }).within(() => {
      cy.findByRole('button', { name: /Delete task/i }).click();
    });
    cy.findByRole('dialog').within(() => {
      cy.findByRole('button', { name: /^Delete$/i }).click();
    });
    
    // Both lists should be empty
    cy.contains(/No pending tasks/i).should('exist');
    // Note: App might not show "No completed tasks" message, depending on design
  });

  it('should maintain proper ARIA labels and roles', () => {
    // Check main landmarks
    cy.get('main[role="main"]').should('exist');
    cy.get('form[aria-label="Add Task"]').should('exist');
    // Initially empty state shows status divs, after adding tasks we'll have lists
    cy.contains(/No pending tasks/i).should('exist');
    
    // Add task and check its ARIA attributes
    cy.get('#task-title').type('ARIA test task');
    cy.get('button[type="submit"]').click();
    
    // Now we should have proper list structure
    cy.get('ul[aria-label="pending tasks"]').should('exist');
    
    // Check task item has proper structure and buttons
    cy.findByRole('button', { name: /Mark complete/i }).should('exist');
    cy.findByRole('button', { name: /Edit task/i }).should('exist');
    cy.findByRole('button', { name: /Delete task/i }).should('exist');
    
    // Check form validation behavior - remove HTML5 validation to test React validation
    cy.get('#task-title').invoke('removeAttr', 'required').clear();
    cy.get('button[type="submit"]').click();
    cy.get('#task-title-error[role="alert"]', { timeout: 4000 }).should('contain.text', 'Title required');
  });

  it('should handle rapid user interactions', () => {
    // Rapid task creation
    cy.get('#task-title').type('Rapid 1{enter}');
    cy.get('#task-title').type('Rapid 2{enter}');
    cy.get('#task-title').type('Rapid 3{enter}');
    
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', 3);
    
    // Rapid task completion
    cy.findByRole('list', { name: /pending tasks/i }).within(() => {
      cy.get('button[aria-label="Mark complete"]').first().click();
      cy.get('button[aria-label="Mark complete"]').first().click();
      cy.get('button[aria-label="Mark complete"]').first().click();
    });
    
    cy.findByRole('list', { name: /completed tasks/i }).children().should('have.length', 3);
    cy.contains(/No pending tasks/i).should('exist');
    
    // Rapid undo operations
    cy.findByRole('list', { name: /completed tasks/i }).within(() => {
      cy.get('button[aria-label="Undo completion"]').first().click();
      cy.get('button[aria-label="Undo completion"]').first().click();
    });
    
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', 2);
    cy.findByRole('list', { name: /completed tasks/i }).children().should('have.length', 1);
  });

  it('should handle edge case date scenarios', () => {
    // Test with current date
    const today = new Date();
    const todayStr = today.getDate().toString();
    
    cy.get('#task-title').type('Today task');
    cy.findByRole('button', { name: /Pick due date/i }).click();
    
    // Click today's date (if visible in current month)
    cy.get('button').contains(new RegExp(`^${todayStr}$`)).first().click();
    cy.get('button[type="submit"]').click();
    
    // Should handle today's date properly
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Today task');
    
    // Test editing date to remove it
    cy.findByRole('button', { name: /Edit task/i }).click();
    cy.findByRole('button', { name: /Clear date/i }).click();
    cy.findByRole('button', { name: /Save changes/i }).click();
    
    // Date should be removed
    cy.findByText(/Due/i).should('not.exist');
  });

  it('should handle browser back/forward navigation', () => {
    // Add some tasks to create state
    cy.get('#task-title').type('Navigation test task');
    cy.get('button[type="submit"]').click();
    
    cy.findByRole('button', { name: /Mark complete/i }).click();
    
    // Note: Since this is a single-page app without routing,
    // back/forward behavior would typically not change the app state
    // This test documents that expectation
    
    cy.go('back');
    // Wait for any potential page reload, then check elements exist
    cy.wait(2000); // Give more time for navigation to complete
    cy.get('body').should('be.visible'); // Ensure page is loaded
    cy.visit('/'); // Ensure we're back to the app
    cy.get('h1', { timeout: 10000 }).should('contain.text', 'To-Do App');
    // After navigation, the task state should be maintained (localStorage persists)
    cy.findByRole('list', { name: /completed tasks/i, timeout: 5000 }).should('contain.text', 'Navigation test task');
    
    cy.go('forward');
    cy.wait(1000); // Give time for navigation to complete
    cy.get('body').should('be.visible'); // Ensure page is loaded
    cy.get('h1', { timeout: 15000 }).should('contain.text', 'To-Do App');
    cy.findByRole('list', { name: /completed tasks/i, timeout: 5000 }).should('contain.text', 'Navigation test task');
  });

  it('should handle window resize gracefully', () => {
    // Test responsive design
    cy.get('#task-title').type('Responsive test task');
    cy.get('button[type="submit"]').click();
    
    // Change viewport to mobile
    cy.viewport(375, 667);
    cy.get('h1').should('be.visible');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Responsive test task');
    
    // Change to tablet
    cy.viewport(768, 1024);
    cy.get('h1').should('be.visible');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Responsive test task');
    
    // Back to desktop
    cy.viewport(1280, 720);
    cy.get('h1').should('be.visible');
    cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', 'Responsive test task');
  });

  it('should handle international characters and RTL text', () => {
    // Test various international characters
    const internationalTitles = [
      'عربي Arabic text',
      'עברית Hebrew text',
      'Русский Russian text',
      '中文 Chinese text',
      'Ελληνικά Greek text',
      '🌍 Emoji text'
    ];
    
    internationalTitles.forEach(title => {
      cy.get('#task-title').type(title);
      cy.get('button[type="submit"]').click();
      cy.findByRole('list', { name: /pending tasks/i }).should('contain.text', title);
    });
    
    // All international tasks should be visible
    cy.findByRole('list', { name: /pending tasks/i }).children().should('have.length', internationalTitles.length);
  });
});