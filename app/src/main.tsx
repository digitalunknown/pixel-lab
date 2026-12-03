import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { AppErrorBoundary } from "@/components/pixel/error-boundary";
import { AppShell } from "@/pages/app-shell";
import { BuilderScreen } from "@/pages/builder-screen";
import { GalleryScreen } from "@/pages/gallery-screen";
import { NotFound } from "@/pages/not-found";
import { RouteProvider } from "@/providers/router-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import "@/styles/globals.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <ThemeProvider>
            <BrowserRouter>
                <RouteProvider>
                    <AppErrorBoundary>
                        <Routes>
                            <Route element={<AppShell />}>
                                <Route path="/" element={<GalleryScreen />} />
                                <Route path="/builder" element={<BuilderScreen />} />
                            </Route>
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </AppErrorBoundary>
                </RouteProvider>
            </BrowserRouter>
        </ThemeProvider>
    </StrictMode>,
);
