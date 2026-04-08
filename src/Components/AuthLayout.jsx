import recoveryImage from "../assets/RecoverImage.png";

function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#EFEFEF] grid grid-cols-1 md:grid-cols-2">
      <div className="flex flex-col items-center justify-center px-12 py-16">
        {children}
      </div>

      <div className="items-center justify-center hidden p-12 md:flex">
        <img
          src={recoveryImage}
          alt="Ilustración"
          className="object-contain w-full max-w-lg"
        />
      </div>
    </div>
  );
}

export default AuthLayout;
