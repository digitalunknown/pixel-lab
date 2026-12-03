import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";
import { AppErrorBoundary } from "@/components/pixel/error-boundary";
import { AppShell } from "@/pages/app-shell";
import { BuilderScreen } from "@/pages/builder-screen";
import { GalleryScreen } from "@/pages/gallery-screen";
import { NotFound } from "@/pages/not-found";
import { NextBuilder } from "@/next/next-builder";
import { NextCompare } from "@/next/next-compare";
import { NextGallery } from "@/next/next-gallery";
import { NextSheet } from "@/next/next-sheet";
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
                                <Route path="/" element={<NextGallery />} />
                                <Route path="/builder" element={<NextBuilder />} />
                                <Route path="/compare" element={<NextCompare />} />
                                <Route path="/sheet" element={<NextSheet />} />
                                {/* the v2.55 app, kept for side-by-side comparison */}
                                <Route path="/classic" element={<GalleryScreen />} />
                                <Route path="/classic/builder" element={<BuilderScreen />} />
                            </Route>
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                    </AppErrorBoundary>
                </RouteProvider>
            </BrowserRouter>
        </ThemeProvider>
    </StrictMode>,
);
