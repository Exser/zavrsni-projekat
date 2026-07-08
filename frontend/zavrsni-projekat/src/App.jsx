import "./App.scss";
import AppHeader from "./components/AppHeader/AppHeader";
import AppSidebar from "./components/AppSidebar/AppSidebar";
import FilmoviGrid from "./components/FilmoviGrid/FilmoviGrid";

function getDisplayPage() {
  switch (document.URL) {
    case "http://localhost:5173/filmovi":
      return <FilmoviGrid></FilmoviGrid>;
      break;
  }
}

function App() {
  return (
    <div className="app-wrapper">
      <div className="app-header-wrapper">
        <AppHeader></AppHeader>
      </div>
      <div className="app-content-wrapper">
        <div className="app-sidebar-wrapper">
          <AppSidebar></AppSidebar>
        </div>

        <div className="app-content">{getDisplayPage()}</div>
      </div>
    </div>
  );
}

export default App;
