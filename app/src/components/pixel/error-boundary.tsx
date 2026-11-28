import { Component, type ErrorInfo, type ReactNode } from "react";
import { Button } from "@/components/base/buttons/button";

const DRAFT = "pixel-lab:draft:v1";

interface Props {
    children: ReactNode;
}

interface State {
    error: Error | null;
}

/**
 * Catches a render crash so a bad draft or a heavy preset cannot leave the tab
 * stuck on a blank page. Reset clears only the unsaved draft and reloads; the
 * library is left alone.
 */
export class AppErrorBoundary extends Component<Props, State> {
    state: State = { error: null };

    static getDerivedStateFromError(error: Error): State {
        return { error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error("Pixel Lab crashed", error, info.componentStack);
    }

    reload = () => {
        window.location.reload();
    };

    resetDraft = () => {
        try {
            localStorage.removeItem(DRAFT);
        } catch {
            /* ignore quota / private-mode */
        }
        window.location.reload();
    };

    render() {
        if (!this.state.error) return this.props.children;
        return (
            <div data-testid="error-boundary" className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-primary px-6 text-center">
                <h1 className="text-lg font-semibold text-primary">Pixel Lab hit a problem</h1>
                <p className="max-w-md text-sm text-secondary">
                    The page stopped unexpectedly. Reload usually fixes it. If it happens again, Reset draft clears the unsaved
                    work and reloads — your library is kept.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button size="sm" color="primary" onPress={this.reload} data-testid="error-reload">
                        Reload
                    </Button>
                    <Button size="sm" color="secondary" onPress={this.resetDraft} data-testid="error-reset">
                        Reset draft
                    </Button>
                </div>
            </div>
        );
    }
}
