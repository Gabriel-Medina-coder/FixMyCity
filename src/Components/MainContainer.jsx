import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function MainContainer({ children, sidebarActions, searchValue, onSearch }) {
  return (
    <div className="flex h-screen w-screen bg-[#EFEFEF] p-3 gap-3">
      <Sidebar extraActions={sidebarActions} />

      <div className="flex flex-col flex-1 min-w-0 gap-3">
        <Navbar searchValue={searchValue} onSearch={onSearch} />
        <main className="flex-1 bg-[#EFEFEF] rounded-2xl overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default MainContainer;
