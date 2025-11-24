import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock React DOM
const mockRender = vi.fn();
const mockCreateRoot = vi.fn(() => ({
  render: mockRender
}));
vi.mock('react-dom/client', () => ({
  createRoot: mockCreateRoot
}));

// Mock other modules
vi.mock('../app/App', () => ({
  App: () => 'MockedApp'
}));
vi.mock('../app/providers/DiProvider', () => ({
  DiProvider: ({ children }: { children: React.ReactNode }) => children
}));
vi.mock('../components/ui/tooltip', () => ({
  TooltipProvider: ({ children }: { children: React.ReactNode }) => children
}));

// Mock console.error to prevent it from showing in tests
const mockConsoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

describe('main.tsx', () => {
  let originalGetElementById: typeof document.getElementById;
  
  beforeEach(() => {
    originalGetElementById = document.getElementById;
    mockCreateRoot.mockClear();
    mockRender.mockClear();
    mockConsoleError.mockClear();
    // Clean up any module cache
    vi.resetModules();
  });
  
  afterEach(() => {
    document.getElementById = originalGetElementById;
    vi.restoreAllMocks();
  });

  it('renders the app when root element exists', async () => {
    const mockElement = document.createElement('div');
    document.getElementById = vi.fn().mockReturnValue(mockElement);
    
    // Import main to trigger execution
    await import('../main');
    
    expect(document.getElementById).toHaveBeenCalledWith('root');
    expect(mockCreateRoot).toHaveBeenCalledWith(mockElement);
    expect(mockRender).toHaveBeenCalled();
  });

  it('throws error when root element does not exist', async () => {
    document.getElementById = vi.fn().mockReturnValue(null);
    
    await expect(async () => {
      await import('../main');
    }).rejects.toThrow('Root element not found');
  });
});