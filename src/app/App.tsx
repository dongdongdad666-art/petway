import { missingCarrierSize } from '../data/scenarios';
import { AdminPage } from '../features/admin/AdminPage';
import { JourneyPage } from '../features/journey/JourneyPage';
import { CaseStudyPage } from '../features/case-study/CaseStudyPage';
import { PawMemoPage } from '../features/pawmemo/PawMemoPage';
import { adminViews, routes, type AdminView } from './routes';

export default function App() {
  if (window.location.pathname.replace(/\/$/, '') === routes.pawmemo) {
    return <PawMemoPage />;
  }

  if (window.location.pathname === routes.prototype) {
    return <JourneyPage initialProfile={missingCarrierSize} />;
  }

  if (window.location.pathname === routes.admin) {
    const requestedView = new URLSearchParams(window.location.search).get('view');
    const initialView: AdminView = adminViews.includes(requestedView as AdminView)
      ? requestedView as AdminView
      : 'policy';
    return <AdminPage initialView={initialView} />;
  }

  return <CaseStudyPage />;
}
