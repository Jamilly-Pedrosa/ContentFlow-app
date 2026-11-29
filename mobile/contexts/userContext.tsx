
import {
    createContext,
    useContext,
    useState,
    useEffect,
} from 'react';

import api from '../utils/api';

import {
    saveToken,
    getToken,
    deleteToken,
} from '../utils/tokenServie';

type User = {
    firstName: string;
    lastName?: string;
    email: string;
    userId?: string;
    password?: string;
};

type UserContextType = {
    user: User | undefined;
    isLoading: boolean;
    setUser: React.Dispatch<React.SetStateAction<User | undefined>>;
    createUser: (userData: User) => Promise<void>;
    loginUser: (email: string, password: string) => Promise<void>;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | undefined>(undefined);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const restoreSession = async () => {
          try {
              const token = await getToken();

              console.log('TOKEN RECUPERADO:', !!token);

              if (!token) {
                  return;
              }

              const response = await api.get('/me', {
                  headers: {
                      Authorization: `Bearer ${token}`,
                  },
              });

              console.log('RESPOSTA /ME:', response.data);

              setUser({
                  firstName: response.data.name,
                  email: response.data.email,
                  userId: response.data.id,
              });

          } catch (error: any) {
              console.log(
                  'ERRO AO RESTAURAR:',
                  error.response?.status,
                  error.response?.data ?? error.message
              );

              await deleteToken();
              setUser(undefined);

          } finally {
              setIsLoading(false);
          }
      };

        restoreSession();
    }, []);

    const createUser = async (userData: User) => {
        try {
            const userProp = {
                name: `${userData.firstName} ${userData.lastName ?? ''}`.trim(),
                email: userData.email,
                password: userData.password,
            };

            const response = await api.post('/createUser', userProp);

            await saveToken(response.data.token);

            setUser({
                firstName: response.data.name,
                email: response.data.email ?? userData.email,
                userId: response.data.id,
            });

        } catch (error: any) {
            console.error(
                'Erro ao cadastrar:',
                error.response?.data ?? error.message
            );

            throw error;
        }
    };

    const loginUser = async (email: string, password: string) => {
        try {
            const response = await api.post('/login', {
                email,
                password,
            });

            await saveToken(response.data.token);

            setUser({
                firstName: response.data.name,
                email: response.data.email,
                userId: response.data.id,
            });

        } catch (error: any) {
            console.error(
                'Erro ao fazer login:',
                error.response?.data ?? error.message
            );

            throw error;
        }
    };

    return (
        <UserContext.Provider
            value={{
                user,
                setUser,
                isLoading,
                createUser,
                loginUser,
            }}
        >
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => {
    const context = useContext(UserContext);

    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }

    return context;
};
