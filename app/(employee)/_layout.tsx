import { Tabs } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { Home, History, LogOut } from 'lucide-react-native';
import { TouchableOpacity, Platform } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EmployeeLayout() {
    const { logout } = useAuth();
    const insets = useSafeAreaInsets();
    const bottomInset = insets.bottom || 0;

    return (
        <Tabs
            screenOptions={{
                headerStyle: {
                    backgroundColor: Colors.slate[900],
                    borderBottomWidth: 1,
                    borderBottomColor: Colors.slate[800],
                },
                headerTintColor: '#fff',
                tabBarStyle: {
                    backgroundColor: Colors.slate[900],
                    borderTopWidth: 1,
                    borderTopColor: Colors.slate[800],
                    height: (Platform.OS === 'ios' ? 60 : 56) + bottomInset,
                    paddingBottom: Math.max(bottomInset, Platform.OS === 'ios' ? 8 : 8),
                    paddingTop: 8,
                },
                tabBarActiveTintColor: Colors.primary[500],
                tabBarInactiveTintColor: Colors.slate[400],
                headerRight: () => (
                    <TouchableOpacity onPress={logout} style={{ marginRight: 16 }}>
                        <LogOut color={Colors.red[400]} size={24} />
                    </TouchableOpacity>
                ),
            }}
        >
            <Tabs.Screen
                name="dashboard"
                options={{
                    title: 'My Jobs',
                    tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="history"
                options={{
                    title: 'History',
                    tabBarIcon: ({ color, size }) => <History color={color} size={size} />,
                }}
            />
        </Tabs>
    );
}
