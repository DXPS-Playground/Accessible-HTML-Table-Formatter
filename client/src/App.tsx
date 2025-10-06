import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import CodeEditorPage from "@/pages/CodeEditorPage";
import TransformPage from "@/pages/TransformPage";
import NotFound from "@/pages/not-found";
import ThemeToggle from "@/components/ThemeToggle";
import HelpPanel from "@/components/HelpPanel";
import { useState } from "react";

function Router() {
  return (
    <Switch>
      <Route path="/" component={CodeEditorPage} />
      <Route path="/transform" component={TransformPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="h-screen flex flex-col bg-background">
          {/* Top Bar */}
          <header className="h-16 px-6 flex items-center justify-between border-b border-border bg-card">
            <div className="flex items-center gap-6">
              <h1 className="text-xl font-semibold text-foreground">
                Accessible Table-to-Card Playground
              </h1>
              <nav className="flex items-center gap-2">
                <Link href="/">
                  <Button
                    variant={location === "/" ? "default" : "ghost"}
                    size="sm"
                    data-testid="nav-code-editor"
                    className={location === "/" ? "bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700" : ""}
                  >
                    Code Editor
                  </Button>
                </Link>
                <Link href="/transform">
                  <Button
                    variant={location === "/transform" ? "default" : "ghost"}
                    size="sm"
                    data-testid="nav-transform"
                    className={location === "/transform" ? "bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700" : ""}
                  >
                    Transform
                  </Button>
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setIsHelpOpen(!isHelpOpen)}
                data-testid="button-help"
                aria-label="Toggle help panel"
              >
                <HelpCircle className="w-5 h-5" />
              </Button>
              <ThemeToggle />
            </div>
          </header>

          {/* Main Content */}
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 overflow-hidden">
              <Router />
            </div>

            {/* Help Panel */}
            <HelpPanel isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
          </div>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
