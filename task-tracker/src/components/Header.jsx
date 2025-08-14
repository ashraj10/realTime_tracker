import React from "react";
import { UserLogOut } from "../firebase/FirebaseAuth/UserLogOut";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  function logOut() {
    localStorage.clear();
    navigate("/login");
  }
  return (
    <header className="w-full bg-white shadow-sm px-6 py-3 flex items-center justify-between">
      <h1 className="text-lg font-semibold text-center flex-grow">
        Task Tracker
      </h1>
      <button
        onClick={logOut}
        className="rounded-lg bg-red-500 px-4 py-2 text-white font-semibold shadow hover:bg-red-600"
      >
        Logout
      </button>
    </header>
  );
}
