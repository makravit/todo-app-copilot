// Basic before/after hooks
import '@testing-library/cypress/add-commands';
beforeEach(() => {
  cy.clearLocalStorage();
});
