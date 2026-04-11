import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { DisclaimerModal } from "@/components/DisclaimerModal";
import Index from "./pages/Index";
import DorkEngine from "./pages/DorkEngine";
import MultiPlatform from "./pages/MultiPlatform";
import SubdomainFinder from "./pages/SubdomainFinder";
import DorkBuilder from "./pages/DorkBuilder";
import CheatSheet from "./pages/CheatSheet";
import Favorites from "./pages/Favorites";
import ResultsWorkspace from "./pages/ResultsWorkspace";
import RunHistory from "./pages/RunHistory";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <DisclaimerModal />
        <Layout>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dorks" element={<DorkEngine />} />
            <Route path="/platforms" element={<MultiPlatform />} />
            <Route path="/subdomains" element={<SubdomainFinder />} />
            <Route path="/builder" element={<DorkBuilder />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/results" element={<ResultsWorkspace />} />
            <Route path="/history" element={<RunHistory />} />
            <Route path="/reference" element={<CheatSheet />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
