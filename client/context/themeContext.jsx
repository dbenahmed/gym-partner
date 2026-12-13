import React, { useContext, useEffect, useRef } from 'react';
import { useColorScheme } from 'react-native';
import Colors from '@/constants/Colors';
import AsyncStorage from '@react-native-async-storage/async-storage';
const themeContext = React.createContext();

export const ThemeProvider = ({ children }) => {

    const deviceTheme = useColorScheme() === 'dark' ? 'dark' : 'light';

    const [theme, setTheme] = React.useState("device");

    useEffect(() => {
        let isMounted = true;
        const loadTheme = async () => {
            try {
                const storedTheme = await AsyncStorage.getItem('theme');
                if (isMounted && (storedTheme === "light" || storedTheme === "dark")) {
                    setTheme(storedTheme);
                }
            } catch {
                // Keep default device theme if storage read fails
            }
        };
        loadTheme();
        return () => {
            isMounted = false;
        };
    }, []);

    const toggleTheme = async (newTheme) => {
        try {
            if (newTheme === "device") {
                setTheme(newTheme);
                await AsyncStorage.removeItem('theme');
            } else if (newTheme === "light" || newTheme === "dark") {
                setTheme(newTheme);
                await AsyncStorage.setItem('theme', newTheme);
            }
        } catch {
            // Theme state already updated; ignore persistence error
        }
    };

    const colors = Colors[theme === "device" ? deviceTheme : theme] ?? Colors.light;

    return (
        <themeContext.Provider value={{ deviceTheme, theme, toggleTheme, colors }}>
            {children}
        </themeContext.Provider>
    );
}

export default function useThemeContext() { return useContext(themeContext); }
