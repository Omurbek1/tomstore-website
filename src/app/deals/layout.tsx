import { PropsWithChildren } from "react";
import StyledComponentsRegistry from "@lib/registry";
import { ThemeProvider } from "theme";
import { Provider } from "@lib/Provider";
import AppLayout from "@component/layout/layout-1";

export const dynamic = "force-dynamic";

export default function SaleLayout1({ children }: PropsWithChildren) {
  return (
    <StyledComponentsRegistry>
      <Provider>
        <ThemeProvider>
          <AppLayout>{children}</AppLayout>
        </ThemeProvider>
      </Provider>
    </StyledComponentsRegistry>
  );
}
