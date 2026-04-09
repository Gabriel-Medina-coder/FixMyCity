import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function MainContainer({ children, sidebarActions, searchValue, onSearch }) {
  return (
    <div className="flex min-h-screen w-screen overflow-hidden bg-[#EFEFEF] p-3 gap-3">
      <Sidebar sidebarActions={sidebarActions} />

      <div className="flex flex-col flex-1 min-w-0 gap-3 overflow-hidden">
        <Navbar searchValue={searchValue} onSearch={onSearch} />
        <main className="flex-1 min-h-0 bg-[#EFEFEF] rounded-2xl overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default MainContainer;
