import { Tabs } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { LayoutDashboard, Users, Briefcase, ClipboardList, LogOut } from 'lucide-react-native';
import { TouchableOpacity, Platform } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SupervisorLayout() {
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
                    title: 'Dashboard',
                    tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="employees"
                options={{
                    title: 'Employees',
                    tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="jobs"
                options={{
                    title: 'Jobs',
                    tabBarIcon: ({ color, size }) => <Briefcase color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="allocations"
                options={{
                    title: 'Allocations',
                    tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} />,
                }}
            />
            <Tabs.Screen
                name="wages/rules"
                options={{
                    title: 'Wage Rules',
                    href: null,
                }}
            />
            <Tabs.Screen
                name="wages/calculate"
                options={{
                    title: 'Calculate Wages',
                    href: null,
                }}
            />
            <Tabs.Screen
                name="wages/records"
                options={{
                    title: 'Payment History',
                    href: null,
                }}
            />
            <Tabs.Screen
                name="completed-works"
                options={{
                    title: 'Mini Statement',
                    href: null,
                }}
            />
        </Tabs>
    );
}
