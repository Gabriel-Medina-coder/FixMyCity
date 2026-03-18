import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function useBlockNavigation(hayCambios) {
  const navigate = useNavigate();
  const [modalSalir, setModalSalir] = useState(false);
  const [pendingNav, setPendingNav] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      if (hayCambios) e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hayCambios]);

  const navegarSeguro = (ruta) => {
    if (hayCambios) {
      setPendingNav(ruta);
      setModalSalir(true);
    } else {
      navigate(ruta);
    }
  };

  const confirmarSalir = () => {
    setModalSalir(false);
    navigate(pendingNav || "/");
  };

  const cancelarSalir = () => {
    setModalSalir(false);
    setPendingNav(null);
  };

  return { navegarSeguro, modalSalir, confirmarSalir, cancelarSalir };
}

export default useBlockNavigation;
