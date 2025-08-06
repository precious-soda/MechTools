import { UserIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "../../../../components/ui/avatar";
import { Button } from "../../../../components/ui/button";
import { useAuthStore } from "../../../../store/authStore";
import { useOptionsStore } from "../../../../store/optionsStore";

export const TopBarSection = (): JSX.Element => {
  const navigate = useNavigate();
  const { logout, user } = useAuthStore((state) => ({
    logout: state.logout,
    user: state.user,
  }));
  const { clearSelections } = useOptionsStore();

  // Use user.username if user exists, otherwise fallback to "User"
  const currentUsername = user ? user.username : "User";

  const handleLogout = () => {
    logout();
    clearSelections(); // Clear dropdown selections
    navigate('/login');
  };

  return (
    <header className="w-full h-14 bg-[#92d050] flex items-center justify-between px-4">
      {/* Logo */}
      <div className="flex items-center">
        <img
          className="w-32 h-10 object-cover"
          alt="Logo"
          src="/logo.png"
        />
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center">
          <Avatar className="h-5 w-5">
            <AvatarImage src="" alt="User" />
            <AvatarFallback>
              <UserIcon className="h-3 w-3" />
            </AvatarFallback>
          </Avatar>
          <div className="ml-2 font-bold text-xs text-white">
            {currentUsername}
          </div>
          <div className="ml-1 w-5 h-4 bg-[url(/border.svg)] bg-[100%_100%] flex items-center justify-center">
            <img
              className="w-1.5 h-0.5"
              alt="Chevron down"
              src="/chevron-down.png"
            />
          </div>
        </div>

        <Button
          variant="ghost"
          onClick={handleLogout}
          className="text-white font-semibold text-xs tracking-tight p-0 h-auto hover:bg-transparent hover:text-white"
        >
          Logout
        </Button>
      </div>
    </header>
  );
};