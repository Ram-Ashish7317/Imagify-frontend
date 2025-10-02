import { useState, createContext, useEffect } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export const AppContext = createContext();


const AppContextProvider = (props) => {
    const [user, setUser] = useState(false)

    const [showLogin, setShowLogin] = useState(false);

    const [token, setToken] = useState(localStorage.getItem('token'));

    const [credit, setCredit] = useState(false)

    const navigate = useNavigate()

    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    const loadCreditsData = async () => {
        if (!token) {
            setUser(false);
            setCredit(false);
            return;
        }

        try {
            const { data } = await axios.get(`${backendUrl}/api/user/credits`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
            });

            if (data.success) {
                setCredit(data.credits);
                setUser(data.user);
            } else {
                // If the token is invalid, clear it
                localStorage.removeItem('token');
                setToken('');
            }
        } catch (error) {
            console.error("Error loading credits:", error);
            // Clear invalid token
            if (error.response?.status === 401 || error.response?.status === 400) {
                localStorage.removeItem('token');
                setToken('');
            }
        }
    }


   const generateImage = async (prompt) => {
  try {
    const { data } = await axios.post(
      `${backendUrl}/api/image/get-image`,
      { prompt },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    if (data.success) {
      loadCreditsData();
      return data.resultImage;
    } else {
      toast.error(data.message);
      if (data.creditBalance === 0) navigate("/buy-credit");
    }
  } catch (error) {
    console.error("API Error:", error.response?.data || error.message);
    toast.error(error.response?.data?.message || error.message);
  }
};




    const logout = async () => {
        localStorage.removeItem('token');
        setToken('')
        setUser(false)
    }

    useEffect(() => {
        if (token) {
            loadCreditsData()
        }
    }, [token])


    const value = {
        user,
        setUser,
        showLogin,
        setShowLogin,
        backendUrl,
        token,
        setToken,
        credit,
        setCredit,
        loadCreditsData,
        logout,
        generateImage
    }

    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContextProvider;





