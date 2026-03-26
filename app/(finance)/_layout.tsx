import { Stack } from 'expo-router';
import { Colors } from '../../constants/Colors';

export default function FinanceLayout() {
    return (
        <Stack
            screenOptions={{
                headerStyle: {
                    backgroundColor: Colors.slate[900],
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
                contentStyle: {
                    backgroundColor: Colors.slate[900],
                }
            }}
        >
            <Stack.Screen
                name="dashboard"
                options={{
                    title: 'My Finance'
                }}
            />
            <Stack.Screen
                name="add-transaction"
                options={{
                    title: 'Add Transaction',
                    presentation: 'modal'
                }}
            />
        </Stack>
    );
}
