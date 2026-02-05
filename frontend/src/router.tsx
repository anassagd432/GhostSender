import { createBrowserRouter } from "react-router-dom";
import { Shell } from "./components/ui/Shell";
import { Overview } from "./pages/Overview";
import { Leads } from "./pages/Leads";
import { WhatsAppConnect } from "./pages/WhatsAppConnect";
import { Campaign } from "./pages/Campaign";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Shell />,
    children: [
      { index: true, element: <Overview /> },
      { path: "leads", element: <Leads /> },
      { path: "campaign", element: <Campaign /> },
      { path: "whatsapp", element: <WhatsAppConnect /> },
    ],
  },
]);
