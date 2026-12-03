import { Story } from "@storybook/react";
import { Theme } from "@/shared/const/theme";
import { ThemeProvider } from "@/app/providers/ThemeProvider/testing";


export const ThemeDecorator = (theme: Theme) => (StoryComponent: Story) => {
    document.body.className = theme;
    return (
        <ThemeProvider initialTheme={theme}>
            <div className={`app ${theme}`}>
                <StoryComponent />
            </div>
        </ThemeProvider>
    );
};
